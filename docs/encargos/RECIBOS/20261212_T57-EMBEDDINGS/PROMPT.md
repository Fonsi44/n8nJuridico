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
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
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

# T57-EMBEDDINGS · Embeddings de OpenAI del fichero de trozos por la API por lotes, con tope de gasto

Complejidad: alta (dinero real con fecha límite; vectores que usarán los brazos de recuperación)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Decisión del propietario: los 170 $ de crédito de la API de OpenAI (caducan el 17-12-2026) se usan como brazo de
  comparación de la recuperación («puedes usar los créditos de openai como quieras»). Clave en `.env.local` como
  `OPENAI_API_KEY` (nunca en el repositorio ni en los logs).
- Fichero de trozos aceptado (T56): 528.303 trozos, cada uno con `id`, `texto` (≤ 8.000 bytes) y `sha256`, con su
  manifiesto (`<fichero>.manifest.json`). Medido en una muestra con `tiktoken` (`cl100k_base`): 3,93 bytes por token.
- Documentación oficial de OpenAI (leída por el coordinador el 2026-12-12): `text-embedding-3-large`, 0,13 $/M tokens
  (la API por lotes descuenta un 50 % y termina en 24 h); entrada máxima 8.192 tokens; vector de 3.072 dimensiones;
  parámetros `dimensions` y `encoding_format` (`float` o `base64`); **un lote admite como mucho 50.000 entradas** y un
  fichero de entrada de 200 MB; endpoint `/v1/embeddings`. Límites de la cuenta: 5 M tokens por minuto, 500 M en cola.

- Medido por el coordinador en el fichero aceptado: 262.725.385 tokens (`cl100k_base`), máximo 5.925 por trozo; **93
  huellas repetidas** (textos idénticos); la huella es el sha256 del `texto` completo (con su prefijo).
- Cola de la API por lotes (guía oficial): los lotes comparten el límite de tokens en cola por modelo, que se cuenta
  **al enviarlos**; la forma exacta del rechazo no está observada: trata como «cola llena» un error cuyo código o
  mensaje lo indique y explícalo en RESULTADO.md.
- **Respuestas reales grabadas** en `tests/fixtures/openai-real/` (2026-12-12): `embedding-sincrono.json` (base64,
  12.288 bytes = 3.072 `float32`), `fichero-subido.json`, `lote-creado.json`, `lote-estado.json`; la entrada
  `lote-entrada.jsonl` y sus 3 trozos `trozos-3.jsonl`. `lote-final.json` (estado `completed`) y `lote-salida.jsonl` (3 líneas, `response.status_code` 200, `body` con `data`
  y `usage`). `lote-error-entrada.jsonl`, `lote-error-final.json` y `lote-error-output.jsonl`: una
  entrada vacía **también devuelve 200** (sin fichero de errores). La línea de error por entrada sigue **sin observar**: su test lleva la forma de la guía y se marca «sin
  verificar» en RESULTADO.md. **Los tests usan estas formas, no unas inventadas.**
- **Nunca abras `.env.local`** ni imprimas la clave; el CLI la lee de `OPENAI_API_KEY` del entorno.

## Lo que hay que hacer

1. `src/indice/embeber.ts` (lógica) y `src/indice/embeber-cli.ts` (entrada fina), `pnpm indice:embeber <trozos.jsonl>
   <dir-salida> [--modelo text-embedding-3-large] [--limite N]`:
   - parte el fichero en lotes de ≤ 50.000 entradas y ≤ 200 MB (una petición por trozo, `custom_id` = `sha256` del
     trozo), sube cada fichero (`purpose: batch`), crea el lote (`/v1/embeddings`, `completion_window: 24h`,
     `encoding_format: base64`, dimensiones completas), consulta su estado y descarga la salida;
   - **reanudable**: un archivo de estado en `<dir-salida>` guarda, por lote, el id del fichero, el id del lote y su
     estado; volver a ejecutar continúa sin duplicar lotes;
   - **una sola petición por huella**: los trozos con la misma huella se embeben una vez (`custom_id` debe ser único);
   - **lee la salida línea a línea** (un lote de 50.000 vectores en JSON ocupa unos 800 MB): nunca entera en memoria;
   - **la salida puede venir en otro orden** que la entrada (guía oficial: «the output line order may not match the input
     line order»): se asocia por `custom_id`, nunca por posición;
   - un lote que acabe `expired`, `failed` o `cancelled` se reenvía solo con las huellas que aún no tienen vector;
   - si la API rechaza un lote por el límite de la cola, **espera y reintenta** (no es un error); cualquier otro error
     para y queda en el estado;
   - guarda los vectores **por huella de trozo**: por lote, un binario `float32` fila a fila y un JSONL con las huellas
     en el mismo orden; los errores por entrada se listan aparte.
2. **Tope de gasto**: `OPENAI_TOPE_USD` (obligatorio). Antes de subir nada, estima los tokens del fichero de forma
   conservadora (bytes / 3) y el coste a la tarifa por lotes; si pasa del tope, se niega. Al terminar cada lote, suma el
   uso real que devuelve la API (`usage` de cada respuesta) a un registro en `<dir-salida>` y para de crear lotes nuevos
   si el gasto real más lo pendiente pasaría del tope.
3. `--limite N`: solo los N primeros trozos (para la prueba real del coordinador).

## Comprobación previa

Límites y parámetros leídos en la guía oficial de la API por lotes (línea «Per-batch limits»: 50.000 entradas de
embeddings por lote) y en la guía de embeddings (3.072 dimensiones, `dimensions`, `encoding_format`); límites de la cuenta
en la captura del propietario (5.000.000 TPM en `text-embedding-3-large`).

## Archivos que puedes tocar

`src/indice/embeber.ts`, `src/indice/embeber-cli.ts`, `tests/indice/embeber*.test.ts`, `tests/fixtures/openai-real/*`
(solo leer), `package.json` (solo el
script), `.env.example` (`OPENAI_TOPE_USD`, sin valores), `docs/conocimiento/paginas/recuperacion.md` (una línea),
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo, con un `fetch` falso que devuelva **las respuestas grabadas** (ficheros, lotes, salida con `usage` y
  `base64`):
  120.000 trozos se parten en 3 lotes; una segunda ejecución no crea lotes nuevos; un tope menor que la estimación se
  niega sin subir nada; un vector `base64` se guarda como `float32` en el orden de su huella; un error por entrada se
  lista aparte; dos trozos con la misma huella producen una sola petición; un rechazo por cola llena se reintenta.
- **Sin red ni clave real**. Órdenes, a 0 y pegadas: `pnpm typecheck`, `pnpm lint`, los tests del área y Stryker de
  `src/indice/embeber.ts` (≥ 85 %).

## Aceptación

- RESULTADO.md, con «## Skills usadas». La salida real irá a `~/.local/state/n8njuridico/embeddings/` (unos 6,5 GB),
  nunca al repositorio. Los créditos caducan el 17-12-2026: todos los lotes deben terminar antes. La aceptación final es una ejecución real del coordinador con `--limite 100` y
  después el fichero entero.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
