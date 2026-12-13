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

# G-PROXY-AUTORIZACION · Autorizar una vez los bytes finales de cada petición de la puerta

Complejidad: muy alta (identidad de aprobación, concurrencia, consumo atómico y vigencia)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Base de redacción `main` (`f2dd128`). Primera parte de G-PROXY por orden del coordinador. La segunda implementa `proxy.ts` y prueba el conjunto. Este encargo usa el puerto inyectado sin transporte real. `vigentePorId` solo funciona con la puerta y el proxy en el mismo proceso y la misma cadena asíncrona (`AsyncLocalStorage`).
- G-CONCILIACION integrada en `2524cea`. `src/salida/conciliacion.ts:5-27,69-91` exporta los tipos `MarcaPeticion`, `AutorizacionPeriodo` y `Dictamen` y las funciones `conciliar` y `conciliarPeriodo`. G-PROXY-TRABAJADOR integrada en `82795f1`. `src/expediente/adaptadores/trabajador-aislado.ts:10,76,96` exporta `lanzadorPara`, `crearEjecutor` y `ejecutarAislado`. El proxy no importa ni modifica el ejecutor. `src/salida/puerta.ts` también lo toca G-SALIDA-RED. No se lanzan en paralelo. El coordinador ordena los dos encargos y coteja la firma tras la primera integración.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:60-64,89,93-96`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:77-83,145-161,298,399`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -n 'G-PROXY|por petición|sin red' docs/superpowers/plans/2026-12-12-motor-expedientes.md` devolvió «independiente **por petición** (no por conexión)» en línea 95. `pjm search "proxy"` devolvió #0040 sobre G-SALIDA-MIGRAR y la revisión de la mesa.
- `src/salida/puerta.ts:7-17` valida la emisión y vigencia, llama al puerto y registra después el coste. `src/salida/registro.ts:3-21` guarda huellas de dominio, distintas de la del cuerpo final. `docs/encargos/RECIBOS/20261213_G-SALIDA/REVISION.md` remite los destinos europeos a G-SALIDA-RED. Conserva `tests/salida/arquitectura.test.ts:40-54` y sus excepciones intactos.
- PENDIENTE DEL COORDINADOR: cotejar destinos HTTPS exactos autorizados, contrato del transporte de G-SALIDA-RED y soporte de aislamiento de despliegue. Lista real vacía hasta validación. PENDIENTE DEL PROPIETARIO: alta, gasto o habilitación de servicios externos. Solo ensayos locales sintéticos.

## Lo que hay que hacer

1. Empieza por `tests/salida/autorizaciones.test.ts` y `tests/salida/puerta.test.ts`, registra los rojos y trabaja por ciclos. En `src/salida/autorizaciones.ts` importa únicamente como tipos `MarcaPeticion` y `AutorizacionPeriodo` de `./conciliacion`. Exporta la interfaz `RegistroAutorizaciones` y su clase `RegistroAutorizacionesEnMemoria`. En `src/salida/puerta.ts` importa esa interfaz como tipo y exporta la función `crearEnvioPorProxy` con estas firmas.

```ts
interface RegistroAutorizaciones {
  autorizar(marca: MarcaPeticion): Promise<void>
  consumir(id: string): Promise<MarcaPeticion | null>
  instantanea(): Promise<readonly AutorizacionPeriodo[]>
}
function crearEnvioPorProxy(deps: {
  serializar: (d: Destino, t: string) => Uint8Array
  autorizaciones: RegistroAutorizaciones
  proxy: (id: string, d: string, c: Uint8Array) => Promise<void>
  coste: (d: Destino, c: Uint8Array) => Promise<number>
}): Enviar
```

2. Implementa `RegistroAutorizacionesEnMemoria` con `vigentePorId(id: string): boolean` inyectada desde la puerta. `autorizar` exige UUID nuevo y vigencia estricta, guarda una copia inmutable de `MarcaPeticion`, nunca `ContenidoAprobado`. `consumir` devuelve null si no existe o ya se consumió. Si `vigentePorId(id) !== true` o si esa función lanza una excepción dentro de `consumir`, devuelve null sin marcar la autorización como consumida ni tocar el historial. Si es true, comprueba, marca consumida y devuelve la marca en una sola sección síncrona, sin esperas intermedias. No recicles ids ni reactives una autorización revocada. `instantanea()` devuelve una copia inmutable con `{marca, consumida:boolean}` por autorización del periodo, incluidas las ya consumidas. Prueba doble consumo, historial y revocación. Expón el constructor `constructor(vigentePorId:(id:string)=>boolean)`. Valida en `autorizaciones.ts` con un esquema zod propio y estricto `z.strictObject({id:z.uuid().lowercase(),destino:z.enum(['anthropic','openai']),sha256:z.hash('sha256').lowercase(),bytes:z.int().nonnegative()})`. El de `src/salida/conciliacion.ts:20-25` es privado y no se modifica. Una marca rechazada no se inserta. El registro no importa `puerta.ts` ni depende del código del futuro proxy.
3. En `puerta.ts:1-17` conserva `crearPuerta`, el tipo local `Enviar = (destino:Destino,texto:string)=>Promise<number>` y los imports con nombre `esEmitido` y `type ContenidoAprobado` de `./contenido-aprobado` (`src/salida/contenido-aprobado.ts:4-21`) y `type Destino` y `type Registro` de `./registro`. No importes el constructor, ni por espacio de nombres ni dinámicamente. Para preservar el objeto aprobado sin añadir argumentos a `Enviar`, en `crearPuerta` envuelve la llamada a `enviar` en `AsyncLocalStorage<{contenido:ContenidoAprobado,id?:string,vigenteContenido:()=>boolean}>.run({contenido,vigenteContenido:()=>vigente(contenido)===true}, …)` tras validar (`node:async_hooks`). `crearEnvioPorProxy` exige ese contexto, identidad auténtica y texto coincidente. Fuera de la puerta rechaza sin transporte. Sin variable global mutable compartida entre envíos. Serializa una sola vez, copia los bytes, genera UUID y calcula la marca de la puerta. Vincula el UUID al contexto privado de esa llamada antes de invocar `autorizar(marca)`, que ya exige `vigentePorId(id) === true`. `crearPuerta` usa exactamente el mismo `vigente` de la entrada para el cierre `vigenteContenido`, sin otra función de vigencia. Exporta desde puerta `vigentePorId(id: string): boolean`, que comprueba el UUID de esa petición, `esEmitido` y `vigenteContenido() === true` leyendo únicamente ese contexto. Fuera del contexto activo o tras finalizar devuelve false. Limpia el id en finally. Inyecta la misma función en registro y proxy sin almacenar el objeto en ninguno de ellos. Espera `autorizar(marca)` antes del proxy y devuelve el coste tras el éxito. Conserva `crearPuerta` y sus tests, sin clientes ni excepciones nuevos. Prueba dos autorizaciones simultáneas con el mismo texto y distinta identidad.
4. La marca se construye con `randomUUID()` y `createHash('sha256').update(bytes).digest('hex')` de `node:crypto` sobre una copia privada `Uint8Array.from(serializar(destino,texto))`, con su `byteLength`. No uses `sha256(texto:string)` de `src/expediente/dominio/huellas.ts:11` sobre los bytes. Conserva el coste finito no negativo y el registro de la puerta tras éxito. Si la autorización, el puerto o el cálculo del coste fallan, propaga un error sin datos de cliente, no declares éxito y comprueba la limpieza del contexto. Sin red, clientes externos, reintentos automáticos ni destinos configurados.
5. Conecta en las pruebas el registro real a la única función `vigentePorId` de la puerta. En el puerto de ensayo consume por id y comprueba la marca sin introducir `proxy.ts` en este encargo. Una autorización consumida cuyo transporte no se inicia por revocación queda consumida sin observación. `conciliar(instantanea,[])` la incluye en `faltantes` con `conforme:false` (`src/salida/conciliacion.ts:55-65`). Pruébalo y explícalo en RESULTADO. El caso entre observación y transporte lo completa la segunda tarjeta.

## Comprobación previa

- En `main` (`f2dd128`) ejecuté `rg -n 'crearEnvioPorProxy|RegistroAutorizaciones|vigentePorId|AsyncLocalStorage' src/salida tests/salida`, rc 1. `src/salida/puerta.ts:7-17` valida al entrar y delega texto al puerto. No hay autorización por cuerpo final. `pjm search "G-PROXY-AUTORIZACION"` sin coincidencias.

## Archivos que puedes tocar

`src/salida/autorizaciones.ts`, `tests/salida/autorizaciones.test.ts`, `src/salida/puerta.ts`, `tests/salida/puerta.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `autorizaciones.test.ts` cubre forma exacta, campos adicionales, UUID repetido, rechazo de vigencia no estricta, dos consumos simultáneos con una sola entrega, vigencia falsa y excepción de `vigentePorId` al consumir (en ambos casos null, `consumida:false` e historial intacto), instantáneas inmutables antes y después y serialización sin contenido, URL ni cabeceras.
- `puerta.test.ts` usa la aprobación real de `tests/salida/puerta.test.ts:8-19` y `src/expediente/dominio/aprobacion.ts:39-55`. Cubre identidad falsificada o sustituida, texto y destino, aislamiento de llamadas concurrentes con idéntico texto y distintas aprobaciones, llamada fuera del contexto, id de otra petición, revocación y salida del contexto incluso en error. Verifica con un único espía `vigente` que se consulta a la entrada y otra vez por `vigenteContenido` con el mismo objeto. Dentro de `autorizar` confirma que el UUID ya resuelve a true. Cambia la respuesta del espía antes del consumo y comprueba la denegación. Prueba orden, bytes no UTF-8, modificación posterior del buffer original, una sola serialización, fallo de cada dependencia, dos intentos con UUID distintos y conciliación sin envío. Conserva las regresiones de la puerta.
- `GIT_DIR=/nonexistent pnpm test -- tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts tests/salida/conciliacion.test.ts`, `GIT_DIR=/nonexistent pnpm test -- tests/salida/arquitectura.test.ts`, `pnpm verificar --sin-mutantes`, `pnpm mutar --mutate src/salida/autorizaciones.ts` y `pnpm mutar --mutate src/salida/puerta.ts`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), sin tocar `excepciones-transitorias.ts` ni controles. Solo archivos permitidos. Ninguna llamada externa. RESULTADO recoge los símbolos exportados para el segundo encargo, el caso de revocación tras consumo y que `vigentePorId` requiere que puerta y proxy estén en el mismo proceso y la misma cadena asíncrona de `AsyncLocalStorage`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
