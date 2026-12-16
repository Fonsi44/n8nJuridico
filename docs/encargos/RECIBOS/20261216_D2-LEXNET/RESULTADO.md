# D2-LEXNET · Carril C sobre 25d81b36

## Skills usadas

- `superpowers:test-driven-development`. Primero la integración con las altas reales de Documentos y Correo. Rojo de carga al faltar la ruta. Después del adaptador y el POST, la primera ejecución pasó los diez casos. Reforcé los controles de cambios de filas, adjuntos múltiples, esquema y errores privados.
- `superpowers:systematic-debugging`. Contrasté la resolución de Zod desde ambos paquetes y el origen de los diagnósticos de TypeScript y Stryker. Comprobé también dependencias, cola y bloqueo del expediente.
- `superpowers:verification-before-completion`. Comprobaciones del carril C por separado, con revisión de salidas y códigos. Las skills de redactar e integrar encargos son de coordinación. El cierre de Codex es este recibo.

## Bloqueado

- El build de C identifica la ruta y falla en Turbopack al resolver `../../../src/plazos/calculo` y `../../../src/plazos/calendario` fuera de la raíz de web. No se generó `web/.next/server/app-paths-manifest.json`. El verde de Vitest acredita el comportamiento en Postgres, no el empaquetado.
- En C sin D2-LEXNET-CONFIG, Node resuelve Zod 4.6.7 desde `web/package.json`. Desde `src/plazos/calculo.ts`, `createRequire` da `MODULE_NOT_FOUND`. No hay instalación raíz. Los 13 diagnósticos de tipos se concentran en cálculo (4) y calendario (9), incluidos dos TS2307 y sus derivados.
- Las dos ejecuciones de Stryker seleccionaron una fuente cada una, 87 mutantes del adaptador y 20 de la ruta. Falló la inicialización del comprobador TypeScript por los mismos diagnósticos. No hay informe puntuable ni evidencia del 85 % o de la ruta en el JSON. No se desactivaron controles.
- El cotejo C+E, el manifiesto, la traza de archivos, los chunks de servidor y la exclusión de estáticos corresponden a coordinación. No he copiado configuraciones ni creado sondas.

## Cambiado

- `web/lib/agenda/lexnet.ts` valida la solicitud, verifica el alcance a ambos lados del cotejo y delega en el cálculo civil con fecha revisada y calendario del servidor.
- `web/app/api/expedientes/[id]/lexnet/route.ts` ofrece POST privado con cuenta de sesión, expediente de ruta, conflictos genéricos y lista anual vacía.
- `web/pruebas/agenda-lexnet.test.ts` cubre el adaptador y la ruta con Postgres, esquema aleatorio y almacén desechable. Simula la sesión y utiliza el repositorio real.
- `tmp_codex/RESULTADO.md` recoge pruebas, decisiones y límites de la entrega.

## Encontrado

- **Importación local.** Solo se leen originales ya incorporados. El tipo PDF se comprueba en la ficha antes del cotejo. El repositorio comprueba también los adjuntos al cotejar el EML. Con adjunto solicitado, se exige que figure en ese mensaje y sea PDF, y se coteja como documento. El aviso sin adjunto sigue sujeto a permiso, integridad y revisión del alcance. Cada bloqueo termina antes de pedir el siguiente.
- **Decisiones.** Un formato registrado distinto de PDF se trata como recurso ausente (404). Un cambio de alcance y una copia dañada reciben un 409 genérico sin ficha ni detalles del original. Una entrada inválida por llamada directa devuelve `entrada_invalida`. Por HTTP se rechaza con 400. La única fecha de inicio aportada es la comunicación efectiva revisada. No se infiere de la descarga ni se añaden tres días.
- **Propuesta sintética.** Para la comunicación efectiva del 31/07/2026 y un día civil no urgente con los tres boletines ficticios confirmados, `LEC-D0-20261213` propone el 01/09/2026 y presentación el 02/09/2026 a las 15:00 (LEC 135.5). Requiere confirmación. No se guarda.
- **Calendario real.** Pendiente #0036. La ruta devuelve 200 con `no_calculable` y `calendario_incompleto` en la prueba civil válida. Una revisión pendiente o un mero aviso da `regla_no_verificada` sin fechas. Se conservan las abstenciones de cálculo.
- **Recepción oficial.** Fuera de la prueba. No hay acceso a buzones ni servicios de LexNET, ACK, homologación, interpretación de ZIP/XML, certificados o datos reales. Quedan la revisión profesional de LEC 162.2, las excepciones, la sede y los trámites con el Ministerio.

## Órdenes ejecutadas

Se usó `TMPDIR=$PWD/tmp_codex`. Salidas de verificación en `tmp_codex/salidas/`, con el nombre indicado y extensión `.txt`. Ejecuciones limitadas a menos de cinco minutos. Para la cola compartida, redirección a archivo y análisis mediante context-mode.

| Orden o grupo de consultas | rc | Evidencia |
| --- | --- | --- |
| `git status --short`, `git rev-parse --short HEAD`, lecturas con `rg`, `sed`, `awk`, `head` y `tail` | 0 | Reglas, skills, mapa, conocimiento, plan 6, empresa, D0, decisiones, recibo D2-CALCULO, guías Next, contratos, rutas, repositorios, migraciones y pruebas |
| En el principal, `pjm brief`, `pjm search "LexNET"`, `pjm precheck web/lib/agenda/lexnet.ts` | 0 | Recepción oficial separada y revisión de resolución pendiente. Sin avisos de precheck |
| `ls -ld web/node_modules node_modules`, `pg_isready` | 1, 2 | Al inicio faltaban las dependencias. El socket por defecto no respondió. El entorno de las pruebas web gestiona su propia conexión |
| `cmp` de `web/package.json` y `web/pnpm-lock.yaml` con el principal | 0, 0 | Coinciden |
| `pnpm -C web install --offline --frozen-lockfile --ignore-scripts --store-dir=/Users/fonsi/Library/pnpm/store` | 1 | instalar. Faltaba un paquete en la caché sin red |
| `rsync -a --exclude='/.vite*' --exclude='/.cache' /Users/fonsi/Documents/n8nJuridico/web/node_modules/ web/node_modules/` | 0, 0 | deps, deps2. Dependencias locales de web. Se repitió porque la verificación automática de pnpm intentó reinstalar |
| `pnpm -C web exec vitest --version` y comprobación del binario | 0 del filtro inicial, 124 al limitar el reintento, finalmente 0 | vitest. El primer filtro no conservó el rc interno y el binario faltaba antes de repetir la copia. Con las dependencias locales ya cotejadas, pnpm sin instalación automática y en modo offline, Vitest 5.1.2 |
| `cmp web/pnpm-lock.yaml web/node_modules/.pnpm/lock.yaml`, comparación YAML | 1, 0 | La serialización difiere. El primer lector falló (1) por YAML multidocumento. Con `yaml.safe_load_all` coinciden los seis apartados, incluidos 703 paquetes y 703 snapshots |
| `node` con `createRequire` para resolver `zod` desde web y desde plazos | 0 | Resuelto solo desde web |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/agenda-lexnet.test.ts` | 1, 1, 1, 0, 124 | rojo (EPERM al crear el turno desde ctx), rojo2 y rojo3 (ruta aún ausente), focal (10/10), focal2 (agotó la espera en cola antes de arrancar Vitest) |
| `pnpm -C web typecheck` | 2, 2 | tipos y tipos2. Zod desde plazos |
| `pnpm -C web lint` | 0, 0 | lint y lint2. Sin advertencias |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/agenda/lexnet.ts'` | 1 | mutador. Falló el comprobador de tipos |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'app/api/expedientes/[[]id[]]/lexnet/route.ts'` | 1 | mutruta. Mismo bloqueo |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/agenda-lexnet.test.ts` tras reforzar las comprobaciones | 0 | focal3. 10/10 en 1,47 s |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | bateria. 900/900 en 68 archivos, 53,88 s. Sin errores pendientes de revisión |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 1 | build. Turbopack da dos errores de resolución en el adaptador importado por la ruta |
| `node herramientas/pesado.mjs estado`, `git diff --check`, `git status --short --untracked-files=all`, `git check-ignore tmp_codex/RESULTADO.md` | 0 | Solo las tres altas web solicitadas en el estado de Git. Recibo ignorado, sin commits |
| `ls` del manifiesto y del informe JSON de mutación | 1 | Ausentes tras los fallos de build y Stryker |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/agenda-lexnet.test.ts` con Git normal | 0 | focal_git. 10/10 en 2,22 s |

Siguiente paso: coordinación debe repetir la batería, tipos, lint, build y ambas mutaciones con C+E, comprobar la ruta en el informe y cotejar traza, cálculo en servidor y ausencia en cliente antes de integrar.
