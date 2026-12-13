# Revisión de H02-VERIFICAR-POR-RUTAS

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-verificar-por-rutas`)

Auditado y probado por Claude el 2026-12-13.

- Solo cambian los cinco archivos permitidos. Diff leído (D7): dos huellas (`huellaProducto` sin `docs/` ni `web/`;
  `huellaWeb` con `web/`, `db/migrations/` y la propia puerta), marcas separadas con prefijo `web-`, puertas de la web
  (install, typecheck, lint y, por la cola pesada, test y build), `.env.local` mínimo con solo `WEB_DATABASE_URL`,
  `WEB_BOE_DATABASE_URL` y un `WEB_ALMACEN_DIR` temporal leído de `N8N_WEB_ENV`; el entorno heredado pierde `WEB_*` y
  `AUTH_*`; la limpieza solo borra `tmp_codex/salidas/verificar-XXXXXX` de más de un día; osv también sobre
  `web/pnpm-lock.yaml` cuando cambia; el modo `ci` no cambia (la CI tiene su trabajo «web»).
- `node --test herramientas/lib/*.test.mjs` 217/217 en el worktree.
- **Prueba real del coordinador** (worktree de ensayo con H02 aplicado, marcas e incremental en el scratchpad):

| Caso | Resultado | Tiempo |
|---|---|---|
| Base | núcleo y web verificados | 183 s |
| Mismo commit otra vez | ninguno (solo comprobaciones del repositorio) | 14 s |
| Cambio solo en `web/` | solo las puertas de la web | 37 s |
| Cambio solo en el núcleo | solo el núcleo (Stryker incremental) | 139 s |
| Test de la web roto | falla en `web test`, sin marca; repetido, vuelve a fallar | 32 s y 30 s |

- Ningún log contiene `AUTH_` ni `WEB_TOKEN_KEY`.
- P3: Playwright sigue fuera (puertos fijos); lo resuelve H04-CARRILES.

- Pruebas versionadas (tablas, logs resumidos y líneas de `pmset`): `docs/evidencia/2026-12-13-tanda-0.md`.

Aprendido: [[ganchos]]

## Commit

H02-VERIFICAR-POR-RUTAS: la verificación pasa solo lo que tocan los cambios, núcleo y web por separado

Por qué: decisión del propietario (13/12/2026) de verificar según los archivos tocados; un cambio solo en web/
disparaba la verificación del núcleo y las puertas de la web no corrían en local.
Qué: huellas y marcas separadas de núcleo y web; puertas de la web en la copia con un .env.local mínimo sin secretos;
fallo cerrado; osv también sobre el lockfile de la web; limpieza de copias viejas de verificar.
Prueba: node --test herramientas/lib/*.test.mjs 217/217; prueba real con cinco casos (solo web 37 s, solo núcleo
139 s, repetido 14 s, web rota falla sin marca).
