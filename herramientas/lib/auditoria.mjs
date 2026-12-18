// NUEVO-PORQUE: D33 exige clasificar y verificar los commits de Claude antes del cierre.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";

export const MARCA_AUDITORIA = "docs/encargos/AUDITADO_HASTA";
export const RECIBO_AUDITORIA = /^\d{8}_(A(\d{2,})-AUDITORIA)$/;
const RECIBO = /^docs\/encargos\/RECIBOS\/([^/]+)\/(.+)$/;
const HASH = "(?:[0-9a-f]{40}|[0-9a-f]{64})";

function trailersFinales(cuerpo) {
  const bloque = cuerpo.trim().split(/\r?\n[ \t]*\r?\n/).at(-1);
  const trailers = bloque.split(/\r?\n(?![ \t])/);
  return trailers.every((linea) => /^[\w-]+[ \t]*:/.test(linea)) ? trailers : [];
}

// Desde el 18/12 (D7) Claude escribe las REVISION y cierra las incidencias de pjm: son decisiones de Claude y D33 las
// audita (P2-1 de la revisora, 20261218-1740). Los recibos de Codex con su trailer siguen fuera en pendientesDeAuditar.
const ARCHIVOS_DE_CLAUDE_EN_RECIBO = new Set(["ENCARGO.md", "REVISION.md"]);

function motivoRuta(ruta) {
  if (ruta === MARCA_AUDITORIA) return "marca de auditoría";
  if (ruta === ".projectmem/plan.md" || ruta.startsWith(".projectmem/issues/")) return null;
  if (ruta.startsWith(".projectmem/")) return "memoria regenerada";
  const recibo = RECIBO.exec(ruta);
  if (!recibo) return null;
  if (RECIBO_AUDITORIA.test(recibo[1])) return "recibo de auditoría";
  return ARCHIVOS_DE_CLAUDE_EN_RECIBO.has(recibo[2]) ? null : "recibo de trabajo de Codex";
}

export function pendientesDeAuditar(commits) {
  const pendientes = [];
  const excluidos = [];
  for (const commit of commits) {
    const motivos = commit.archivos.map(motivoRuta);
    const trailers = trailersFinales(commit.cuerpo);
    if (trailers.some((linea) => /^Autor-codigo[ \t]*:[ \t]*codex[ \t]*$/i.test(linea))) {
      const declaradas = trailers.flatMap((linea) => {
        const valor = /^Autor-claude[ \t]*:([\s\S]*)$/i.exec(linea)?.[1];
        return valor === undefined ? [] : valor.split(",").map((ruta) => ruta.trim());
      });
      if (!declaradas.length) {
        excluidos.push({ ...commit, motivo: "trailer Autor-codigo: codex" });
      } else {
        const validas = declaradas.every((ruta) => commit.archivos.includes(ruta));
        const archivos = validas ? commit.archivos.filter((ruta) => declaradas.includes(ruta)) : commit.archivos;
        pendientes.push({ ...commit, archivos, autorMixto: true });
      }
    } else if (motivos.length && motivos.every(Boolean)) {
      excluidos.push({ ...commit, motivo: [...new Set(motivos)].join(", ") });
    } else {
      pendientes.push(commit);
    }
  }
  return { pendientes, excluidos };
}

export function recibosAuditoria(raiz) {
  const dir = path.join(raiz, "docs/encargos/RECIBOS");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory() && RECIBO_AUDITORIA.test(entrada.name))
    .map((entrada) => entrada.name);
}

export function leerAuditorias(raiz) {
  return recibosAuditoria(raiz).flatMap((nombre) => {
    const dir = path.join(raiz, "docs/encargos/RECIBOS", nombre);
    const revision = path.join(dir, "REVISION.md");
    const encargo = path.join(dir, "ENCARGO.md");
    if (!fs.existsSync(revision) || !fs.existsSync(encargo)) return [];
    return [{ revision: fs.readFileSync(revision, "utf8"), encargo: fs.readFileSync(encargo, "utf8") }];
  });
}

export function tandasSinCubrir({ tandas, tarjetas }, recibos) {
  const cubiertas = new Set();
  for (const { encargo, revision } of recibos) {
    const estados = revision.match(/^verificado:[^\r\n]*/gm) ?? [];
    if (estados.length !== 1 || estados[0] !== "verificado: SÍ") continue;
    const linea = /^Tandas:[ \t]*(.+)$/m.exec(encargo);
    if (linea) for (const tanda of linea[1].split(",")) cubiertas.add(tanda.trim());
  }
  return tandas.filter((tanda) => {
    const grupo = tarjetas.filter((tarjeta) => tarjeta.tanda === tanda);
    return !cubiertas.has(tanda) && grupo.length > 0 &&
      grupo.every(({ estado }) => estado === "hecha" || estado === "retirada");
  });
}

export function tandasPendientes(raiz) {
  const tabla = JSON.parse(fs.readFileSync(path.join(raiz, "herramientas/tarjetas.json"), "utf8"));
  return tandasSinCubrir(tabla, leerAuditorias(raiz));
}

export function bloqueoIntegracion(raiz) {
  const comun = git(raiz, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  return path.join(comun, "n8n-integrando");
}
export function estadoCerrojo(contenido, vivo) {
  if (contenido === null) return "libre";
  const texto = contenido.trim();
  const pid = Number(texto);
  return /^\d+$/.test(texto) && Number.isSafeInteger(pid) && pid > 0 && vivo(pid) === true
    ? "activo" : "huerfano";
}
export function pidVivo(pid) {
  if (!Number.isInteger(pid) || pid <= 0 || pid > 0x7fffffff) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code === "EPERM") return true;
    if (error.code === "ESRCH") return false;
    throw error;
  }
}
function leerCerrojo(ruta) {
  try {
    return fs.readFileSync(ruta, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}
export function integracionActiva(raiz, vivo = pidVivo) {
  return estadoCerrojo(leerCerrojo(bloqueoIntegracion(raiz)), vivo) === "activo";
}
export function tomarCerrojoIntegracion(ruta, temporal) {
  const pid = String(process.pid);
  const dir = path.dirname(ruta);
  const prefijo = `${path.basename(ruta)}.toma-`;
  const nombre = `${prefijo}${pid}-${randomUUID()}`;
  const intento = path.join(dir, nombre);
  const ocupado = () => Object.assign(new Error(`EEXIST: integrar en curso, '${ruta}'`), { code: "EEXIST" });
  const senales = Object.entries({ SIGINT: 130, SIGTERM: 143, SIGHUP: 129 })
    .map(([senal, codigo]) => [senal, () => process.exit(codigo)]);
  let publicado = false;
  const liberar = () => {
    for (const [senal, salir] of senales) process.off(senal, salir);
    process.off("exit", liberar);
    if (!publicado || leerCerrojo(ruta) !== pid) return;
    publicado = false;
    fs.rmSync(temporal, { recursive: true, force: true });
    fs.unlinkSync(ruta);
  };
  // fallar() puede terminar el proceso antes de ejecutar el finally del llamador.
  process.once("exit", liberar);
  for (const [senal, salir] of senales) process.once(senal, salir);
  try {
    fs.writeFileSync(intento, pid, { flag: "wx" });
    // Toda toma se anuncia antes de comprobar el PID anterior. Dos intentos
    // simultáneos pueden desistir a la vez, pero nunca retirar el mismo cerrojo.
    for (const otro of fs.readdirSync(dir)) {
      if (otro === nombre || !otro.startsWith(prefijo)) continue;
      const dueño = /^(\d+)-[0-9a-f-]{36}$/.exec(otro.slice(prefijo.length));
      if (!dueño) continue;
      if (pidVivo(Number(dueño[1]))) throw ocupado();
      fs.rmSync(path.join(dir, otro), { force: true });
    }
    const anterior = leerCerrojo(ruta);
    const estado = estadoCerrojo(anterior, pidVivo);
    if (estado === "activo") throw ocupado();
    if (estado === "huerfano") {
      fs.unlinkSync(ruta);
      console.error(`cerrojo huérfano de integrar (PID ${anterior.trim() || "vacío"}) retirado`);
    }
    // Como wx, linkSync falla si el destino existe, y publica el PID completo.
    fs.linkSync(intento, ruta);
    publicado = true;
    if (leerCerrojo(ruta) !== pid) throw ocupado();
  } catch (error) {
    liberar();
    throw error;
  } finally {
    fs.rmSync(intento, { force: true });
  }
  return liberar;
}

export function encargoAuditoria(tarjeta, marca, head, pendientes, tandas = []) {
  const lista = pendientes.map(({ hash, asunto, archivos, autorMixto }) => {
    const rutas = autorMixto ? `\n  Rutas para auditar: ${JSON.stringify(archivos).replaceAll("<<", "«")}` : "";
    return `- \`${hash}\` ${asunto.replaceAll("<<", "«")}${rutas}`;
  });
  return `# ${tarjeta} · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en \`docs/DECISIONES.md\` y la página \`docs/conocimiento/paginas/encargos-codex.md\`.
Tandas:${tandas.length ? ` ${tandas.join(", ")}` : ""}
Rango: \`${marca}..${head}\`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

${lista.join("\n")}

## Lo que hay que hacer

Auditoría de solo lectura. ¿Se sostienen las decisiones de Claude con el código, la
configuración y la evidencia disponible? Examina el diff y la motivación de cada commit pendiente.
Si el commit indica rutas para auditar, ciñe la revisión a esas rutas.
Contrasta las afirmaciones con pruebas reproducibles. Para cada hallazgo P1/P2/P3,
indica archivo y línea, el fallo o riesgo concreto, su orden de prueba y la salida observada.
Identifica como sospecha cualquier hallazgo sin prueba. El autor corrige y el auditor verifica el arreglo.

## Comprobación previa

El generador fijó el rango en dos hashes y obtuvo la lista de commits del historial Git de ese rango.
El alcance de solo lectura coincide con las rutas de salida permitidas. No aplica un test en rojo de
implementación porque el encargo pide verificar cambios existentes con pruebas locales.

## Archivos que puedes tocar

Solo \`tmp_codex/RESULTADO.md\` y \`tmp_codex/salidas/*\`. Código, configuración, datos y docs son de solo lectura.

## Tests

Inspecciona cada commit con \`git show <hash>\` y usa pruebas locales que no escriban fuera de
los archivos permitidos. Usa fixtures, sin APIs ni secretos. Registra las órdenes y su salida resumida.

## Aceptación

Entrega el dictamen razonado y los hallazgos con sus pruebas en \`tmp_codex/RESULTADO.md\`.
Indica qué se verificó y qué queda pendiente. No pares a preguntar.
`;
}

export function exigirVerificacion(hash, pendientes, recibos, commitsEnRango) {
  for (const { encargo, revision } of recibos) {
    const estados = revision.match(/^verificado:[^\r\n]*/gm) ?? [];
    if (estados.length !== 1 || estados[0].trimEnd() !== "verificado: SÍ") continue;
    const rango = new RegExp(`^Rango: \`(${HASH})\\.\\.(${HASH})\`[ \\t]*\\r?$`, "m").exec(encargo);
    if (!rango) continue;
    const cubiertos = new Set(commitsEnRango(rango[1], rango[2]));
    const lista = encargo.slice(rango.index + rango[0].length).split(/^#{1,6}[ \t]/m, 1)[0];
    const listados = new Set([...lista.matchAll(new RegExp(`^- \`(${HASH})\`(?:[ \t]|\\r?$)`, "gm"))]
      .map(([, commit]) => commit));
    if (cubiertos.has(hash) && pendientes.every((pendiente) =>
      cubiertos.has(pendiente) && listados.has(pendiente))) return;
  }
  throw new Error(`ningún recibo A<nn>-AUDITORIA verificado cubre ${hash} y todos los commits de Claude pendientes hasta él`);
}

const git = (raiz, ...args) => execFileSync("git", args, { cwd: raiz, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });

export function esAncestro(raiz, antes, despues) {
  const resultado = spawnSync("git", ["merge-base", "--is-ancestor", antes, despues], { cwd: raiz, encoding: "utf8" });
  if (resultado.status === 0) return true;
  if (resultado.status === 1) return false;
  throw new Error(resultado.error?.message ?? (resultado.stderr.trim() || "git merge-base falló"));
}

export function leerMarcaAuditoria(raiz, head, { inicializar = false } = {}) {
  const archivo = path.join(raiz, MARCA_AUDITORIA);
  if (!fs.existsSync(archivo)) {
    const raizGit = git(raiz, "rev-list", "--max-parents=0", head).trim();
    if (!new RegExp(`^${HASH}$`).test(raizGit)) throw new Error("se necesita una única raíz Git para iniciar la auditoría");
    if (!inicializar) return raizGit;
    try {
      fs.writeFileSync(archivo, `${raizGit}\n`, { flag: "wx" });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
  const marca = fs.readFileSync(archivo, "utf8").trim();
  if (!new RegExp(`^${HASH}$`).test(marca) || !esAncestro(raiz, marca, head)) {
    throw new Error(`${MARCA_AUDITORIA} debe señalar un commit antecesor de HEAD`);
  }
  return marca;
}

/**
 * Escribe `hash` como marca con un cerrojo «wx» y un renombrado atómico. Falla sin tocarla si otra sesión tiene el
 * cerrojo o si la marca dejó de ser `marca` desde que se leyó. Lo usan «codex.mjs auditado» y la auditoría diaria.
 */
export function escribirMarca(raiz, head, marca, hash) {
  const archivo = path.join(raiz, MARCA_AUDITORIA);
  const temporal = `${archivo}.lock`;
  const fd = fs.openSync(temporal, "wx");
  try {
    try {
      if (leerMarcaAuditoria(raiz, head) !== marca) throw new Error("AUDITADO_HASTA cambió; vuelve a ejecutar auditado");
      fs.writeFileSync(fd, `${hash}\n`);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temporal, archivo);
  } catch (error) {
    fs.rmSync(temporal, { force: true });
    throw error;
  }
}

export function commitsDelRango(raiz, marca, head) {
  const campos = git(raiz, "log", "--reverse", "--topo-order", "--no-show-signature",
    "--format=%x00%H%x00%s%x00%b", "--name-only", "--no-renames", "--diff-merges=first-parent",
    "-z", `${marca}..${head}`, "--").split("\0");
  const commits = [];
  // Cada commit empieza con un campo vacío. Git antepone un LF a su primera ruta.
  for (let i = 0; i < campos.length - 1;) {
    if (campos[i++] !== "") throw new Error("formato inesperado de git log durante la auditoría");
    const [hash, asunto, cuerpo] = campos.slice(i, i + 3);
    i += 3;
    const archivos = [];
    while (campos[i]) archivos.push(campos[i++]);
    if (archivos.length) archivos[0] = archivos[0].replace(/^\n/, "");
    commits.push({ hash, asunto, cuerpo, archivos });
  }
  return commits;
}
