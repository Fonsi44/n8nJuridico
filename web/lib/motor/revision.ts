import {
  accionMotor,
  contextoMotor,
  vistaMotor,
  solicitudMotor,
  huellasRevision,
  type AccionMotor,
  type ContextoMotor,
  type VistaMotor,
  type Revision,
  type Mencion,
  type PaginaRevision,
} from "../../contratos/motor";

export function nombreDocumento(v: VistaMotor, id: string) {
  return (
    v.progreso.documentos.find((d) => d.documento_id === id)?.titulo ?? "Documento " + id.slice(0, 8)
  );
}
export function candidatas(r: Revision, m: Mencion) {
  return r.identidades.filter((i) => i.confirmada && m.candidatas?.includes(i.identidad_id));
}
function exigir(condicion: unknown): asserts condicion {
  if (!condicion) throw Error("La revisión no coincide. Vuelva a abrir el expediente.");
}
function sinDuplicados(valores: string[]) {
  exigir(new Set(valores).size === valores.length);
}
function verificarPaginas(vista: VistaMotor, r: Revision) {
  const documentos = new Map(vista.progreso.documentos.map((d) => [d.documento_id, d]));
  const pasajes = new Set<string>();
  const personas = new Set(r.identidades.map((i) => i.identidad_id));
  sinDuplicados(r.paginas.map((p) => p.documento_id + "/" + p.pagina));
  sinDuplicados(r.paginas.flatMap((p) => p.menciones.map((m) => m.mencion_id)));
  sinDuplicados(r.identidades.map((i) => i.identidad_id));
  sinDuplicados(r.identidades.map((i) => i.marcador));
  for (const p of r.paginas) {
    exigir(p.pagina <= (documentos.get(p.documento_id)?.paginas ?? 0));
    for (const m of p.menciones) exigir(!m.identidad_id || personas.has(m.identidad_id));
    for (const pasaje of p.pasajes) {
      exigir(!pasajes.has(pasaje.pasaje_id));
      pasajes.add(pasaje.pasaje_id);
    }
  }
  for (const f of r.fusiones) exigir(personas.has(f.origen) && personas.has(f.destino));
  sinDuplicados(r.huellas.pasajes.map((p) => p.pasaje_id));
  exigir(
    pasajes.size === r.huellas.pasajes.length &&
      r.huellas.pasajes.every((p) => pasajes.has(p.pasaje_id)),
  );
}
export function validarVista(ambito: ContextoMotor, datos: unknown) {
  const contexto = contextoMotor.parse(ambito);
  const v = vistaMotor.parse(datos);
  exigir(v.despacho_id === contexto.despacho_id && v.expediente_id === contexto.expediente_id);
  sinDuplicados(v.progreso.documentos.map((d) => d.documento_id));
  sinDuplicados(v.cuestiones.map((d) => d.cuestion_id));
  if (v.revision) verificarPaginas(v, v.revision);
  return v;
}

type Huellas = Revision["huellas"];
function mismasHuellas(a: Huellas, b: Huellas) {
  // La lista forma parte del contrato de aprobación. Ante un orden distinto se vuelve a revisar.
  return JSON.stringify(huellasRevision.parse(a)) === JSON.stringify(huellasRevision.parse(b));
}
export function aprobacionVigente(revision: Revision) {
  const a = revision.aprobacion;
  return a?.estado === "vigente" && mismasHuellas(a.huellas, revision.huellas);
}
const aprobados = new Set(["aprobado", "analizando", "listo", "con_errores"]);
export function aprobacionAplicable(v: VistaMotor) {
  const r = v.revision;
  return (
    !!r &&
    aprobacionVigente(r) &&
    aprobados.has(v.progreso.estado) &&
    cubiertas(v, r, true) &&
    !r.fusiones.length &&
    !r.grupos.some((g) => g.decision === "pendiente") &&
    !r.paginas.some((p) => p.menciones.some((m) => m.ambigua))
  );
}
function cubiertas(v: VistaMotor, r: Revision, aprobada = false) {
  return (
    v.progreso.documentos.length > 0 &&
    v.progreso.documentos.every((d) => {
      const paginas = r.paginas.filter((p) => p.documento_id === d.documento_id);
      return (
        paginas.length === d.paginas &&
        paginas.every((p) => p.revisada) &&
        (aprobada ? aprobados.has(d.estado) : d.estado === "pendiente_aprobacion")
      );
    })
  );
}
export function obstaculos(v: VistaMotor) {
  const r = v.revision;
  if (!r) return ["El motor no ha entregado la revisión."];
  const avisos: string[] = [];
  if (v.progreso.estado !== "pendiente_aprobacion" || aprobacionVigente(r))
    avisos.push("El expediente no espera aprobación.");
  if (!cubiertas(v, r)) avisos.push("Revise las páginas pendientes de todos los documentos.");
  if (r.paginas.some((p) => p.menciones.some((m) => m.ambigua)))
    avisos.push("Revise las menciones ambiguas.");
  if (r.fusiones.length) avisos.push("Confirme o descarte las fusiones propuestas.");
  if (r.grupos.some((g) => g.decision === "pendiente"))
    avisos.push("Decida cómo tratar las combinaciones de datos.");
  return avisos;
}

function cambiosEnPagina(p: PaginaRevision, orden: AccionMotor) {
  if (orden.accion === "revisar_pagina") exigir(orden.huella_entrada === p.huella_entrada);
  if ("inicio" in orden) {
    exigir(orden.fin <= p.texto.length && p.texto.slice(orden.inicio, orden.fin).trim());
    const modificada = orden.accion === "corregir_mencion" ? orden.mencion_id : undefined;
    exigir(
      !p.menciones.some(
        (m) => m.mencion_id !== modificada && m.inicio < orden.fin && m.fin > orden.inicio,
      ),
    );
  }
}
function comprobarIdentidad(r: Revision, orden: Extract<AccionMotor, { accion: "asignar_identidad" }>) {
  const m = r.paginas.flatMap((p) => p.menciones).find((m) => m.mencion_id === orden.mencion_id);
  exigir(m?.ambigua);
  if (orden.identidad_id !== null)
    exigir(candidatas(r, m).some((i) => i.identidad_id === orden.identidad_id));
}
function comprobarRevision(r: Revision, orden: AccionMotor) {
  if ("pagina" in orden) {
    const p = r.paginas.find((p) => p.documento_id === orden.documento_id && p.pagina === orden.pagina);
    exigir(p);
    cambiosEnPagina(p, orden);
  }
  if ("mencion_id" in orden) {
    const p = r.paginas.find((p) => p.menciones.some((m) => m.mencion_id === orden.mencion_id));
    exigir(p);
    cambiosEnPagina(p, orden);
  }
  if (orden.accion === "asignar_identidad") comprobarIdentidad(r, orden);
  if (orden.accion === "resolver_fusion")
    exigir(r.fusiones.some((f) => f.fusion_id === orden.fusion_id));
  if (orden.accion === "tratar_grupo") exigir(r.grupos.some((g) => g.grupo_id === orden.grupo_id));
}
export function prepararOrden(v: VistaMotor, dato: unknown) {
  const orden = accionMotor.parse(dato);
  if (orden.accion === "confirmar_fecha") {
    exigir(aprobacionAplicable(v));
    const pregunta = v.cuestiones.find((c) => c.cuestion_id === orden.cuestion_id);
    exigir(pregunta && pregunta.estado !== "abstenida");
    exigir(JSON.stringify(pregunta.fundamento) === JSON.stringify(orden.fundamento));
  } else if (orden.accion !== "cancelar") {
    exigir(v.revision);
    comprobarRevision(v.revision, orden);
    if (orden.accion === "aprobar") {
      exigir(!obstaculos(v).length && mismasHuellas(orden.huellas, v.revision.huellas));
    }
  }
  return solicitudMotor.parse({
    expediente_id: v.expediente_id,
    huella_entrada: v.progreso.huella_entrada,
    orden,
  });
}

export function revalidarSolicitud(v: VistaMotor, datos: unknown) {
  const s = solicitudMotor.parse(datos);
  exigir(s.expediente_id === v.expediente_id && s.huella_entrada === v.progreso.huella_entrada);
  return prepararOrden(v, s.orden);
}
