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
todos los planes: `docs/PLANES.md`. **En pausa hasta que el propietario explique su idea** (no implementar).

**Etapa 0 · Decisiones del propietario**
- [ ] Segmento, marca y dominio; alojamiento C, A o E (§23; letras de la spec del motor, D es la demo local); presupuestos de asesoría, prueba de intrusión e ISO;
      cuentas de desarrollador de Apple y Google para la aplicación nativa.

**Etapa 1 · Base común**
- [ ] T67B: base de verificación aislada sin la lentitud de T67 (Plan 8, P1-T67B).
- [ ] Índice con versión (Plan 5, F1-INDICE y F1-PROVEEDOR) y contratos entre web y núcleo (Plan 8, P1-CONTRATOS).
- [ ] Saldo mensual por despacho y registro de devoluciones (Plan 8, P2-CUOTAS).
- [ ] Integrar la rama `codex/web-workspace` en `main` o fijar su contrato con el núcleo, y reescribir las instrucciones
      de Codex de escritorio para la beta completa (Plan 8, P1-CONTRATOS y P1-INSTRUCCIONES).

**Etapa 2 · Fuentes y garantías (en paralelo)**
- [ ] Fuentes: v1.2 ciega, comprobador de escritos, aviso de reforma, EUR-Lex, doctrina y convenios (Plan 5).
- [ ] Garantías: fase G del motor (Plan 3) y cuenta con MFA, SSO, exportación y borrado (Plan 8, P1-CUENTA).

**Etapa 3 · Expediente, despacho, integraciones y web (en paralelo)**
- [ ] Expediente: motor, fases 1 a 4 (Plan 3).
- [ ] Despacho: agenda y cómputo de plazos, LexNET, clientes y conflictos, horas, facturación con Verifactu, firma y
      portal (Plan 6).
- [ ] Integraciones: Word, correo, nube, API y MCP, aplicación instalable y nativa (Plan 7).
- [ ] Web pública, cobro, legal, seguridad, operación, despliegue y pilotos (Plan 8).

**Etapa 4 · Ensayo general** y **etapa 5 · Beta**: pilotos con material ficticio, carga, restauración, baja, prueba de
intrusión y apertura de lo que cumpla su condición (§28 y §29).

### Plan 2 — Corpus y chat (propietario, 2026-12-12: visto bueno a todo; ahora al servicio del Plan 4)

«Olvídate del plan de empresa, céntrate en todo lo que tiene que ver con el corpus y el chat, para ir ampliándolo y
mejorándolo.» Cada mejora se mide con su regla comiteada antes (lo peor de 3) y se ataca una palanca cada vez.

**A. Cerrar lo que está en marcha**
- [x] T64 (frescura por norma): integrado (0b8c919), índice recargado (528.303 trozos, 0 NULL), sonda sin BOE.
- [x] Push con las etiquetas `medido/*` y `previo/*` (main en GitHub hasta `d3f0cec`; verificación de 1.004 s).
- [ ] T63 (Stryker incremental): Codex no pudo medir (reglas de `lanzar`). El coordinador mide con la cola sola: pasada
      completa, incremental sin cambios e incremental tras tocar un archivo; misma tabla por archivo y mismos tiempos
      agotados. Calibrar `costeMB`. Integrar solo si cuadra.
- [ ] #0012: T67 (base temporal propia por verificación) hecho por Codex y auditado, pero **sin integrar**: su
      verificación completa se cortó a los 5.449 s con Stryker al 19 %, frente a 1.004 s sin T67. La lentitud la
      introduce T67; T67B antes de integrar. **En pausa** por orden del propietario (2026-12-13: no implementar más).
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
- [ ] #0013: 68 normas aún no vigentes sin trozos (invisibles); indexar también la versión futura con su fecha.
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

**G. Plan de empresa (propietario, 2026-12-13: prioridad actual; no implementar nada más hasta que explique su idea)**
- [x] `docs/empresa/plan-de-empresa.md` v3 (Claude): competencia y matriz, workspace por fases, web, precios,
      seguridad, legal, alojamiento, presupuesto y lista de lanzamiento; dossieres en `docs/empresa/fuentes/`.
- [x] El propietario elige la beta completa, sin fechas (2026-12-13): plan de empresa v3.1 (§2, §5 y §28).
- [ ] Alojamiento y gastos (§23 y §25): etapa 0 del Plan 4.
- [ ] Auditoría D33 del plan v3 por Codex, cuando el propietario lo autorice.
- Workspace web (rama `codex/web-workspace`) y motor de expedientes (spec v4): forman parte del Plan 4.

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
