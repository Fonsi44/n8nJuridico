# G-PROXY · Cotejo por petición

Ensayo local en `0ad5ca6`. Los módulos y las pruebas preexistentes de salida coinciden con `b92a01e`. No hice commit ni cambié de rama.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones aplicables al encargo.
- `superpowers:test-driven-development` para empezar por la prueba, comprobar el rojo del módulo ausente, repetirlo con los contratos sin lógica y verificar el verde.
- `superpowers:systematic-debugging` para aislar el fallo de instalación, la complejidad señalada por ESLint y la propagación de un error del control de vigencia.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la cobertura de la fuente y el informe de Stryker.
- `cierre-de-sesion` en la modalidad de Codex, con revisión de alcance y este recibo. `encargo-codex` e `integrar-encargo` están reservadas al coordinador.

## Bloqueado

No hay un bloqueo de implementación. La lista de destinos reales sigue vacía. Quedan para coordinación el cotejo de las URL HTTPS exactas, el adaptador POST sin redirecciones de G-SALIDA-RED y el aislamiento de despliegue. El alta, el gasto y la habilitación de servicios externos siguen reservados al propietario.

**Incidencia de red durante la preparación**. Faltaba `node_modules`. Tras cotejar el manifiesto y el lockfile, copié las dependencias del repo principal en `tmp_codex`. Al lanzar el primer test, pnpm descartó el almacén original por los enlaces físicos, descargó paquetes de `registry.npmjs.org` y rechazó el directorio enlazado antes de ejecutar Vitest. No puedo certificar ausencia total de red externa durante la preparación. Rehice la instalación local sin conexión con 643 paquetes reutilizados y 0 descargados. Mantuve pnpm y Corepack sin conexión desde entonces. No hubo llamadas a Anthropic ni a otros proveedores desde el proxy. Solo se usaron datos sintéticos y el receptor HTTP se limitó a `127.0.0.1`.

## Cambiado

- `tests/salida/proxy.test.ts` integra aprobación, puerta, consumo y conciliación reales, un registro de observaciones de prueba y un receptor POST local con puerto efímero.
- `src/salida/proxy.ts` valida y congela las rutas, copia los bytes antes de esperar y los coteja tras un único consumo, comprueba la vigencia justo antes del transporte y anota un único resultado.
- `tmp_codex/RESULTADO.md` documenta los ensayos, resultados, límites y órdenes.

## Encontrado

- Invariante comprobada en el ensayo, **ningún transporte sin observación previa**. `observar` prepara una marca inmutable. El doble solo incorpora la marca a `instantanea` al comenzar el transporte y la conserva si el resultado es incierto. Una marca preparada puede quedarse sin transporte.
- Revocación durante `observar` con `consumida:true`. Queda una marca preparada, cero transportes y cero resultados. La instantánea de transporte queda vacía, el id original figura en `faltantes` y el dictamen da `conforme:false`. Si la revocación precede al consumo, este devuelve `null`, queda `consumida:false` y el faltante por sí solo conserva `conforme:true`.
- El id alterado después del consumo real, el destino permitido distinto, la longitud discrepante y el cambio de un byte a igual longitud se probaron por separado. Cada discrepancia consume una vez, sin observación ni transporte. El id original falta y el periodo queda disconforme. Dos llamadas válidas al mismo destino producen dos ids distintos. Se compararon el dictamen y sus cuatro listas con las dos funciones de conciliación sobre el periodo cerrado.
- Los intentos fallidos y el 302 se concilian como peticiones iniciadas. El receptor local recibió un único POST con los bytes UTF-8 y binarios originales, incluido el caso con Location, sin segunda petición. Solo se confirma un estado entero entre 200 y 299. Si falla la anotación se rechaza el envío sin nueva anotación ni reenvío. El registro de la puerta mantiene las huellas de dominio y el coste separado del cuerpo.
- La comprobación de vigencia reutiliza la referencia inyectada en el registro. Si lanza una excepción, se deniega sin propagar su texto. El ensayo usa exclusivamente `https://destino-a.invalid/` y `https://destino-b.invalid/` como rutas válidas, sin resolverlas.
- **Límite de independencia**. El registro de observación es un doble de test. La puerta y el proxy comparten proceso y `vigentePorId`. No hay observación independiente hasta el despliegue. No se acredita el aislamiento real de Darwin (#0058), ni se habilita la migración de clientes (#0040). Arquitectura, excepciones, módulos previos y controles permanecen intactos.

### Resultado de las comprobaciones

Las cuatro órdenes de aceptación terminaron con rc 0 en la última tanda. La verificación usó el flujo de `entornoPostgres` con su base temporal `verif_*` del Postgres Docker local en `127.0.0.1:5433`. El propio flujo comprueba la URL y gestiona la creación y retirada de la base temporal. No se usó la base del proyecto. La verificación completa informó 4 omisiones. Los 35 casos del proxy se ejecutaron sin omisiones.

- Para `src/salida/proxy.ts`, el JSON de cobertura registra 44/44 sentencias, 38/38 ramas y 6/6 funciones. La comprobación de duplicados dio 0,13 % de líneas en el conjunto.
- Stryker midió **95,45 %** en la única fuente solicitada. El informe contiene 115 mutantes, con 84 muertos, 4 supervivientes, 27 descartados por compilación, 0 sin cobertura y 0 por tiempo. La fuente del informe coincide con el archivo entregado.
- Los supervivientes vacían los mensajes internos de las líneas 33 y 37, que se sustituyen por un error fijo al salir del proxy, o quitan el retorno `false` de los bloques de captura en las líneas 49 y 59. En estos dos últimos casos el valor implícito `undefined` tampoco acredita vigencia ni confirma el transporte.

## Órdenes ejecutadas

Las salidas largas están en `tmp_codex/salidas/<nombre>.txt`. Los comandos se ejecutaron con `TMPDIR="$PWD/tmp_codex"` y `TSX_DISABLE_CACHE=1`. Para pnpm se retiraron `DATABASE_URL` y `GITHUB_ACTIONS`, se usaron `N8N_LIVE=0`, `N8N_PESADO_DIR="$TMPDIR/pesado"` y el límite `timeout -k 5 270`. Tras el incidente de instalación añadí `COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. No se cambió la configuración del proyecto.

### Lecturas y preparación

| Orden o tanda | rc | Evidencia |
|---|---:|---|
| `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, `git log -5 --oneline` y `git diff --stat b92a01e HEAD -- src/salida tests/salida herramientas` | 0 | Worktree inicialmente limpio. La diferencia en herramientas era el catálogo de tarjetas. |
| `rg` en la memoria de trabajo, `cat` de AGENTS, mapa, trampas y skills, `sed` del plan y la spec, `rg` de D7, D33 y D35 | 0 | memoria, reglas, skillsrepo, super, tdd, debug, verificacion-skill, plan y spec |
| En el repo principal, `pjm brief`, `pjm search "proxy"`, `pjm precheck src/salida/proxy.ts` y `pjm precheck tests/salida/proxy.test.ts` | 0 cada una | pjm0 a pjm3. Sin advertencias de precheck. |
| `rg -n 'crearProxy\|RegistroObservaciones' src/salida tests/salida` | 1 | previa, sin coincidencias |
| `cat`, `sed`, `head` y `rg` para revisar tipos, módulos, pruebas, decisión de destinos, guía local Vitest de Next, scripts, cobertura y Postgres | 0 por tanda | puerta, conciliar, ejemplo, aprobacion, previa-test, next, config, controles, datos y gates |
| `command -v`, `node --version`, `pnpm --version`, `pnpm store path`, `ls`, `du`, `df`, `cmp` y `grep` de dependencias | 0 por tanda | Node 24.22.2, pnpm 12.8.1. Las consultas de rutas ausentes y algunos glob fallaron dentro de las tandas. |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` y `cmp package.json ../n8nJuridico/package.json` | 0 cada una | Manifiesto y lockfile idénticos |
| `rsync -a --exclude='/.cache/' --exclude='/.vite*/' ../n8nJuridico/node_modules/ tmp_codex/node_modules/` y `ln -s tmp_codex/node_modules node_modules` | 0 | modulos-locales |
| `GIT_DIR=/nonexistent pnpm test tests/salida/proxy.test.ts` | 1 | rojo, fallo de instalación previo a Vitest. No cuenta como rojo TDD. |
| `ps -eo pid,ppid,command` y lectura del log con `head`, `tail` y `ls` | ps denegado, tanda 0 | proceso. El sandbox denegó ps. El log confirmó la instalación automática. |
| `pnpm config get offline`, `pnpm config get verifyDepsBeforeRun`, `readlink node_modules`, `unlink node_modules`, `mv tmp_codex/node_modules node_modules` y `pnpm install --frozen-lockfile --offline --ignore-scripts` | 0 | deps-revisadas, deps-offline. Se retiró exclusivamente el enlace propio. |
| `node herramientas/pesado.mjs estado` en dos esperas | 0, 0 | cola, cola-mutacion. Se esperó al turno. |

### TDD y verificación

| Orden | rc | Salida resumida |
|---|---:|---|
| `GIT_DIR=/nonexistent pnpm test tests/salida/proxy.test.ts` | 1 | rojo-real, `Cannot find module '../../src/salida/proxy'` antes de crear la fuente |
| Misma orden con contratos sin implementar | 1 | rojo-conducta, 33 fallos de 34. El rechazo de destinos era demasiado genérico. |
| Misma orden con `-t 'rechaza destinos ajenos'` | 1 en Vitest | rojo-destino, esperaba Destino inválido y recibió Pendiente de implementar. La envoltura de lectura devolvió 0. Se corrigió y repitió la suite. |
| Misma orden completa antes y después de implementar | 1, 0 | rojo-final, 34 fallos. verde-1, 34 aciertos. |
| `pnpm typecheck` | 0 | Sin errores de tipos |
| `pnpm exec eslint --max-warnings 0 src/salida/proxy.ts tests/salida/proxy.test.ts` | 1, 0 | Complejidad 14 sobre 10. Tras separar el cotejo, sin avisos. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/proxy.test.ts` antes y después de proteger la consulta de vigencia | 1, 0 | rojo-vigencia, 1 fallo por exposición del texto sintético. verde-vigencia, 35 de 35. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/proxy.test.ts tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts tests/salida/conciliacion.test.ts` | 0, 0 | foco y foco-2, 99 de 99 en 4 archivos |
| `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts` | 0, 0 | arquitectura y arquitectura-2, 16 de 16 |
| `pnpm verificar --sin-mutantes` | 0, 0 | verificar y verificar-2. TypeScript, lint, cobertura y duplicados. 78 archivos, 1688 pruebas superadas y 4 omitidas. |
| `pnpm mutar --mutate src/salida/proxy.ts` | 1, 0 | mutacion y mutacion-2. Primera tanda 84,09 %, 74 muertos y 14 supervivientes. Se reforzaron las comprobaciones de mensajes fijos sin tocar el umbral. |
| `node -e` para leer `coverage/coverage-final.json` y `reports/mutation/mutation.json` | 0 | evidencia-cobertura, mutantes y verificacion-final |
| `node herramientas/saber.mjs lint` | 0 | 23 páginas. Avisos por los topes de CLAUDE y DECISIONES. |
| `git status --short --untracked-files=all`, `git diff --check`, `git diff --cached --stat` y `git diff --exit-code b92a01e -- src/salida tests/salida` | 0 | Sin cambios en archivos previos ni en el índice. Se comprobaron los nuevos por separado. |
| `rg` de clientes, dominios prohibidos y dependencias excluidas en `src/salida/proxy.ts` | 1 | alcance, sin coincidencias |
| `mv coverage reports node_modules tmp_codex/` | 0 | temporales-finales. No existían en el worktree inicial. Para repetir sin descargar, se puede devolver `tmp_codex/node_modules` a la raíz antes de ejecutar pnpm. |
| Lecturas acotadas con `head`, `grep` y `tail` y ediciones con `apply_patch` | 0 en las lecturas, parches aplicados | Las correcciones tras la primera mutación se limitaron a los tests. |

Siguiente paso: el coordinador audita el recibo y los dos archivos nuevos antes de integrar y de validar los destinos y el transporte de G-SALIDA-RED.
