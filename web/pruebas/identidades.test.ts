import { readFile, readdir } from "node:fs/promises";
import { escucharBajas } from "../lib/integraciones/retirada";
import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { resolverIdentidad, type Identidad } from "../lib/cuenta/identidad";
import { identidadDePerfil } from "../lib/cuenta/perfil";
import { aleatorio, prepararEsquema } from "./aislamiento";

let limpiar: () => Promise<void>;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(async () => {
  await limpiar();
});

const google = (sujeto: string, correo: string, verificado = true): Identidad => ({
  proveedor: "google",
  sujeto,
  correo,
  correoVerificado: verificado,
});
const resolver = (identidad: Identidad) =>
  transaccion((cliente) => resolverIdentidad(cliente, identidad));
const cuentasCon = (correo: string) =>
  transaccion((c) => c.query("SELECT id FROM cuentas WHERE correo = $1", [correo])).then(
    (r) => r.rows,
  );

test("el primer acceso con un correo verificado crea la cuenta, su despacho y la identidad", async () => {
  const cuenta = await resolver(google("g-1", "nueva@ejemplo.test"));
  expect(cuenta?.correo).toBe("nueva@ejemplo.test");
  const despachos = await transaccion((c) =>
    c.query("SELECT rol FROM miembros WHERE cuenta_id = $1", [cuenta?.id]),
  );
  expect(despachos.rows).toEqual([{ rol: "titular" }]);
});

test("el segundo acceso devuelve la misma cuenta aunque cambie el correo del proveedor", async () => {
  const primera = await resolver(google("g-2", "estable@ejemplo.test"));
  const segunda = await resolver(google("g-2", "otro-correo@ejemplo.test"));
  expect(segunda?.id).toBe(primera?.id);
  expect(await cuentasCon("otro-correo@ejemplo.test")).toEqual([]);
});

test("una cuenta ya verificada enlaza al segundo proveedor sin duplicar despacho", async () => {
  const correo = "previa@ejemplo.test";
  const inicial = await resolver(google("g-3", correo));
  const perfil = identidadDePerfil("microsoft", {
    tid: "org",
    sub: "tres",
    email: correo,
    xms_edov: true,
  })!;
  expect(await resolver(perfil)).toEqual(inicial);
  expect(
    await resolver({ ...perfil, correo: "nuevo@ejemplo.test", correoVerificado: false }),
  ).toEqual(inicial);
  expect(await cuentasCon(correo)).toEqual([{ id: inicial?.id }]);
  const filas = await transaccion((c) =>
    c.query(
      "SELECT verificada,rol FROM cuentas c JOIN miembros m ON m.cuenta_id=c.id WHERE c.id=$1",
      [inicial?.id],
    ),
  );
  expect(filas.rows).toEqual([{ verificada: true, rol: "titular" }]);
});

test("Microsoft organizativo sin dominio probado deja intacta la cuenta provisional", async () => {
  const correo = "bufete@ejemplo.test";
  await transaccion((c) => c.query("INSERT INTO cuentas(correo,clave) VALUES($1,'x')", [correo]));
  const perfil = identidadDePerfil("microsoft", { tid: "org", sub: "cuatro", email: correo })!;
  expect(await resolver(perfil)).toBeNull();
  const fila = await transaccion((c) =>
    c.query("SELECT verificada,clave FROM cuentas WHERE correo=$1", [correo]),
  );
  expect(fila.rows).toEqual([{ verificada: false, clave: "x" }]);
});

test("una identidad antigua en cuenta mixta exige verificación y tampoco la hereda", async () => {
  const correo = "mixta@ejemplo.test";
  const anterior = await transaccion(async (c) => {
    const {
      rows: [cuenta],
    } = await c.query("INSERT INTO cuentas(correo,clave) VALUES($1,'x') RETURNING id", [correo]);
    await c.query(
      "INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES('google','mixta',$1)",
      [cuenta.id],
    );
    return cuenta.id;
  });
  expect(await resolver(google("mixta", correo, false))).toBeNull();
  const limpia = await resolver(google("mixta", correo));
  expect(limpia?.correo).toBe(correo);
  expect(limpia?.id).not.toBe(anterior);
});

test("un correo sin verificar no entra ni se enlaza a una cuenta ajena", async () => {
  await transaccion((c) =>
    c.query("INSERT INTO cuentas (correo, clave) VALUES ('victima@ejemplo.test', 'x')"),
  );
  expect(await resolver(google("g-4", "victima@ejemplo.test", false))).toBeNull();
  expect(await resolver(google("g-5", "inedito@ejemplo.test", false))).toBeNull();
  expect(await cuentasCon("inedito@ejemplo.test")).toEqual([]);
});

test("la misma persona en dos proveedores no mezcla cuentas distintas", async () => {
  const a = await resolver(google("g-6", "a@ejemplo.test"));
  const b = await resolver({
    proveedor: "microsoft",
    sujeto: "m-6",
    correo: "b@ejemplo.test",
    correoVerificado: true,
  });
  expect(a?.id).not.toBe(b?.id);
});

test("un sujeto de otro proveedor con el mismo identificador es otra identidad", async () => {
  const a = await resolver(google("igual", "uno@ejemplo.test"));
  const b = await resolver({
    proveedor: "microsoft",
    sujeto: "igual",
    correo: "dos@ejemplo.test",
    correoVerificado: true,
  });
  expect(a?.id).not.toBe(b?.id);
});

test("las cuentas creadas por un proveedor no admiten el acceso con contraseña", async () => {
  await resolver(google("g-8", "sinclave@ejemplo.test"));
  const fila = await transaccion((c) =>
    c.query("SELECT clave FROM cuentas WHERE correo = 'sinclave@ejemplo.test'"),
  );
  expect(fila.rows[0].clave).toBeNull();
});

test("la retirada lógica activa la cola local tras el commit y cubre conexiones sin sujeto", async () => {
  const correo = "cola@ejemplo.test";
  const id = await transaccion(async (c) => {
    const {
      rows: [anterior],
    } = await c.query("INSERT INTO cuentas(correo,clave) VALUES($1,'x') RETURNING id", [correo]);
    await c.query(
      `INSERT INTO conexiones(cuenta_id,proveedor,servicio,alcances,acceso_cifrado,renovacion_cifrada,vence)
       VALUES ($1,'google','drive','{}','local','renovacion',now()), ($1,'microsoft','word','{}','local',null,now())`,
      [anterior.id],
    );
    return anterior.id;
  });
  const fin = new AbortController();
  const limite = setTimeout(() => fin.abort(), 2500);
  let avisos = 0;
  try {
    await escucharBajas(fin.signal, async () => {
      if (++avisos === 1) {
        await resolver(google("cola", correo));
        return;
      }
      fin.abort();
    });
  } finally {
    clearTimeout(limite);
  }
  expect(avisos).toBe(2);
  const fila = await transaccion((c) =>
    c.query("SELECT tipo,servicio FROM revocaciones_google WHERE cuenta_id=$1", [id]),
  );
  expect(fila.rows).toEqual([{ tipo: "renovacion", servicio: "drive" }]);
  expect(
    (await transaccion((c) => c.query("SELECT 1 FROM conexiones WHERE cuenta_id=$1", [id]))).rows,
  ).toEqual([]);
});

test("dos primeras entradas simultáneas al mismo correo convergen en una sola cuenta", async () => {
  const correo = "paralelo@ejemplo.test";
  const [a, b] = await Promise.all([
    resolver(google("paralelo", "  PARALELO@ejemplo.test ")),
    resolver({ ...google("paralelo", correo), proveedor: "microsoft" }),
  ]);
  expect(a?.correo).toBe(correo);
  expect(a).toEqual(b);
  expect(await cuentasCon(correo)).toEqual([{ id: a?.id }]);
});

test("al migrar solo se reconocen las cuentas históricas de proveedor sin contraseña", async () => {
  const archivos = (await readdir("migraciones"))
    .filter((nombre) => nombre.endsWith(".sql"))
    .sort();
  const verificacion = archivos.find((nombre) => nombre.endsWith("_e_cuentas_verificadas.sql"))!;
  const esquema = aleatorio();
  await transaccion(async (c) => {
    await c.query("SAVEPOINT historico");
    await c.query('CREATE SCHEMA "' + esquema + '"');
    await c.query("SELECT set_config('search_path',$1,true)", [esquema]);
    for (const archivo of archivos.slice(0, archivos.indexOf(verificacion))) {
      await c.query(await readFile("migraciones/" + archivo, "utf8"));
    }
    await c.query(`INSERT INTO cuentas(correo, clave) VALUES
      ('mixta@ejemplo.test','x'), ('clave@ejemplo.test','x'), ('proveedor@ejemplo.test',NULL), ('sola@ejemplo.test',NULL)`);
    await c.query(`INSERT INTO identidades(proveedor,sujeto,cuenta_id)
      SELECT 'google',correo,id FROM cuentas WHERE correo IN ('mixta@ejemplo.test','proveedor@ejemplo.test')`);
    await c.query(await readFile("migraciones/" + verificacion, "utf8"));
    const { rows } = await c.query("SELECT correo FROM cuentas WHERE verificada");
    expect(rows).toEqual([{ correo: "proveedor@ejemplo.test" }]);
    await c.query("ROLLBACK TO historico");
  });
});
