# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# T16-AUDITORIA · Auditoría independiente de todo lo hecho hoy: código, evaluación y método

Complejidad: muy alta (127 commits; se audita también el razonamiento con el que se decidió, no solo el código)
Skills: superpowers:requesting-code-review, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

El propietario pide una auditoría **independiente** de todos los commits de hoy (`git log cb034e5^..HEAD`, el repo
entero) y de la lógica aplicada. Claude coordinó y Codex implementó, así que no se fíe de los mensajes de commit, de
`REVISION.md` ni de `docs/evidencia/`: compruebe cada afirmación contra el código y contra lo que se pueda ejecutar.
**Es solo de lectura**: no cambie código, tests, datos ni docs. Busque problemas reales, no estilo.

## Lo que hay que hacer

Auditar, por orden de importancia:

1. **La evaluación y sus conclusiones** (`eval/`, `docs/evidencia/2026-12-11-eval-v1.1.md`, `eval/PRERREGISTRO.md`, D20,
   D30, D31):
   - ¿El juez (`eval/judge.ts`) mide lo que dice D20? ¿Puede aprobar una respuesta mala o suspender una buena?
   - ¿El juez y el auditor (`src/core/audit.ts`) aplican reglas distintas a la misma cita (fecha, versión, varias
     marcas por línea, comparación de bloques, normalización)? Con T14, el auditor ya quita las citas no literales o no
     vigentes, pero el juez siguió marcando citas incorrectas: localice la causa exacta con un ejemplo reproducible
     (fixtures locales, sin API).
   - Sellado y canarios: ¿la batería v1.1 está sellada de verdad, el canario es imposible de aprobar y la prueba contra
     fugas cubre lo que promete?
   - `summarize`: ¿cuenta bien la tasa de citas, las abstenciones, `vigencia_falsa` y `v1Aprobada`? ¿Hay algún
     denominador engañoso?
   - Método: ¿se sostienen las decisiones del día con los datos que había (verificador activado por defecto en D31,
     T14, T15, «la v1 aprueba» retirado, regla de 3 ejecuciones)? Diga qué conclusión no se sostiene y por qué.
2. **Corrección del pipeline** (`src/`): vigencia y derogaciones, selección de bloques, búsqueda con relajación,
   verificador (T13 y T15), auditor (`sin_cita`), tope de gasto (5 €, D3), manejo de errores y abstenciones, fecha
   en Madrid. Señale escenarios concretos que den una respuesta errónea o una cita falsa al usuario.
3. **Seguridad y secretos**: claves solo en `.env.local`, nada de secretos en git, en los logs ni en los informes;
   validación de entradas en `app/api/chat/route.ts`.
4. **Herramientas y ganchos** (`herramientas/`, `lefthook.yml`, `.claude/settings.json`): ¿alguna norma se puede
   saltar? ¿Algún gancho da falsa seguridad (dice que comprueba algo que no comprueba)?
5. **Coherencia de los documentos**: DECISIONES, el plan y `docs/evidencia/` frente al código real; afirmaciones de los
   commits (por ejemplo, «tests que primero fallaron», «verificar a 0») que no se puedan reproducir.

## Tests

Órdenes permitidas (solo lectura):

- Puede leer todo y ejecutar `pnpm install --frozen-lockfile --store-dir .pnpm-store`, `pnpm test`, `pnpm typecheck`,
  `pnpm lint` y scripts propios en `tmp_codex/`.
- **Prohibido llamar a la API de Anthropic, a la red del BOE o usar `.env.local`.** Use solo los fixtures.
- Los informes reales de `eval/resultados/` se pueden analizar (son datos).

## Entrega: `tmp_codex/RESULTADO.md`

- Un resumen de 5 líneas: ¿qué conclusión de hoy no se sostiene?
- Los hallazgos ordenados por gravedad: **P1** (respuesta o medida falsa, o fallo de seguridad), **P2** (riesgo
  real), **P3** (menor). Cada uno lleva `archivo:línea`, el escenario concreto de fallo y la prueba (orden ejecutada
  y su salida, o el script en `tmp_codex/`). Sin prueba, márquelo como «sospecha».
- Una sección «Lógica y método» sobre las decisiones del día.
- Una sección «Comprobado y correcto», breve, para que se sepa qué se revisó.
- «## Skills usadas».

## Archivos que puedes tocar

Solo `tmp_codex/RESULTADO.md` y `tmp_codex/*` (scripts de prueba). También `node_modules/` y `.pnpm-store/`.

## Aceptación

- No cambia ningún archivo fuera de `tmp_codex/`, `node_modules/` y `.pnpm-store/`.
- Cada P1 y P2 tiene una prueba reproducible.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
