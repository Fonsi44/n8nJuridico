# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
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

# H09-TARJETAS · Una sola tabla de tarjetas y un validador

Complejidad: media (herramienta nueva sin dependencias, con tests; lee el mapa de carriles y los planes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Las auditorías D33 A09, A10 y A11 cayeron por lo mismo: el orden, el dueño y el estado de cada tarjeta están en prosa
  en seis documentos (plan de empresa §28, `.projectmem/plan.md`, `docs/PLANES.md`, el plan de ejecución, las
  «Dependencias» de cada plan y las REVISION), y cada corrección deja contradicciones nuevas
  (`docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md`, A11-1, A11-2, A11-3, A11-7).
- Decisión del coordinador: los datos de orden, dueño y estado viven **solo** en `herramientas/tarjetas.json`
  (compartido: lo escribe el coordinador). Los planes definen qué hace cada tarjeta; los demás documentos enlazan y no
  repiten. Un validador lo comprueba, y una tabla generada se inserta en `docs/PLANES.md`.
- Patrón que seguir: `herramientas/carriles.json` + `herramientas/lib/codex.mjs` (`destinos`, `comprobarCarriles`) y el
  índice generado de `herramientas/saber.mjs` (bloque entre marcadores que el lint exige al día).

## Formato de `herramientas/tarjetas.json` (lo rellena el coordinador; tú escribes ejemplos en los tests)

```json
{
  "version": 1,
  "planes": {
    "3": "docs/superpowers/plans/2026-12-12-motor-expedientes.md",
    "8": "docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md",
    "herramientas": null
  },
  "tandas": ["0", "1", "2", "3", "4", "R"],
  "tarjetas": [
    { "id": "H04-CARRILES", "plan": "8", "carril": "0", "tanda": "0", "depende": [], "estado": "hecha" }
  ]
}
```

- Un solo orden por tarjeta: su `tanda`, en el orden del array `tandas`. No hay campo de etapa: el plan de empresa §28
  citará tandas. Una tarea que ocupa dos tandas se parte en dos tarjetas.
- `id`: `^[A-Z][0-9]?-[A-Z0-9-]+$` o `^[A-Z][0-9]{2}[A-Z]?(-[A-Z0-9-]+)?$` (admite `T57B`), único.
- `plan`: una clave de `planes`. Si su valor es una ruta, la tarjeta se coteja con ese archivo; si es `null` (tarjetas
  de herramientas o del plan del proyecto), queda exenta del cotejo. El mapa vive en el JSON, no en el código.
- `carril`: una clave de `carriles.json` o `"coordinador"` o `"propietario"`. `tanda`: un valor de `tandas`.
  `estado`: `pendiente`, `en-curso`, `hecha` o `retirada`. `depende`: ids de la tabla. Ningún campo admite `null`.

## Lo que hay que hacer

1. `herramientas/lib/tarjetas.mjs`, lógica pura con estas funciones exportadas:
   - `validarTarjetas(datos, { carriles })` → lista de problemas (cadenas). Comprueba el formato; ids únicos; carril
     válido; plan y tanda existen; cada dependencia existe; sin ciclos; la dependencia no está en una tanda posterior
     a la tarjeta; una tarjeta `hecha` no depende de una que no lo esté; una `retirada` no es dependencia de una viva.
   - `cotejarPlanes(datos, textos)` → problemas. `textos` es un mapa ruta → contenido de los planes de `planes`. Una
     tarjeta se define en una viñeta que empieza por `- **<ID>**`, también sangrada (`^\s*- \*\*`); en esa línea, los `**<ID>**` que siguen separados por
     comas antes de los dos puntos también se definen (`- **F5-EURLEX**, **F5-DOCTRINA**, **F5-CONVENIOS**: …`). Cada id
     definido en un plan debe estar en la tabla con ese `plan`, y cada id de la tabla con plan de ruta, definido en él.
   - `tablaMarkdown(datos)` → la tabla, ordenada por tanda (orden de `tandas`) e id, con columnas id | plan | carril | tanda |
     depende | estado.
2. `herramientas/tarjetas.mjs`, CLI sin dependencias, con `--help` (como las demás) y tres órdenes:
   `comprobar` (valida, coteja los planes y comprueba que el bloque de `docs/PLANES.md` entre
   `<!-- tarjetas:inicio -->` y `<!-- tarjetas:fin -->`, que ya existe vacío, coincide con `tablaMarkdown`; sale con 1
   si hay problemas o si falta `herramientas/tarjetas.json`, que **no** creas),
   `tabla` (reescribe ese bloque) y `siguientes` (las tarjetas `pendiente` cuyas dependencias están todas `hecha`).
3. Una línea en `docs/conocimiento/paginas/encargos-codex.md` (máximo 60 líneas) que remita a `tarjetas.mjs`.

## Comprobación previa

- No hay rojo previo que observar: la herramienta es nueva. Los tests se escriben antes y fallan por falta del módulo.

## Archivos que puedes tocar

`herramientas/tarjetas.mjs`, `herramientas/lib/tarjetas.mjs`, `herramientas/lib/tarjetas.test.mjs`,
`docs/conocimiento/paginas/encargos-codex.md`, `tmp_codex/RESULTADO.md`.

## Tests

- En `herramientas/lib/tarjetas.test.mjs`, con datos de prueba en el propio test (no leas `herramientas/tarjetas.json`,
  que aún no existe): id repetido; carril desconocido; dependencia inexistente; ciclo de dos; dependencia en una tanda
  posterior; plan o tanda desconocidos; plan `null` exento del cotejo; viñeta con tres ids; `hecha` que depende de `pendiente`; plan que define un id ausente de
  la tabla; id de la tabla sin definir en su plan; tabla ordenada; `siguientes` con una cadena de tres.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `node herramientas/tarjetas.mjs --help` sale a 0. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
