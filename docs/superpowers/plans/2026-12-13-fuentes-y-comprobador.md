# Fuentes, chat y comprobador · Plan 5 — Plan de implementación

> **Modo de ejecución (D7):** cada tarjeta se encarga a Codex con `node herramientas/codex.mjs`; Claude coordina, audita
> e integra. El paso a paso TDD se escribe en el ENCARGO de cada tarjeta, con el código de ese momento.

> **Estado (14/12/2026) en curso.** Forma parte del Plan 4 (beta completa, `.projectmem/plan.md`). Formaliza en
> tarjetas los bloques C a F del Plan 2 y cubre del catálogo de la beta (plan de empresa §5) las filas de Fuentes y la
> segunda lectura. Mapa de planes: `docs/PLANES.md`.

**Goal:** que el abogado compruebe cada cita de su escrito contra la redacción del BOE a la fecha que importa, abra y
compare versiones, reciba el aviso cuando cambia un artículo que citó y pregunte al chat con más fuentes, todo medido
antes de afirmarlo.

**Diseño:** plan de empresa §6 (qué comprueba cada cita), §7 (aviso de reforma y segunda lectura), §12 (medición) y §13
(corpus), sobre el diseño aprobado del chat (`specs/2026-12-11-chat-juridico-design.md`, D5). El comprobador y el aviso
no tienen spec propia: diseño **aprobado por el propietario el 13/12/2026** («sí, apruebo los diseños de los planes 5 a 8»).

**Tech Stack:** el del chat (Node 24, pnpm, Next 16, TypeScript estricto, zod, Vitest, Stryker, Postgres 17).

**Archivos:** `src/core/`, `src/sources/`, `src/indice/`, `src/pipeline/`, `src/comprobador/` (nuevo), `src/avisos/`
(nuevo), `eval/`. Del lado de la web solo consume contratos (Plan 8, P1-CONTRATOS).

## Global Constraints

- Las del Plan 1 (TDD, español, zod en la frontera, sin `any`, mutantes ≥ 85 % por archivo, nada simulado).
- El literal citado procede siempre de la copia local a la fecha jurídica; el BOE solo para sincronizar (memoria
  `escala-base-propia`).
- Cada métrica se sella en `eval/PRERREGISTRO.md` antes de medirla; peor de 3 réplicas; precisión junto a cobertura,
  abstenciones indebidas y errores técnicos.
- Ninguna afirmación comercial sin la v1.2 ciega superada (plan de empresa §12).
- Verificaciones en una base temporal propia, nunca en la base del proyecto (#0012).

## Fase 0 · Verificaciones [X]

- **F0-FUENTES** (hecha el 14/12 por coordinación Codex, común al Plan 3; auditada por Claude el 14/12: conforme).
  [Condiciones por fuente](../../conocimiento/paginas/reutilizacion-fuentes.md) y
  [evidencia y restricciones](../../empresa/fuentes/2026-12-14-reutilizacion.md). Cerradas las doce preguntas de la
  [primera tanda](../../empresa/fuentes/2026-12-13-tanda1-fuentes.md). Auditoría de Claude (14/12): se cotejaron con
  la web oficial la licencia y el robots del BOE y el aviso del CENDOJ. DGT, solo lectura manual a ritmo prudente. Cada F5 queda dentro de los
  límites de su canal. Siguen reservados al propietario las altas, los convenios, el gasto y las autorizaciones.
  Se revisaron la reutilización comercial, los límites, los formatos y robots de EUR-Lex, DGSJFP, Consejo de
  Estado, DGT, convenios y CENDOJ. Para F0-BATERIAS se revisaron también TEAC, exámenes oficiales con plantilla
  y Tribunal Constitucional. Solo se usarán las fuentes admitidas para cada fin.
- **F0-CONSOLIDACION** (coordinación, hecha el 14/12): [contraste y criterios de cita](../../evidencia/2026-12-14-boe-cobertura.md).
  Se atribuyeron por error las 68 ausencias de #0013 a normas futuras. En este corte son 28 con fragmentos
  posteriores a la fecha y 40 sin versiones guardadas. Si falta la disposición (#0015, p. ej. RDL 43/2026),
  no citarla a partir de una norma modificada. La recarga y el tratamiento en producto siguen pendientes.
- **F0-BATERIAS** (borrador del coordinador Codex desde el 14/12; Claude lo audita antes de sellar y el propietario
  valida una muestra): batería ancha del chat (Plan 2, bloque D) y validación del razonamiento jurídico sin abogado
  externo, según la decisión del propietario del 12/12. Cuatro piezas:
  - respuestas oficiales como referencia: consultas vinculantes de la DGT, TEAC, DGSJFP y exámenes oficiales con
    plantilla (TC más adelante), solo de las fuentes que F0-FUENTES dé por reutilizables;
  - pruebas sin oráculo: coherencia entre reformulaciones, contradicciones, premisas falsas y abstención calibrada;
  - juez de IA de otra familia, solo tras medir su acuerdo con las respuestas oficiales;
  - muestra pequeña revisada por el propietario.
  [Borrador de coordinación](../specs/2026-12-14-baterias-razonamiento-design.md) entregado el 14/12,
  con [protocolo](../../evidencia/2026-12-14-baterias-protocolo.md) y
  [controles sintéticos](../../evidencia/2026-12-14-baterias-controles.md). La parte del comprobador es F2-BATERIA.
  **Auditoría de Claude (14/12): se devuelve y se parte en dos.** F0-BATERIAS queda como la batería del chat sobre
  el BOE para F6-CHAT (600 casos ciegos con conclusión calculada desde la copia, enmienda 2 de la regla de la beta).
  Las respuestas oficiales, el juez de otra familia, los pares sin oráculo y los lectores pasan a F0-RAZONAMIENTO.
  El [contrato del 15/12](../../evidencia/2026-12-15-baterias-recuperacion.md) añade artículo,
  párrafo y cita literal esperados y separa la búsqueda del diagnóstico con oráculo en desarrollo.
  Segunda auditoría (14/12, sobre c807b5d): criterios conformes; se devuelve por la custodia (temporal, con semilla
  del propietario), el generador en el repo, la viabilidad por cruce y los errores técnicos frente a #0009.
- **F0-RAZONAMIENTO**: la validación del razonamiento jurídico de F0-BATERIAS (DGT y DGSJFP como referencia, juez
  de otra familia calibrado, pares sin oráculo y lectores independientes), para F6-V12. Sella su propia regla.

## Fase 1 · Índice con versión (base de todo lo demás)

- **F1-INDICE** (dueño; E4-INDICE del Plan 3 y P1-CONTRATOS del Plan 8 lo consumen): exportar todas las versiones con
  intervalo e id `norma#bloque#version#parte`.
- **F1-INDICE-CARGA**: cargar todas las versiones en una tabla propia de la copia local (`boe_trozos_versiones`, con su
  migración); `boe_trozos` y la búsqueda del chat no cambian, para no alterar el chat ni las mediciones (partida de
  F1-INDICE).
- **F1-PROVEEDOR**: el proveedor de índice devuelve norma, bloque, pasaje, intervalo y marca de copia (plan de empresa
  §27); contrato zod versionado para la web.
- **F1-FUTURAS**: indexar las versiones futuras con su fecha (#0013).
- **F1-RECARGA** (coordinación, #0067): conectar `pnpm indice:cargar-versiones` a la sincronización diaria de las
  12:00, solo tras una copia incremental completa y correcta. Una parada o fallo impide la recarga. Verificar
  en copia aislada que la sustitución es atómica, que conserva el histórico anterior ante fallo y que el fallo
  llega al aviso diario. Conservar el circuito de `boe_trozos` del chat. Para cerrar, registrar una pasada del
  flujo diario con sus códigos de salida, marca de la copia en origen e índice, recuento y una búsqueda por fecha.
  Contrastar las 68 normas de #0013 con la copia de referencia y explicar las diferencias. Sin datos de conexión.
  [Pasada manual e instalación del 14/12](../../evidencia/2026-12-14-boe-recarga.md), con respaldo. La carga
  histórica tardó 172,839 s y terminó con código 0. Queda por observar la ejecución ordinaria de las 12:00.

## Fase 2 · Comprobador de escritos y artículo a fecha

> **Rediseño (propietario, 14/12/2026):** F2-REFERENCIAS(B-D) y F2-DIMENSIONES(B-D) se retiran tras cuatro vueltas sin
> converger. Las sustituyen las seis tarjetas siguientes, con la lista cerrada de normas primero:
> [spec](../specs/2026-12-14-comprobador-citas-design.md). Sus ramas quedan como referencia de casos difíciles.

- **F2-REFERENCIAS**, **F2-REFERENCIASB**, **F2-REFERENCIASC**: retiradas (reglas sobre texto libre); las sustituyen
  F2-CATALOGO, F2-GRAMATICA y F2-DETECTOR.
- **F2-DIMENSIONES**, **F2-DIMENSIONESB**, **F2-DIMENSIONESC**: retiradas; las sustituye F2-DIMENSIONES2.
- **F2-GRAMATICA**: única gramática de designación (artículo, ordinal, sufijo de la lista fija de la spec, apartado,
  letra, enumeración e intervalo) en `src/comprobador/gramatica.ts`: `leerDesignaciones(texto, desde)` con posiciones
  `[inicio,fin)` del original y `claveArticulo(d)` en el formato de `normalizeArticleNumber` («9», «9-bis»), que pasa a
  delegar en ella sin romper sus tests. `leerRubrica(titulo)` lee «Artículo 15 ter» de `source_blocks.titulo`: el
  `block_id` de la copia no sirve de clave («a1-2» es el artículo 15 ter de la LEC). Lo que no encaja entero, null.
- **F2-CATALOGO**: `pnpm comprobador:catalogo` cuenta en `source_blocks` las citas con designación oficial por norma y
  genera `src/comprobador/catalogo.json` (100-200 normas estatales más los códigos citados por nombre). Por norma:
  `normaId`, designación, título corto, siglas y variantes cerradas. `cargarCatalogo()` lo valida con zod; las siglas
  que comparten dos normas se marcan ambiguas. Claude propone siglas y títulos y el propietario revisa la lista antes de
  medir (no antes de construir).
- **F2-DETECTOR**: `detectarCitas(texto, catalogo)` en `src/comprobador/detector.ts` con los patrones cerrados de la spec.
  Cada cita: `reconocida` (norma, artículo o intervalo, apartado y letra), `ambigua` (candidatas) o `no_reconocida`;
  una enumeración da una cita por artículo. Nunca elige una norma que no esté escrita.
- **F2-DIMENSIONES2**: `comprobarCita(cita, fecha)` en `src/comprobador/dimensiones.ts`: identificación por la rúbrica
  leída con F2-GRAMATICA (`existe` o `articulo_inexistente`), vigencia a la fecha del escrito con `comparador.ts`,
  apartado y letra «no comprobado». Lo que la copia no resuelve, `no_localizada`; ningún vacío se aprueba.
- **F2-DISPOSICIONES**: «disposición adicional/transitoria/derogatoria/final» con ordinal o «única» en la gramática, el
  detector y la lectura de rúbricas, con sus casos en la batería.
- **F2-BATERIA**: dos baterías con mitad ciega: párrafos reales del BOE con citas completas (verdad propuesta por Sonnet,
  tope 5 €, muestra revisada por el propietario) y 100 escritos propios con siglas y trampas (D35, muestra de 10). Regla
  sellada en `eval/PRERREGISTRO.md` antes de medir; se publica la cobertura del catálogo junto a la detección.
- **Foco de revisión de las seis** (cada ENCARGO prueba los que le tocan):
  1. Texto pegado de un PDF: guion de corte de línea, salto de línea o espacio duro dentro de «art. 9 bis» y «Ley 1/ 2000».
  2. Acentos descompuestos (NFD) y comillas tipográficas en «artículo», «quáter» y las siglas.
  3. Mayúsculas completas: «ARTÍCULO 24 DE LA LEY DE ENJUICIAMIENTO CIVIL».
  4. Una cita dentro de un texto literal entrecomillado de otra norma: se detecta y se marca, sin cambiar de norma.
  5. Un escrito de 100 páginas: el tiempo crece de forma lineal, con un límite medido.
- **F2-LITERALIDAD**: apartado, literalidad y resaltados del comprobador, tras F2-DIMENSIONES2.
- **F2-REVISION**: reunir la detección y las cuatro dimensiones en una revisión versionada con huella,
  hallazgos y decisión humana. Informe DOCX/PDF y JSON (§6).
- **F2-MARCAS**: marcas de cambios entre dos redacciones (Myers por tokens, sin dependencias), antes de F2-COMPARADOR.
- **F2-COMPARADOR**: redacción a una fecha, comparación entre dos versiones con marcas accesibles y enlace oficial.
- **Medición**: F2-BATERIA ciega una sola vez; 0 coincidencias falsas observadas y detección ≥ 95 % dentro de alcance (§13).

## Fase 3 · Aviso de reforma y segunda lectura

- **F3-CAMBIOS**: tras una sincronización válida, cambios por artículo (versión, huella, fecha de efectos), separando
  publicación, cambio editorial y entrada en vigor futura (§7).
- **F3-AVISOS**: aviso único por asunto, artículo y versión; idempotente; solo a quien tiene acceso; decisiones
  «Mantener por fecha», «Preparar corrección», «Asignar» y «Posponer».
- **F3-SEGUNDA-LECTURA**: informe firmado por versión que otro profesional reproduce (misma fecha, mismo pasaje).
- **Medición**: cambios históricos conocidos (uno futuro y una rectificación): todos los vínculos, 0 duplicados, 0
  avisos sin acceso. Segunda lectura: un segundo profesional reproduce el 100 % de una muestra de informes (misma
  fecha, mismo pasaje, misma decisión registrada).

## Fase 4 · Calidad del chat (Plan 2, bloques C y E)

- **F4-VERIFICADOR**: guardar la salida inválida y corregir su causa (#0009) tras F4-LIMITEC, que también
  toca el verificador.
  F4-VERIFICADORC (`6772f137`) acotó la salida del verificador sin eliminar el error: en la segunda terna diagnóstica
  del 16/12 volvió a aparecer. El diagnóstico de #0009 va en estas tarjetas, todas integradas:
- **F4-DIAGNOSTICO**: contar por réplica las verificaciones inválidas, separando JSON ilegible, esquema inválido e
  indeterminado (`1b5836f8`, letra D).
- **F4-DIAGPRUEBAS**: detectar un segundo intento tras fallar la proyección de la causa técnica (`3963a287`).
- **F4-VERIFPRUEBAS**: fijar con pruebas las instrucciones, el esquema y el límite del verificador (`1f9137b9`).
- **F4-METADATOS**: registrar el motivo de parada y los tokens de cada fallo terminal (`869257b9`).
- **F4-METACELDA**: impedir que una observación herede los datos o la identidad de otra llamada (`692fde73`).
- **F4-METAPRUEBAS**: comprobar la atribución en el informe pendiente y en el definitivo de la réplica (`697c56ed`).
- **F4-HECHOS**: el P0 `sin-lsc-firma` y su familia. En casos concretos a los que falta un hecho, o que aplican una
  regla general al caso, el chat responde con una cita válida en vez de abstenerse o pedir el hecho. Diagnóstico
  sintético primero, sin abrir la batería; después la corrección con su regla sellada (regla de la beta: P0 = 0).
- **F4-LIMITE**: límite de evidencia del chat alineado con el evaluador (95.000 tokens).
- **F4-LIMITEB**: conservar el valor de la petición completa al estimar y contar. Rechazar antes de generar
  los datos que cambien al copiarlos. Solo queda exento el planificador reconocido por su instrucción exacta.
  El contador de producción depende de la puerta autorizada en G-SALIDA-MIGRAR.
- **F4-LIMITEC**: reparación de F4-LIMITEB, integrada en `e3e531b`. Aplica el límite de 95.000 al modelo efectivo y
  captura los datos antes de estimar y contar; cierra F4-LIMITE y F4-LIMITEB.
- **F4-RANGOS**: «Ley Orgánica» en `rankNormas` y el caso perdido tras T66 (#0016, que reabre #0014).
- **F4-PALANCAS**: una palanca cada vez con su regla sellada: búsqueda híbrida con los vectores de T57, búsqueda por
  artículo y redactor Sonnet 5.5 frente a Haiku. La primera entrega conserva la procedencia y la huella de cada
  redacción previa al verificador. La tarjeta queda abierta hasta los tres ensayos independientes y sellados.
  El [embudo tras T66](../../evidencia/2026-12-14-embudo-t66.md) fija el orden de trabajo del 14/12.
  El propietario añade el 15/12 las cinco [palancas de recuperación](../../evidencia/2026-12-15-cola-recuperacion.md)
  a la cola de Fase 2. Se contrastan por separado y con su regla comiteada antes de medir cada una.
  Primero se ensaya el orden de artículos. F4-PALANCAS entera tiene un tope de 200 USD (170 €). El de 35 € queda sustituido. Gasto real máximo por palanca:
  artículo 10 €, Sonnet con su control 60 €, híbrida 15 € (D9, A16-08). Solo las preguntas públicas de la
  batería de desarrollo se pueden enviar al dominio global de OpenAI en la medición híbrida. Véanse D12 y E5-DESPLIEGUE.
  Reparación independiente pendiente de alta en la tabla de tarjetas. F4-FECHAS (A, después de F4-PALANCASC, #0089)
  distingue la fecha de consulta de los años de aprobación
  de un texto o cierre de un ejercicio. Reproducir primero las dos abstenciones con reloj real y de evaluación.
  Conservar la petición de precisión cuando haya conflicto, también en el historial. Mantener sellados casos y juez.
  Fijar una misma revisión para cada par de la medición, sin atribuir al orden de artículos el efecto de esta reparación.
- **F4-ALCANCE**: alcance visible en cada respuesta (fuentes cubiertas y fecha de la copia); el recorrido móvil cuenta
  las solicitudes a la ruta del chat al abrir y cerrar el folio.

## Fase 5 · Fuentes nuevas (Plan 2, bloque F)

- **F5-EURLEX**, **F5-DOCTRINA**, **F5-CONVENIOS**: una fuente cada vez, con su copia, sincronización, contrato de
  versiones y casos propios en la batería; solo tras F0-FUENTES.

## Fase 6 · Medición pública

- **F6-CHAT**: primero, por la prioridad única del propietario (14/12: «sí, sepáralo en F6-CHAT y F6-V12
  completa»). Demuestra el chat sobre el corpus del BOE ya cargado: mitad ciega de la batería de F0-BATERIAS y una
  sola medición con la configuración congelada, con la «Regla de la beta» de `eval/PRERREGISTRO.md`. Depende solo
  de F0-BATERIAS, de la fase 4 y de F6-JUEZ4.
- **F6-JUEZ4**: juez v4 para F6-CHAT. Coteja la conclusión con el oro del caso (con el v3 aprueban a la vez una
  conclusión y la contraria si las citas son literales, F4-HECHOS), exige que una abstención por falta de un hecho
  lo nombre y recoge los arreglos pendientes del v4 (`src/core/audit.ts:28`, `eval/judge.ts:117-127`,
  `src/core/vigencia.ts:22`). Se declara en el prerregistro antes de sellar la mitad ciega.
- **F6-V12**: la medición completa, después de F6-CHAT: batería v1.2 ciega con el comprobador (fase 2), los avisos
  (fase 3) y las fuentes nuevas (fase 5), y la validación del razonamiento de F0-BATERIAS con el juez de otra
  familia ya calibrado (D20).
- **F6-PUBLICAR**: datos de la página pública de medición (lote, fecha, denominadores, abstenciones, errores); la
  página la construye el Plan 8.

## Dependencias y orden

Orden, carril, dependencias y estado de cada tarjeta: solo en `herramientas/tarjetas.json` (tabla generada en [docs/PLANES.md](../../PLANES.md#tarjetas-orden-carril-y-estado); `node herramientas/tarjetas.mjs siguientes`).
Condiciones que no son orden: la fase 3 exige la sincronización diaria estable; la fase 6 se hace con todo lo
anterior congelado.
