import { proyectarResultados, corresponde } from "../lib/motor/resultados";
import { clavePrueba, ejemploMotor, paraAprobar, terminada, versionPrueba } from "./ejemplo-motor";
import {
  validarVista,
  prepararOrden,
  obstaculos,
  aprobacionVigente,
  aprobacionAplicable,
  revalidarSolicitud,
} from "../lib/motor/revision";

import { test, expect, afterEach, vi } from "vitest";
import {
  vistaMotor,
  estadoExpediente,
  estadoDocumento,
  mencion,
  accionMotor,
  cuestion,
  hecho,
  dictamen,
  aprobacion,
  referenciaPasaje,
  contradiccion,
  contextoMotor,
} from "../contratos/motor";
import { motorDisponible, preguntaDocumentoDisponible } from "../config/motor";

afterEach(() => vi.unstubAllEnvs());

test("la revisión no aparece por activar un interruptor sin el servicio del motor", () => {
  vi.stubEnv("WEB_MOTOR", "1");
  vi.stubEnv("WEB_PREGUNTAR_DOCUMENTO", "1");
  expect(motorDisponible()).toBeUndefined();
  expect(preguntaDocumentoDisponible()).toBe(false);
});
test("el estado recoge todas las etapas y no acepta porcentajes sin páginas", () => {
  for (const estado of [
    "recibido",
    "leyendo",
    "representado",
    "detectado",
    "pendiente_aprobacion",
    "aprobado",
    "analizando",
    "listo",
    "con_errores",
    "cuarentena",
  ])
    expect(estadoExpediente.parse(estado)).toBe(estado);
  expect(estadoExpediente.safeParse("vigente").success).toBe(false);
  expect(estadoDocumento.safeParse({ porcentaje: 80 }).success).toBe(false);
});
test("la referencia exige página, pasaje, documento y cita literal", () => {
  const id = "ecec01f9-caf8-4cfb-b2be-190cc6128a5f";
  const fuente = { documento_id: id, pagina: 2, pasaje_id: id + "/2/1", cita: "Renta mensual" };
  expect(referenciaPasaje.parse(fuente)).toEqual(fuente);
  for (const datos of [
    { pagina: 0 },
    { pasaje_id: "" },
    { cita: " " },
    { documento_id: undefined },
    { pagina: 1.5 },
  ]) {
    expect(referenciaPasaje.safeParse({ ...fuente, ...datos }).success).toBe(false);
  }
});
test("una decisión de revisión no puede sustituir la identidad del profesional", () => {
  expect(accionMotor.safeParse({ accion: "aprobar", usuario_id: "otro" }).success).toBe(false);
  expect(accionMotor.safeParse({ accion: "aprobar" }).success).toBe(false);
  expect(contextoMotor.safeParse({ expediente_id: "uno" }).success).toBe(false);
});
test("los campos verificables no se rellenan por defecto", () => {
  for (const esquema of [mencion, aprobacion, hecho, contradiccion, cuestion, dictamen]) {
    expect(esquema.safeParse({}).success).toBe(false);
  }
});

test("un fallo individual o conjunto retira la conclusión incluso si conserva sus citas", () => {
  const d = versionPrueba();
  expect(dictamen.parse(d)).toEqual(d);
  const primera = d.conclusiones[0];
  for (const c of [
    { relacion_conjunta: "indeterminada" },
    { premisas: [1, 3] },
    { premisas: [1] },
    { premisas: [2] },
    { premisas: [1, 2, 4] },
  ]) {
    expect(dictamen.safeParse({ ...d, conclusiones: [{ ...primera, ...c }] }).success).toBe(false);
  }
  expect(dictamen.safeParse({ ...d, generado_por_ia: false }).success).toBe(false);
  expect(dictamen.safeParse({ ...d, aviso: "Revise las fuentes." }).success).toBe(false);
  expect(dictamen.safeParse({ ...d, entradas: { ...d.entradas, fechas: [] } }).success).toBe(false);
  expect(dictamen.safeParse({ ...d, premisas: [d.premisas[1]] }).success).toBe(false);
});
test("la revisión conserva independientes a las personas ambiguas y exige resolver cada decisión", () => {
  const datos = ejemploMotor(),
    r = datos.revision!;
  expect(vistaMotor.parse(datos)).toEqual(datos);
  expect(
    mencion.safeParse({ ...r.paginas[0].menciones[1], identidad_id: clavePrueba(30) }).success,
  ).toBe(false);
  expect(obstaculos(datos)).toHaveLength(4);
  expect(obstaculos(paraAprobar())).toEqual([]);
  const aprobar = { accion: "aprobar", revalidar_conjunto: true, huellas: r.huellas };
  expect(() => prepararOrden(datos, aprobar)).toThrow();
  expect(prepararOrden(paraAprobar(), aprobar).orden).toEqual(aprobar);
  expect(() =>
    prepararOrden(paraAprobar(), { ...aprobar, huellas: { ...r.huellas, conjunto: "0".repeat(64) } }),
  ).toThrow();
});
test("un cambio de OCR, política, diccionario, detectores, pasaje o conjunto exige revalidación", () => {
  const datos = terminada();
  expect(aprobacionVigente(datos.revision!)).toBe(true);
  for (const campo of ["ocr", "politica", "diccionario", "detectores", "conjunto"] as const) {
    const revision = structuredClone(datos.revision!);
    revision.huellas[campo] = "a".repeat(64);
    expect(aprobacionVigente(revision)).toBe(false);
  }
  datos.revision!.huellas.pasajes[0].huella = "b".repeat(64);
  expect(aprobacionVigente(datos.revision!)).toBe(false);
});
test("el sobre de lectura corresponde al despacho, el asunto y las páginas consultadas", () => {
  const contexto = {
    usuario_id: clavePrueba(15),
    expediente_id: clavePrueba(1),
    despacho_id: clavePrueba(3),
  };
  const datos = terminada();
  expect(validarVista(contexto, datos)).toEqual(datos);
  expect(() => validarVista({ ...contexto, despacho_id: clavePrueba(89) }, datos)).toThrow();
  expect(() => validarVista({ ...contexto, expediente_id: clavePrueba(18) }, datos)).toThrow();
  datos.revision!.paginas[1].documento_id = clavePrueba(45);
  expect(() => validarVista(contexto, datos)).toThrow();
});
test("una cuestión abstenida no se puede confirmar y una fecha se presenta con su pasaje", () => {
  const datos = terminada();
  const base = {
    accion: "confirmar_fecha",
    cuestion_id: clavePrueba(41),
    fecha_juridica: "2024-03-16",
    fundamento: datos.cuestiones[1].fundamento,
  };
  expect(prepararOrden(datos, base).orden).toEqual(base);
  for (const invalido of [
    { cuestion_id: clavePrueba(42) },
    { fundamento: null },
    { fecha_juridica: "2024-02-31" },
    { usuario_id: clavePrueba(4) },
  ]) {
    expect(() => prepararOrden(datos, { ...base, ...invalido })).toThrow();
  }
});
test("una contradicción sin relación verificada no se publica", () => {
  const seleccion = ejemploMotor().contradicciones[0];
  expect(contradiccion.safeParse({ ...seleccion, relacion: "indeterminada" }).success).toBe(false);
  expect(contradiccion.safeParse({ ...seleccion, derecha: undefined }).success).toBe(false);
});

test("los intervalos no se solapan y el profesional solo puede asignar identidades propuestas y confirmadas", () => {
  const v = ejemploMotor();
  const ambigua = { accion: "asignar_identidad", mencion_id: clavePrueba(12) };
  const candidata = { ...ambigua, identidad_id: clavePrueba(31) };
  expect(prepararOrden(v, candidata).orden).toEqual(candidata);
  expect(() => prepararOrden(v, { ...ambigua, identidad_id: clavePrueba(30) })).toThrow();
  expect(() => prepararOrden(v, { ...ambigua, identidad_id: clavePrueba(32) })).toThrow();
  expect(() => prepararOrden(v, { ...candidata, mencion_id: clavePrueba(11) })).toThrow();
  const p = v.revision!.paginas[0];
  p.menciones[1].inicio = p.menciones[0].inicio + 1;
  expect(vistaMotor.safeParse(v).success).toBe(false);
});
test("el progreso de otra revisión y las fechas con aprobación anulada no autorizan cambios", () => {
  const v = terminada();
  const anterior = prepararOrden(v, {
    accion: "confirmar_fecha",
    cuestion_id: clavePrueba(41),
    fecha_juridica: "2024-03-16",
    fundamento: v.cuestiones[1].fundamento,
  });
  v.revision!.huellas.ocr = "a".repeat(64);
  expect(() => prepararOrden(v, anterior.orden)).toThrow();
});

test("solo se remite al motor una orden sobre el mismo asunto y la misma versión", async () => {
  const v = paraAprobar();
  const s = prepararOrden(v, {
    accion: "aprobar",
    huellas: v.revision!.huellas,
    revalidar_conjunto: true,
  });
  expect(revalidarSolicitud(v, s)).toEqual(s);
  expect(() => revalidarSolicitud(v, { ...s, expediente_id: clavePrueba(50) })).toThrow();
  expect(() => revalidarSolicitud(v, { ...s, huella_entrada: "a".repeat(64) })).toThrow();
  v.revision!.paginas[1].revisada = false;
  expect(() => revalidarSolicitud(v, s)).toThrow();
});

test("si se incorpora otro documento, la aprobación anterior no habilita los resultados ni las fechas", async () => {
  const v = terminada();
  expect(aprobacionAplicable(v)).toBe(true);
  v.progreso.documentos.push({
    ...v.progreso.documentos[0],
    documento_id: clavePrueba(99),
    estado: "recibido",
    procesadas: 0,
    paginas: null,
  });
  expect(aprobacionAplicable(v)).toBe(false);
  expect(() =>
    prepararOrden(v, {
      accion: "confirmar_fecha",
      cuestion_id: clavePrueba(41),
      fecha_juridica: "2024-03-16",
      fundamento: v.cuestiones[1].fundamento,
    }),
  ).toThrow();
});

test("una revisión pendiente no distribuye el análisis anterior al navegador", async () => {
  const antes = ejemploMotor();
  const v = proyectarResultados(antes);
  expect(v.hechos).toEqual([]);
  expect(v.contradicciones).toEqual([]);
  expect(v.cuestiones).toEqual([]);
  expect(v.dictamenes).toEqual([]);
  expect(v.revision).toEqual(antes.revision);
  expect(proyectarResultados(terminada())).toEqual(terminada());
});
test("la versión anterior se conserva como histórica si cambian la fecha, la huella o la aprobación", async () => {
  const v = terminada();
  const previa = v.dictamenes[0],
    actual = v.dictamenes[1];
  expect(corresponde(v, previa)).toBe(false);
  expect(corresponde(v, actual)).toBe(true);
  const modificada = structuredClone(actual);
  modificada.entradas.aprobaciones = [clavePrueba(16)];
  expect(corresponde(v, modificada)).toBe(false);
  const fecha = v.cuestiones.find((c) => c.estado === "confirmada")!;
  fecha.fecha_juridica = "2024-04-04";
  expect(corresponde(v, actual)).toBe(false);
});
test("no se admite una conclusión con fechas contradictorias para la misma cuestión", () => {
  const d = versionPrueba();
  d.entradas.fechas.push({ ...d.entradas.fechas[0], fecha_juridica: "2024-04-04" });
  expect(dictamen.safeParse(d).success).toBe(false);
});

test("una cita activa no puede abrir el pasaje de otra página ni de otro documento", () => {
  for (const cruzado of [{ documento_id: clavePrueba(99) }, { pagina: 1 }, { pasaje_id: "ajeno" }]) {
    const v = structuredClone(terminada());
    Object.assign(v.hechos[0].fuente, cruzado);
    expect(() => proyectarResultados(v)).toThrow();
  }
  const v = structuredClone(terminada());
  v.contradicciones[0].derecha.pasaje_id = "inexistente";
  expect(() => proyectarResultados(v)).toThrow();
  const expediente = structuredClone(terminada());
  expediente.dictamenes[1].premisas[0].documentos[0].pagina = 2;
  expect(() => proyectarResultados(expediente)).toThrow();
});
