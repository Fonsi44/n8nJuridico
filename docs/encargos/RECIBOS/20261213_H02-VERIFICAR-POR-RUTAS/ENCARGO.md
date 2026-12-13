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
- La web solo acepta la base y el rol `web` (`web/lib/bd/conexion.ts:38`) y aísla cada **archivo** de pruebas en un esquema propio (los casos de un archivo lo comparten).
  *Corrección (auditoría D33 A10, 13/12/2026):* decía «cada prueba», y estaba mal. Sus tests pasaron 206/206 en 10 s el 13/12/2026; `build` tarda unos segundos.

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
