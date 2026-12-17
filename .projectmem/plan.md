# n8nJuridico — plan

> Editable **intent** file: ideas + plans — what we *mean to do*.
> This is NOT the event log. `events.jsonl` -> `summary.md` records what
> *happened*; this file records what we *intend*. The AI reads it at
> session start and edits it directly (like `PROJECT_MAP.md`): add ideas
> and plans, check items off, move done work down to Shipped. Plans are
> never logged as events.

Dueños: este archivo y `docs/empresa/plan-de-empresa.md` son de Claude (coordinador; el plan de empresa, desde el
2026-12-13 por decisión del propietario). Mapa de todos los planes y su relación: `docs/PLANES.md`. Modo automático: «sigue con el plan» = seguir solo y dar un estado corto.

## Ideas
_Loose thoughts, not yet committed to._

- Reordenador local (Qwen3) y anotaciones al indexar: brazos del plan de medición de `recuperacion.md:31-49`.
- Asistente sobre los datos del despacho y complementos de Word, Outlook y Gmail: ya en el catálogo de la beta (Plan 4).

## Active plans
_What we're working toward now. Use `- [ ]` / `- [x]` checklists._

### Plan 4 — Beta completa (propietario, 2026-12-13)

«Quiero una beta lo más completa posible, no dejar mejoras para más adelante»; «primero todo en local» hasta su visto
bueno (D2); lo implementa Codex con `gpt-6.3-astra` en carriles paralelos
(`docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`); «los plazos dependerán de lo rápido que
seamos programando». Destino y catálogo: `docs/empresa/plan-de-empresa.md` §5; orden por dependencias: §28. Mapa de
todos los planes: `docs/PLANES.md`. Activo (propietario, 13/12: «sigue con el plan»).

**Etapa 0 · Decisiones del propietario**
- [ ] Segmento, marca y dominio; alojamiento: C decidido (§23), falta la autorización de gasto en la puerta remota; presupuestos de prueba de intrusión e ISO (la revisión legal es propia, D35);
      cuentas de desarrollador de Apple y Google para la aplicación nativa.

**Tarjetas:** orden, carril, dependencias y estado solo en `herramientas/tarjetas.json` (tabla en `docs/PLANES.md`;
`node herramientas/tarjetas.mjs siguientes`).

### Plan 2 — Corpus y chat (propietario, 2026-12-12: visto bueno a todo; ahora al servicio del Plan 4)

**Prioridad única (propietario, 14/12):** demostrar que el chat funciona antes que nada; el resto de planes, en pausa
hasta que cumpla la «Regla de la beta» de `eval/PRERREGISTRO.md`. Fases (14/12 noche; detalle en «FASES DEL CHAT» de
`tmp_codex/mesa/COORDINADOR.md`): 0 medir bien (#0155, #0156, #0166, #0167, #0168, #0172, contador de entrada);
1 F0-BATERIAS con artículos ≥ 1000, importes y fechas, y línea base de main; 2 una palanca cada vez (artículo e
híbrida, redactor, verificador); 3 F6-CHAT en la mitad ciega y, solo si cumple, EUR-Lex y después la DGT.
F4-FECHAS aparcada. A la segunda devolución de una tarjeta, parar y rediseñar.

**48 h solo chat (propietario, 16/12, del 16/12 17:45 al 18/12 17:45):** «todas, 48 horas solo chat y medir ya». Las dos mesas trabajan solo para el chat; Fase 0 congelada salvo lo que invalide la medición (#0230); regla de parada a la segunda devolución; un experimento cada vez; medición diagnóstica de la v1.1 con lo peor de 3 ([nota](../docs/evidencia/2026-12-16-medicion-diagnostica.md)). Referencia del 12/12: réplicas válidas 53,3 % y 58,7 % (la del 46,7 % que se citaba aquí es inválida, con un error técnico: estaba mal). 16/12, lote 4aaece4b: r1 válida 52 %, r2 inválida, sin r3. Segunda terna (51cfcc1d, tras F4-VERIFICADORC): r1 inválida por verificador_invalido otra vez; sin terna válida. #0009: desde F4-VERIFICADORD (tope de 4000), 10 réplicas válidas seguidas sin error técnico, frente a 4 errores en unos 700 casos antes; D se ejercitó una vez (1019 tokens). La incidencia la cierra quien corresponda. 17/12: SERIES (cf271372) se queda; HECHOSE se revierte (4e4ad388) y F4-HECHOS queda aparcada; base SERIES ea1bea78 (58, 49 y 45 de 75). Siguiente: criba del verificador sobre sin-lsc-firma y CORTEARTICULOB.

«Olvídate del plan de empresa, céntrate en todo lo que tiene que ver con el corpus y el chat, para ir ampliándolo y
mejorándolo.» Cada mejora se mide con su regla comiteada antes (lo peor de 3) y se ataca una palanca cada vez.

**A. Cerrar lo que está en marcha**
- [x] T64 (frescura por norma): integrado (0b8c919), índice recargado (528.303 trozos, 0 NULL), sonda sin BOE.
- [x] Push con las etiquetas `medido/*` y `previo/*` (main en GitHub hasta `d3f0cec`; verificación de 1.004 s).
- [x] T63 (Stryker incremental) integrado (`989d510`): push incremental en 126 s frente a unos 1.000 s (medición del coordinador).
- [ ] Calibrar `costeMB` con el árbol completo, control con cuatro procesos y agotados (Plan 8, H07-CALIBRAR); la tabla
      por archivo ya se comparó.
- [x] #0012 cerrada: T67 integrado (`b1b84f0`); medido a solas verifica como `main`.
- [x] D33: auditoría A09 (rango `cb034e5..46e4e20`), sin P1 y sin veredictos invertidos; correcciones en su sitio y dos
      reaperturas. Dictamen final NO CONFORME por un residuo ya corregido: la marca no avanza y la próxima auditoría
      empieza en `cb034e5`.
- Firecrawl apagado siempre que nadie lo use (propietario, 2026-12-12); arrancarlo solo para una búsqueda web concreta y apagarlo al terminar.

**B. Medir lo que hay en main (búsqueda local, juez v3)** — hecho (`docs/evidencia/2026-12-12-busqueda-local.md`)
- [x] Regla sellada (3888a6b) y enmienda 1 (f903302).
- [x] Paso 0, carga gratuita: 0 errores hasta 500 a la vez; regresión de T64 hallada y corregida (T65).
- [x] Paso 1, etapa: 60 < 61 (no cumple) → candidato de orden (T66) → única remedición 69/72/71 (cumple, en desarrollo y
      con sesgo declarado).
- [x] Paso 2, prueba del sistema 10/25/50/100 a la vez: 12 réplicas válidas, citas 1 y vigencia falsa 0; 57 s el lote de
      315 casos (300 ordinarios y 15 canarios) con 100 a la vez; 2,32 € (≈ 0,0018 € por caso lanzado).

**C. Defectos conocidos del chat y del corpus**
- [ ] #0009: el verificador da salidas inválidas (en `temp-lau-a38-octubre-ocho` y `der-lsc-nueva-empresa`, y en la prueba
      del sistema en otros 4 casos); guardar la salida inválida en el informe y corregir la causa.
- [ ] P0 persistente: `sin-lsc-firma` en 10 de 12 réplicas (juez v3) y respuestas en casos `der-*`; a la batería ancha.
- [ ] #0016 (reabre #0014, cerrada por error): `rangos` sin «Ley Orgánica» y `lit-rgpd-representacion` perdido tras T66.
- [ ] Evidencias de más de 95.000 tokens: el evaluador las corta (`cota_entrada`), el chat no; decidir el límite del chat.
- [ ] #0013: fue un error dar por futuras e invisibles las 68 fichas sin trozos del chat. Al 14/12 hay 28 con
      histórico solo futuro y 40 sin versiones guardadas. El título puede localizarse en la copia. Pendientes
      la recarga diaria y el tratamiento por fecha y cobertura. Ver `docs/evidencia/2026-12-14-boe-cobertura.md`.
- [x] P3 de T61: orden por relevancia dentro de cada clase (T66, 315db18).
- [ ] #0011: 239 esquemas huérfanos de tests en la base del proyecto.
- [ ] Juez v4 (cuando toque): unidades en singular (`audit.ts:28`), derecho extranjero y cláusulas (`judge.ts:117-127`),
      desempate alfabético (`vigencia.ts:22`).

**D. Batería nueva y ancha (sin jurista)**
- [ ] Diseño por escrito (spec corta) siguiendo `recuperacion.md:31-49`: cientos de casos sobre muchas normas, solo
      comprobables contra la copia (cita literal, vigencia a fecha, derogación, abstención, caso concreto sin hecho);
      mitad de desarrollo y mitad ciega; estratos por rama del derecho y por tipo.
- [ ] Generación con las reglas de `eval/` y sellado del sha256 en el prerregistro; el propietario valida una muestra.
- [ ] v1.2 sellada para la afirmación final: una sola medición con la configuración congelada.

**E. Mejoras del chat, una palanca cada vez (embudo del brazo T44B: 102 abstenciones indebidas de casos ordinarios; la primera versión decía 106 e incluía 4 de canarios, y estaba mal — A09; clasificación por el primer paso que falla y artículo por el mapa de `docs/evidencia/2026-12-12-bloques.py`; la segunda versión construía el id «a + número», perdía dos bloques presentes y estaba mal — A09: norma 37, auditoría 30, artículo 20, verificador 9, fecha 6)**
- [ ] Búsqueda de la norma (36 % de las pérdidas): orden por relevancia (hecho, T66) y búsqueda híbrida con los embeddings de
      T57 (528.210 vectores; coinciden al 100 % con `boe_trozos`; requiere pgvector en la imagen de Docker).
- [ ] Retiradas de la auditoría (29 %): medir el redactor Sonnet 5.5 (T58, construido) frente a Haiku.
- [ ] Artículo correcto (20 %): que la búsqueda devuelva artículos (el índice ya sabe qué trozo casa), no solo normas.
- [ ] Verificador (9 %): revisar sus rechazos con la batería nueva.

**F. Ampliar el corpus (una fuente cada vez: condiciones de reutilización, robots y límites comprobados en su web
oficial; su copia, su sincronización y sus casos en la batería)**
- [ ] EUR-Lex (plan 2): alta aceptada el 2026-12-11; credenciales en el Llavero (`eurlex-webservice-n8njuridico`) y en
      `.env.local`. Primero comprobar si el contrato de versiones y vigencia sirve o hay que rediseñarlo.
- [ ] Doctrina administrativa (DGSJFP y Consejo de Estado en el BOE; consultas de la DGT).
- [ ] Convenios colectivos.
- [ ] Jurisprudencia (CENDOJ): solo si sus condiciones de reutilización lo permiten.

**G. Plan de empresa (propietario, 2026-12-13; en pausa desde el 14/12 por la prioridad única del chat)**
- [x] `docs/empresa/plan-de-empresa.md` v3 (Claude): competencia y matriz, workspace por fases, web, precios,
      seguridad, legal, alojamiento, presupuesto y lista de lanzamiento; dossieres en `docs/empresa/fuentes/`.
- [x] El propietario elige la beta completa, sin fechas (2026-12-13): plan de empresa v3.1 (§2, §5 y §28).
- [ ] Alojamiento y gastos (§23 y §25): etapa 0 del Plan 4.
- [ ] Auditoría D33 del plan v3 por Codex, cuando el propietario lo autorice.
- Workspace web (en `main` desde `daf9142`) y motor de expedientes (spec v4): forman parte del Plan 4.

## Next
_Queued, but not started._

- [ ] Ganchos o tests para las reglas de «Medir y afirmar» (D28): informe con identificador y sin sobrescribir,
      estimación de coste antes de lanzar, comprobación de la regla comiteada antes de leer.
- [ ] `herramientas/mutantes.mjs` (informe JSON de Stryker → encargo de supervivientes por archivo) y `herramientas/`
      bajo Stryker.
- [ ] T27-KNIP: quitar la dependencia `openai` si ya no se usa fuera de T57 y configurar knip.
- [ ] Gancho de cierre (D33): que no bloquee con encargos de corrección o auditoría en curso.

## Someday / maybe

- Chat de pruebas como artefacto de claude.ai (superado por la web).
- Prueba de contradicciones con Haiku real antes de medir IMPLICACION.

## Shipped
_Move completed plans here so the top stays about the future._

- [x] 2026-12-12: T44 + T44B adoptados e integrados (búsqueda por nombre de norma; verificador sin casos concretos a
      medias); T58 (redactor propio); T59 (preparar no reutiliza ramas ajenas); T60 (auditor de citas conserva < y >);
      T61 (búsqueda local en Postgres, el BOE solo para sincronizar); T62 (evaluador concurrente, juez v3); juez v3
      declarado; sincronización diaria a las 12:00 con aviso de fallo; Codex con gpt-6.3-astra (D24).
- [x] Plan 1 (2026-12-11/12): T1-T11, juez y evaluación cableada, brazos base/T44/T44B, auditorías A01-A08.
      Retirado: «la v1 aprueba» (una sola ejecución), T12-JUEZC y T13 como estaban escritos (el verificador ya está
      activado y medido en los brazos).
- [x] Fase A (D6, D10, D16-D18), fase B (D19, D20), D24 y Tarea 1 integrada (cce19aa) — 2026-12-11
- [x] D28: toda norma con su hook; cola de trabajos pesados con margen del 15 % (H01-PESADO); T02; D13 y D14 fusionadas.
- [x] Pre-push que verifica el árbol del OID en un worktree temporal (`verificar.mjs push`).
