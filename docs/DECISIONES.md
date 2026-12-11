# Decisiones

Solo decisiones vigentes. Si una cambia, se reescribe su fila (mismo Id) y el porqué va en el
commit; git guarda lo anterior. Las citas del propietario se mantienen: son la autoridad.

| Id | Fecha | Quién | Regla |
|---|---|---|---|
| D1 | 2026-12-11 | Propietario | Orquestación todo en TypeScript + Next.js, sin n8n: «B: todo en código». |
| D2 | 2026-12-11 | Propietario | La v1 se queda en local: «1 en local». |
| D3 | 2026-12-11 | Propietario | Gasto en la API de Claude autorizado con tope de 5 €, aplicado en código (`llm_spend`): «2 sí con tope de 5€». |
| D4 | 2026-12-11 | Propietario | Las respuestas las valida un «abogado determinista» contra el texto de las fuentes: «creamos un abogado determinista que valide las respuestas en funcion del texto». |
| D5 | 2026-12-11 | Propietario | Diseño aprobado: [spec](superpowers/specs/2026-12-11-chat-juridico-design.md). «Aprobado». |
| D6 | 2026-12-11 | Propietario | El Plan 1 cubre solo el BOE de punta a punta; EUR-Lex, DGT y TC van en el Plan 2: «Sí, solo BOE». |
| D7 | 2026-12-11 | Propietario | Codex hace el trabajo pesado y Claude audita y hace lo ligero: «encargar a codex el trabajo pesado y en claude aqui las auditorias». |
| D8 | 2026-12-11 | Propietario | Todo queda documentado en Markdown al estilo corpushonduras: «quiero que todo lo que hagamos quede bien documentado». |
| D9 | 2026-12-11 | Propietario | Modelo del chat: Claude Haiku 5.5 por la API (clave de la Console), en desarrollo y en producción. Sonnet 5.5 como advisor queda **apagado** por defecto; solo se enciende con una decisión expresa y con tope de usos y de gasto propios: «prefiero hacerlo todo con haiku por la apikey y el tema de sonnet tenemos que controlarlo mucho». Detalle en [[plataforma-claude]]. |
| D10 | 2026-12-11 | Propietario | Esta documentación es memoria del desarrollo; el chat nunca responde desde ella, solo desde evidencia oficial verificada al momento: «Sí, solo memoria». |
| D11 | 2026-12-11 | Claude | Codex no consulta a Claude durante un encargo: el auditor debe ser independiente del autor. |
| D12 | 2026-12-11 | Propietario | Sin modelo local: el desarrollo también usa Haiku por la API, dentro del tope de gasto de D3 (incluye lo que se gaste desarrollando). |
| D13 | 2026-12-11 | Propietario | Herramientas de desarrollo: CLIs en Node (`.mjs`) sin dependencias, con tests `node --test`, que funcionan antes que el producto; context-mode y graphify instalados y configurados, con graphify solo para ver quién llama a qué: «puedes tambien instalar context-mode y graphify, y dejarlos totalmente configurados». Ver [[herramientas-contexto]]. |
| D16 | 2026-12-11 | Propietario | Repositorio privado en GitHub como copia remota y para la CI, que ejecuta la misma verificación que el pre-push: «Sí, privado». |
| D18 | 2026-12-11 | Propietario | `.claude/settings.json` del proyecto deniega `git reset --hard`, `git push --force` y `--no-verify`: «Sí». |
| D19 | 2026-12-11 | Propietario | Ganchos de git versionados (lefthook desde D27; nunca `--no-verify` ni `LEFTHOOK=0`) y guardas antes de la Tarea 1 (B1–B4): topes de CLAUDE.md (40 líneas propias) y DECISIONES (30 filas) con aviso al 80 %; recibos sin scripts y con «Aprendido:»; gitleaks y tope de 1 MiB en pre-commit; asunto «<TARJETA\|tipo>: resumen»; pre-push = CI = `herramientas/verificar.mjs`. |
| D20 | 2026-12-11 | Propietario | Criterios de aprobado de la v1, prerregistrados: ≥ 95 % de citas correctas en ≥ 100 casos y 0 `vigencia_falsa` (spec §9). Plan: ESLint sin excepciones y `pnpm verificar` (T1), modelos Anthropic en lista cerrada (T7), test anti-fuga de la batería (T12). |
| D21 | 2026-12-11 | Propietario | Ganchos: salud y versión de context-mode al empezar la sesión, con actualización automática; puerta de documentación al cerrar; índice regenerado al tocar docs/; un commit que toca una herramienta o un gancho toca también su documentación. |
| D22 | 2026-12-11 | Propietario | CLI antes que MCP, porque gasta menos tokens. Codex trabaja sin MCP; Claude usa projectmem por `pjm` (el gancho de inicio inyecta `pjm brief`). context-mode no tiene CLI de trabajo: Claude lo sigue usando como plugin y Codex manda las salidas grandes a archivo. |
| D23 | 2026-12-11 | Propietario | Carga progresiva («code mode»): herramientas con `--help` y skills del proyecto para los ciclos repetidos. Usar siempre las skills aplicables, también en Codex y en los subagentes. |
| D24 | 2026-12-11 | Propietario | Codex usa siempre `gpt-6.2-sol`; el esfuerzo se adapta a la complejidad de cada encargo (línea `Complejidad:` del ENCARGO → low/medium/high/xhigh): «de codex quiero usar siempre sol 6.2 y el esfuerzo adaptado a la complejidad». |
| D25 | 2026-12-11 | Propietario | Los documentos y el código dicen solo lo vigente: se reescribe en su sitio, sin tachados ni «qué sustituyó a qué»; el porqué va en el commit. El lint lo comprueba en docs/ y CLAUDE.md: «Sí, estado actual». |
| D26 | 2026-12-11 | Propietario | El primer nivel del repo es una lista cerrada en «## Estructura del repositorio» de docs/README.md; el lint rechaza lo demás. El encargo inicial vive en `docs/PROMPT_inicio.md`: «sí, sigue con el 4». |
| D27 | 2026-12-11 | Propietario | Antes que lo hecho a mano, herramientas probadas: Stryker (mutaciones), fast-check (tests de propiedades), jscpd (duplicados), complejidad de ESLint y cobertura de Vitest; actionlint, shellcheck, osv-scanner y lychee en ganchos y CI; lefthook y commitlint para los ganchos de git; knip bajo demanda: «prefiero usar repos que ya estan comprobados que funcionan». |
| D28 | 2026-12-11 | Propietario | Toda norma con su hook: cada regla de CLAUDE.md o de uso de CLIs se impone o se recomienda con un gancho, como `cli_reglas.py` en corpushonduras: «Toda norma con su hook». |
| D29 | 2026-12-11 | Propietario | Modo orquestador: Claude coordina y audita; los subagentes usan Sonnet 5.5 (`model: sonnet`) para investigar y para trabajo mecánico; los encargos de código van a Codex con `gpt-6.2-sol` (D24): «porque no pasas a un modo orquestador, y usas subagentes sonnet 5.5, y codex para los encargos con sol 6.2». |
| D30 | 2026-12-11 | Claude | La evaluación pregunta cada caso «a su `fecha_referencia`» (el «hoy» del chat es esa fecha), y un canario debe ser imposible de aprobar incluso respondiendo bien. La v1.0 se conserva como ejecución inválida; se corrige en la batería v1.1, con sello nuevo (el prerregistro no se edita). |
| D31 | 2026-12-11 | Claude | El verificador (3.ª llamada a Haiku) queda activado por defecto: en la batería v1.1 lleva los P0 de 7 a 0 y la precisión de citas del 85,8 % al 90,9 %. Se calibra para no abstenerse de más, y toda línea con `[E#]` debe llevar una cita literal (T14). |
| D32 | 2026-12-11 | Propietario | Consultar al advisor antes de interpretar resultados o decidir con datos, y siempre que un error se repita: a la tercera, primero el advisor. «deberías consultarle siempre que ocurran estas cosas, como la de ahora, y siempre que un error se repite 2 veces, a la tercera siempre llamar al Advisor». |
