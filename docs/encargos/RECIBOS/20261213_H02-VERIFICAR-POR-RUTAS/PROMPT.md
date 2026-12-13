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

# H02-VERIFICAR-POR-RUTAS · La verificación pasa solo lo que tocan los cambios: núcleo y web por separado

Complejidad: alta (toca la propia puerta de verificación del commit, el push y la integración)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Plan de ejecución en paralelo (`docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`, tanda 0, H-CARRILES) y
  decisión del propietario del 13/12/2026 de verificar según los archivos tocados.
- Hoy `huellaProducto` (`herramientas/lib/verificar.mjs:26-31`) excluye solo `docs/`: un cambio que solo toca `web/`
  cambia la huella y dispara la verificación del núcleo (tipos, lint, cobertura y Stryker), que no comprueba la web, y
  las puertas propias de la web (`web/package.json`: `typecheck`, `lint`, `test`, `build`) no se ejecutan nunca en
  local. La web está en `main` desde `daf9142` y la raíz la excluye de su lint (`eslint.config.mjs`).
- La verificación del núcleo ya reutiliza su resultado por huella (`verificarProductoPush`, `verificar.mjs:58-74`) y
  Stryker va en incremental con sello diario (T63, `herramientas/verificar.mjs:100-133`).
- La web solo acepta la base y el rol `web` (`web/lib/bd/conexion.ts:38`) y aísla cada prueba en un esquema propio.
  Sus tests pasaron 206/206 en 10 s el 13/12/2026; `build` tarda unos segundos.

## Lo que hay que hacer

1. **Dos huellas independientes:** la del núcleo excluye `docs/` y `web/`; la de la web incluye el subárbol `web/`,
   `herramientas/verificar.mjs`, `herramientas/lib/verificar.mjs` (un cambio de la propia puerta la invalida) y
   `db/migrations/` (la web lee la copia del BOE en la base `chat` con `WEB_BOE_DATABASE_URL`).
2. **Núcleo:** sin cambios de comportamiento salvo que un cambio solo en `web/` (o en `docs/`) ya no lo dispara.
3. **Web:** si su huella no está verificada, ejecutar en la copia `pnpm -C web install --frozen-lockfile`, `typecheck`,
   `lint`, `test` y `build` (las dos últimas por `herramientas/pesado.mjs`), y guardar su marca con el mismo mecanismo
   que el núcleo, en un archivo distinto. Los tests necesitan solo `WEB_DATABASE_URL` y `WEB_BOE_DATABASE_URL` (además de
   `WEB_ALMACEN_DIR`, que apunta a un directorio temporal propio): escribir en la copia un `web/.env.local` mínimo con
   **solo esas tres variables**, leyendo las dos URL del archivo que indique `N8N_WEB_ENV` (por defecto
   `web/.env.local` del repositorio principal), sin imprimir nada de él y sin copiar ninguna otra variable (secretos de
   OAuth y de tokens). Si falta, fallar con un mensaje claro. La copia temporal ya se borra al terminar; documenta que
   un proceso matado puede dejarla en `tmp_codex/salidas/` y bórrala también al arrancar si tiene más de un día.
4. **Fallar cerrado:** cualquier ruta que no sea `docs/` ni `web/` cuenta para el núcleo; un error al calcular una huella
   o al leer una marca obliga a verificar. `--forzar-producto` fuerza las dos. El sello diario de Stryker solo afecta al
   núcleo.
5. **osv también sobre `web/pnpm-lock.yaml`** (lo pidió el barrido A10-AUDITORIA-WEB).
6. **Playwright queda fuera** de esta tarjeta: sus puertos son fijos (3100 y 3199) y chocaría entre carriles; lo resuelve
   la tarjeta de carriles de `codex.mjs`.
7. Documentar en `docs/conocimiento/paginas/ganchos.md`, sin pasar de 60 líneas.

## Comprobación previa

- Rojo: con un repositorio efímero, un commit que solo cambia `web/` cambia hoy `huellaProducto`
  (`verificar-producto.test.mjs:40-42` cubre `docs/` y `package.json`, no `web/`).
- Alcance, órdenes y aceptación cotejados con el plan de ejecución, reglas 1, 7 y 9.

## Archivos que puedes tocar

`herramientas/lib/verificar.mjs`, `herramientas/verificar.mjs`, `herramientas/lib/verificar.test.mjs`,
`herramientas/lib/verificar-producto.test.mjs`, `herramientas/lib/frontera.test.mjs`,
`docs/conocimiento/paginas/ganchos.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: huella del núcleo igual ante cambios solo en `web/` o `docs/` y distinta ante cualquier otra ruta;
  huella de la web distinta ante cambios en `web/`, en la propia puerta o en `db/migrations/`, e igual ante el resto; la web se verifica cuando su marca falta, está rota o es de
  otra huella, y no cuando coincide; fallo de una puerta de la web = fallo de la verificación sin guardar marca;
  `--forzar-producto` fuerza ambas; falta del archivo de origen = fallo claro; el `web/.env.local` escrito en la copia tiene solo las tres variables;
  osv se ejecuta también sobre `web/pnpm-lock.yaml`.
- Las puertas reales de la web **no** se ejecutan en este encargo (tu worktree no tiene `web/.env.local` y no debes
  abrir el del repositorio): pruébalas con dobles de `pnpm` y de Git, como los tests de T63. La prueba real la hace el
  coordinador antes de integrar.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada a APIs. La medición con Stryker completo la hace el
  coordinador.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
