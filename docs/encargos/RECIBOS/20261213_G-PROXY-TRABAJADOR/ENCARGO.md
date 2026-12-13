# G-PROXY-TRABAJADOR · Ejecutar el trabajador local de macOS sin acceso a la red

Complejidad: alta (aislamiento de proceso con prueba real en Darwin y rechazo en otros sistemas)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:29,60-63,91-94`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:74,155-161,243`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'trabajadores sin red|sandbox-exec' docs/` confirma la separación de G-PROXY. `pjm search "trabajador aislado"` no dio coincidencias.
- `src/expediente/adaptadores/llavero.ts:4-11` ilustra invocación por ruta absoluta y error cerrado. No lo modifiques ni accedas al Llavero. El proxy, la puerta y la conciliación se quedan en G-PROXY (`docs/encargos/RECIBOS/20261213_G-PROXY/ENCARGO.md:16`). Este encargo suministra el adaptador para E1-TALLER, sin crear el taller.
- PENDIENTE DEL COORDINADOR: contrastar el aislamiento del despliegue Linux y su integración posterior con los trabajadores. El alcance es solo aislamiento de red en macOS, con datos ficticios.

## Lo que hay que hacer

1. Empieza por la prueba del adaptador ausente. En `src/expediente/adaptadores/trabajador-aislado.ts` define `export function lanzadorPara(p: NodeJS.Platform): ((ejecutable: string, args: readonly string[]) => readonly string[]) | null`, `export function crearEjecutor(p: NodeJS.Platform, lanzar = spawn)` y `export const ejecutarAislado = crearEjecutor(process.platform)`. La función devuelta tiene firma `(ejecutable:string,args:readonly string[],entrada:Uint8Array,limites:Readonly<{timeoutMs:number,maxBytes:number}>)=>Promise<Uint8Array>`. `lanzadorPara` devuelve null fuera de Darwin y en Darwin produce el vector de argumentos del paso 2. El ejecutable de confianza procede de configuración interna, con ruta absoluta. Exige `path.isAbsolute(ejecutable)` y rechaza ruta relativa sin crear el hijo. No aceptes órdenes de usuario. Usa `node:child_process`, sin shell, sin heredar el entorno ni descriptores del padre salvo las tuberías. Los datos se pasan exclusivamente por entrada estándar.
2. En Darwin lanza exclusivamente `/usr/bin/sandbox-exec` con vector `['-p','(version 1)(allow default)(deny network*)',ejecutable,...args]`, perfil fijo del ensayo y `{shell:false,env:{},stdio:['pipe','pipe','pipe']}`. Copia argumentos y entrada antes de esperar. Tanto `timeoutMs` como `maxBytes` son obligatorios, enteros positivos seguros provistos por el llamador y sin valores por defecto. Rechaza límites inválidos antes de crear el hijo. Cuenta los bytes de stdout acumulados por fragmentos, incluidas las secuencias binarias. No aceptes el fragmento que haga superar `maxBytes`. Al superar ese tamaño o alcanzar el tiempo sin cierre normal, rechaza con `Error('Trabajador no disponible')`, mata el hijo aún vivo en `finally` y limpia temporizador y tuberías, sin entregar salida parcial. Cierra la entrada tras escribir. Recoge stdout como bytes, drena y descarta stderr. No dejes procesos ni tuberías pendientes ante fallo.
3. Devuelve los bytes solo tras cierre normal con código cero. En otro sistema, perfil o ejecutable no disponible, error al crear o alimentar el proceso, señal o salida fallida, rechaza con `Error('Trabajador no disponible')` sin datos del proceso, sin devolver salida parcial y sin reintentar fuera del aislamiento. Para probar plataformas sin depender del host, separa la selección del lanzador por `NodeJS.Platform` de la función pública, que siempre usa `process.platform`. Sin cambios de política del sistema.

## Comprobación previa

- En `d43498e` ejecuté `rg -n 'trabajador-aislado|ejecutarAislado' src/expediente tests/expediente` con rc 1. La prueba inicial importará ese módulo ausente.
- En `c7374f9` ejecuté `rg -ni 'proxy|concilia|autorizacion|sandbox-exec' src/salida src/expediente tests/salida`, rc 1. `uname -s` dio Darwin y `command -v sandbox-exec` devolvió `/usr/bin/sandbox-exec`. En `4421916` ejecuté `/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' /usr/bin/true; echo $?` y obtuve 0. Con `node --input-type=module` abrí `net.createServer(c=>c.end()).listen(0,"127.0.0.1")` y ejecuté dos hijos Node mediante `spawn` con `net.connect(puerto,"127.0.0.1")` contra ese mismo receptor, primero directo y luego bajo el perfil anterior. Salida observada `conectado`, `control 0`, `EPERM`, `aislado 1`. Cerré el receptor. Si el entorno del ejecutor impide repetirlo, deja constancia para que el coordinador lo repita fuera. La CI es Ubuntu (`.github/workflows/verificar.yml:14`).

## Archivos que puedes tocar

`src/expediente/adaptadores/trabajador-aislado.ts`, `tests/expediente/adaptadores/trabajador-aislado.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- En cualquier plataforma verifica selección de Darwin y rechazo para las demás sin crear hijo, ruta relativa rechazada antes de lanzar, vector y opciones exactos, ausencia de cada límite, cero, fracciones, exceso de un byte entre dos fragmentos, salida en el límite exacto, timeout con reloj controlado, terminación del hijo en finally y limpieza sin doble resolución, fallos de arranque, tubería, señal y salida fallida, ausencia de datos en el error y copia íntegra de bytes. Usa un doble de proceso local solo en estas pruebas de contrato.
- Con `test.skipIf(process.platform !== 'darwin')` comprueba en macOS un hijo Node real con `process.execPath`, transformación de bytes sintéticos sin red y ausencia de una variable centinela del padre. Repite el ensayo real anterior contra un único receptor propio y efímero en `127.0.0.1`. Primero prueba que el control sin aislar alcanza el receptor. En esta prueba el hijo aislado imprime por stdout la denegación literal `EPERM` y sale con código 0, pues `ejecutarAislado` solo entrega bytes con código 0. Exige esos bytes y ninguna conexión aceptada. Otro error o un fallo de arranque no acredita aislamiento. Cierra el receptor en finally. Nada de red exterior.
- `GIT_DIR=/nonexistent pnpm test -- tests/expediente/adaptadores/trabajador-aislado.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/expediente/adaptadores/trabajador-aislado.ts`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), ensayo real con control positivo y denegación observada en Darwin. Si falta ese ensayo, anótalo en Bloqueado con plataforma y órdenes exactas. RESULTADO dice que en la CI (Ubuntu) la mutación se mide con las pruebas de contrato y de rechazo porque la prueba real de Darwin se omite allí. Sin red exterior, secretos, cambios de controles, proxy ni archivos fuera de la lista.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
