// NUEVO-PORQUE: validar el orden, la propiedad y el estado de las tarjetas antes de publicar la tabla.
const idValido = /^(?:[A-Z][0-9]?-[A-Z0-9-]+|[A-Z][0-9]{2}[A-Z]?(?:-[A-Z0-9-]+)?)$/;
const estados = ["pendiente", "en-curso", "hecha", "retirada"];
const objeto = x => x !== null && typeof x === "object" && !Array.isArray(x);
const texto = x => typeof x === "string" && x.trim().length > 0;
const esId = x => typeof x === "string" && idValido.test(x);

function camposExtra(fila, permitidos, nombre, errores) {
  for (const clave of Object.keys(fila)) {
    if (!permitidos.includes(clave)) errores.push(`${nombre}: campo desconocido ${clave}`);
  }
}

function validarFormato(datos) {
  if (!objeto(datos)) return ["Se esperaba un objeto de tarjetas"];
  const errores = [];
  camposExtra(datos, ["version", "planes", "tandas", "tarjetas"], "tabla", errores);
  if (datos.version !== 1) errores.push("version debe ser 1");
  if (!objeto(datos.planes) || Object.entries(datos.planes).some(([k, v]) => !texto(k) || (v !== null && !texto(v)))) {
    errores.push("planes debe asociar cada clave a una ruta o null");
  }
  const { tandas } = datos;
  if (!Array.isArray(tandas) || !tandas.every(texto) || new Set(tandas).size !== tandas.length) {
    errores.push("tandas debe ser una lista de nombres únicos");
  }
  if (!Array.isArray(datos.tarjetas)) errores.push("tarjetas debe ser una lista");
  return errores;
}

function validarFila(fila, nombre, opciones, errores) {
  camposExtra(fila, ["id", "plan", "carril", "tanda", "depende", "estado"], nombre, errores);
  if (!esId(fila.id)) errores.push(`${nombre}: id inválido`);
  for (const [campo, valores] of Object.entries(opciones)) {
    if (!valores.has(fila[campo])) errores.push(`${nombre}: ${campo} desconocido (${JSON.stringify(fila[campo])})`);
  }
  if (!Array.isArray(fila.depende) || !fila.depende.every(esId)) {
    errores.push(`${nombre}: depende debe ser una lista de ids`);
  }
}

function comprobarDependencias(indice, tandas, errores) {
  const pendientes = new Set();
  const vistas = new Set();
  function visitar(fila) {
    if (vistas.has(fila)) return;
    if (pendientes.has(fila)) {
      errores.push(`ciclo de dependencias en ${fila.id}`);
      return;
    }
    pendientes.add(fila);
    for (const id of fila.depende) {
      const dep = indice.get(id);
      if (!dep) {
        errores.push(`${fila.id}: dependencia inexistente ${id}`);
        continue;
      }
      if (tandas.indexOf(dep.tanda) > tandas.indexOf(fila.tanda)) errores.push(`${fila.id}: ${id} está en una tanda posterior`);
      if (fila.estado === "hecha" && dep.estado !== "hecha") errores.push(`${fila.id} hecha depende de ${id} sin hacer`);
      if (fila.estado !== "retirada" && dep.estado === "retirada") errores.push(`${fila.id} depende de ${id} retirada`);
      visitar(dep);
    }
    pendientes.delete(fila);
    vistas.add(fila);
  }
  for (const fila of indice.values()) visitar(fila);
}

export function validarTarjetas(datos, { carriles }) {
  const errores = validarFormato(datos);
  if (errores.length) return errores;
  const opciones = {
    plan: new Set(Object.keys(datos.planes)),
    carril: new Set([...Object.keys(carriles), "coordinador", "propietario"]),
    tanda: new Set(datos.tandas),
    estado: new Set(estados),
  };
  const indice = new Map();
  datos.tarjetas.forEach((fila, i) => {
    const nombre = `tarjetas[${i}]`;
    if (!objeto(fila)) return errores.push(`${nombre}: se esperaba un objeto`);
    validarFila(fila, esId(fila.id) ? fila.id : nombre, opciones, errores);
    if (esId(fila.id) && indice.has(fila.id)) errores.push(`id repetido: ${fila.id}`);
    indice.set(fila.id, fila);
  });
  if (!errores.length) comprobarDependencias(indice, datos.tandas, errores);
  return errores;
}

function definiciones(contenido) {
  const ids = new Set();
  for (const linea of contenido.split("\n")) {
    const inicio = linea.match(/^\s*- (\*\*[A-Z0-9-]+\*\*(?:,\s*\*\*[A-Z0-9-]+\*\*)*)/);
    if (!inicio) continue;
    for (const item of inicio[1].split(/,\s*/)) {
      const id = item.slice(2, -2);
      if (!esId(id)) break;
      ids.add(id);
    }
  }
  return ids;
}

/** Una reparación (base + 1 a 3 letras) puede definirse sin alta en la tabla si su base figura con el mismo plan. */
function reparacionDe(id, plan, planes) {
  return [1, 2, 3].some(n => /^[A-Z]+$/.test(id.slice(-n)) && planes.get(id.slice(0, -n)) === plan);
}

export function cotejarPlanes(datos, textos) {
  const errores = [];
  const planes = new Map(datos.tarjetas.map(t => [t.id, t.plan]));
  for (const [plan, ruta] of Object.entries(datos.planes)) {
    if (ruta === null) continue;
    if (typeof textos[ruta] !== "string") {
      errores.push(`Falta el texto de ${ruta}`);
      continue;
    }
    const ids = definiciones(textos[ruta]);
    for (const id of ids) {
      if (planes.get(id) !== plan && (planes.has(id) || !reparacionDe(id, plan, planes))) {
        errores.push(`${ruta}: ${id} no figura en la tabla con plan ${plan}`);
      }
    }
    for (const t of datos.tarjetas) {
      if (t.plan === plan && !ids.has(t.id)) errores.push(`${ruta}: falta definir ${t.id}`);
    }
  }
  return errores;
}

function ordenadas({ tarjetas, tandas }) {
  return [...tarjetas].sort((a, b) => tandas.indexOf(a.tanda) - tandas.indexOf(b.tanda)
    || a.id.localeCompare(b.id, "es"));
}

export function siguientes(datos) {
  const hechas = new Set(datos.tarjetas.filter(t => t.estado === "hecha").map(t => t.id));
  return ordenadas(datos).filter(t => t.estado === "pendiente" && t.depende.every(id => hechas.has(id)));
}

export function tablaMarkdown(datos) {
  const filas = ["| id | plan | carril | tanda | depende | estado |", "| --- | --- | --- | --- | --- | --- |"];
  for (const t of ordenadas(datos)) {
    const celdas = [t.id, t.plan, t.carril, t.tanda, t.depende.join(", "), t.estado];
    filas.push("| " + celdas.map(c => c.replaceAll("|", "\\|").replace(/[\r\n]/g, " ")).join(" | ") + " |");
  }
  return filas.join("\n");
}

export const archivoPlanes = "docs/PLANES.md";

function json(leer, ruta) {
  try {
    return JSON.parse(leer(ruta));
  } catch (error) {
    throw new Error(`${ruta}: ${error.message}`);
  }
}

export function actualizarTabla(documento, tabla) {
  const inicio = [...documento.matchAll(/^<!-- tarjetas:inicio -->\r?\n/gm)];
  const fin = [...documento.matchAll(/^<!-- tarjetas:fin -->\r?$/gm)];
  if (inicio.length !== 1 || fin.length !== 1 || inicio[0].index >= fin[0].index) {
    throw new Error(`${archivoPlanes}: se necesita un único par ordenado de marcadores de tarjetas`);
  }
  const salto = inicio[0][0].endsWith("\r\n") ? "\r\n" : "\n";
  return documento.slice(0, inicio[0].index + inicio[0][0].length)
    + tabla.replaceAll("\n", salto) + salto + documento.slice(fin[0].index);
}

export function cargarTarjetas(leer) {
  const datos = json(leer, "herramientas/tarjetas.json");
  const errores = validarTarjetas(datos, json(leer, "herramientas/carriles.json"));
  return { datos, errores };
}

export function comprobarTarjetas(leer) {
  const { datos, errores } = cargarTarjetas(leer);
  if (errores.length) return errores;
  const documento = leer(archivoPlanes);
  const generado = actualizarTabla(documento, tablaMarkdown(datos));
  const textos = Object.create(null);
  for (const ruta of Object.values(datos.planes)) {
    if (ruta !== null) textos[ruta] = leer(ruta);
  }
  if (documento !== generado) errores.push(`${archivoPlanes}: tabla desactualizada (node herramientas/tarjetas.mjs tabla)`);
  return errores.concat(cotejarPlanes(datos, textos));
}
