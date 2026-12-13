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

# G-PROXY · Cotejar y conciliar cada petición del proxy con la autorización de la puerta

Complejidad: muy alta (vigencia tras la observación, medición por cuerpo y conciliación)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Base cotejada en `main` (`b92a01e`). Segunda parte en serie, después de G-PROXY-AUTORIZACION (`368334c`) y G-PROXY-TRABAJADORB (`b3e049b`). No modifiques los módulos de la primera parte.
- G-CONCILIACION integrada en `2524cea`. `src/salida/conciliacion.ts:5-27,69-91` exporta los tipos `MarcaPeticion`, `AutorizacionPeriodo` y `Dictamen` y las funciones `conciliar` y `conciliarPeriodo`. G-PROXY-TRABAJADOR integrada en `82795f1`. `src/expediente/adaptadores/trabajador-aislado.ts:10,76,96` exporta `lanzadorPara`, `crearEjecutor` y `ejecutarAislado`. El proxy no importa ni modifica el ejecutor. G-SALIDA-RED espera a esta tarjeta.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:60-64,89,93-99`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:77-83,145-161,298,399`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -n 'G-PROXY|por petición|sin red' docs/superpowers/plans/2026-12-12-motor-expedientes.md` devolvió «independiente **por petición** (no por conexión)» en línea 98. `pjm search "proxy"` devolvió #0040 sobre G-SALIDA-MIGRAR y la revisión de la mesa, además de #0058 (las pruebas reales de aislamiento de Darwin quedan a cargo del coordinador en la revisión de fase).
- `src/salida/puerta.ts:19-41,44-71` mantiene la vigencia en el contexto de la petición, autoriza el cuerpo serializado, espera al proxy y después registra el coste. `src/salida/autorizaciones.ts:5-9,18-51` conserva el historial al consumir y devuelve `null` si no admite el consumo. Si la vigencia falla durante el consumo, retira la petición pendiente y conserva `consumida:false`, sin posibilidad de reintento. `src/salida/registro.ts:3-16` guarda huellas de dominio, distintas de la del cuerpo final. `docs/encargos/RECIBOS/20261213_G-SALIDA/REVISION.md` remite los destinos europeos a G-SALIDA-RED. Conserva `tests/salida/arquitectura.test.ts:40-54` y sus excepciones intactos.
- PENDIENTE DEL COORDINADOR: cotejar destinos HTTPS exactos autorizados, contrato del transporte de G-SALIDA-RED y soporte de aislamiento de despliegue. Lista real vacía hasta validación. PENDIENTE DEL PROPIETARIO: alta, gasto o habilitación de servicios externos. Solo ensayos locales sintéticos.
- Límite del ensayo acordado con coordinación. En esta tarea el registro de observación es un doble de test; el proxy y la puerta comparten proceso y `vigentePorId`, así que no hay independencia hasta el despliegue. Repite esta limitación en RESULTADO.

## Lo que hay que hacer

1. Empieza por `tests/salida/proxy.test.ts` y registra el rojo. En `src/salida/proxy.ts` importa `type MarcaPeticion` de `./conciliacion`, `type Destino` de `./registro` y `createHash` de `node:crypto`. No importes `contenido-aprobado`, el registro de autorizaciones ni clientes de proveedores. Define y exporta estos contratos.

```ts
interface RegistroObservaciones {
  observar(m: MarcaPeticion): Promise<void>
  instantanea(): Promise<readonly MarcaPeticion[]>
  resultado(id: string, r: 'confirmado' | 'incierto'): Promise<void>
}
function crearProxy(deps: {
  destinos: Readonly<Record<Destino,string>>
  consumir: (id: string) => Promise<MarcaPeticion | null>
  observaciones: RegistroObservaciones
  vigentePorId: (id: string) => boolean
  transportar: (url: string, cuerpo: Uint8Array) => Promise<{ estado: number }>
}): (id: string, destino: string, cuerpo: Uint8Array) => Promise<void>
```

2. Valida la configuración en `crearProxy` antes de aceptar peticiones. Para cada `Destino` (`'anthropic' | 'openai'`, `src/salida/registro.ts:3`) exige una propiedad propia con valor string. Con `new URL(u)` exige `protocol === 'https:'`, `username`, `password`, `search` y `hash` vacíos y `href === u`. Rechaza mapas incompletos y entradas desconocidas. Congela con `Object.freeze` una copia que solo contenga las dos rutas validadas. En cada petición comprueba el tipo permitido y `Object.hasOwn` antes de indexar. Rechaza `__proto__`, `constructor`, `toString`, otros valores, URL del trabajador y destinos heredados sin consumir ni transportar. Prohibidos los literales `api.openai.com` y `api.anthropic.com` en `proxy.ts`. Sin configuración de destinos reales.
3. Copia el cuerpo con `Uint8Array.from(cuerpo)` antes de la primera espera, incluido si es un Buffer. Sigue estrictamente este orden para una petición admitida.
   1. Espera `consumir(id)` una sola vez. Si devuelve null, rechaza.
   2. Sobre los bytes privados mide `bytes` con `byteLength` y calcula `sha256` con `createHash('sha256').update(bytesPrivados).digest('hex')`. Compara id, destino, longitud y huella contra la autorización. Para un destino admitido, consume antes de comparar. Si difieren id, destino, longitud o huella, la autorización queda consumida y sin observar. Rechaza antes de transportar. El id aparece en `faltantes` y el dictamen da `conforme:false`. No conviertas los bytes en texto ni copies la huella declarada.
   3. Espera `observaciones.observar(marca)` con la marca medida e inmutable `{id,destino,bytes,sha256}` (`src/salida/conciliacion.ts:5-11`). Un fallo impide el envío. Tras observar, la última línea síncrona anterior al transporte debe ser `if (vigentePorId(id) !== true) throw new Error('Autorización no vigente')`. Usa la misma función que el registro. Si falla, rechaza sin iniciar transporte ni llamar a `resultado`. Sin ningún `await` ni otro trabajo intermedio, invoca una sola vez `transportar(url,bytesPrivados)`.
   4. El puerto representa POST sin redirecciones. Solo confirma si `Number.isInteger(estado) && 200 <= estado && estado <= 299` (decisión de coordinación del 13/12/2026). Los demás, incluido cualquier 3xx, una excepción o pérdida del resultado son fallos. Registra `resultado(id,'confirmado')` en éxito o `resultado(id,'incierto')` si se intentó y falló. En el segundo caso rechaza. Si falla la anotación no afirmes éxito, no repitas el transporte ni anotes un segundo resultado. Sin texto del cliente ni errores libres.
4. RESULTADO debe afirmar «ningún transporte sin observación previa». Una observación previa puede quedar sin transporte. En el doble de prueba, `observar` prepara la marca. `instantanea` solo incluye peticiones cuyo transporte se inició, también si resultó incierto. Distingue la preparación del comienzo efectivo en el receptor de prueba y no uses el éxito como criterio de inclusión. Prueba que una autorización consumida y revocada durante `observar` queda sin observación de transporte, con `consumida:true`, id en `faltantes` y `conforme:false`. Escríbelo en RESULTADO. Una revocación antes del consumo conserva la autorización sin consumir. Para ese caso `faltantes` por sí solo no invalida (`src/salida/conciliacion.ts:55-65`).
5. Integra en la prueba la puerta real con el contrato de G-PROXY-AUTORIZACION. Importa de `../../src/salida/puerta` las funciones `crearPuerta`, `crearEnvioPorProxy` y `vigentePorId`, de `../../src/salida/autorizaciones` la clase `RegistroAutorizacionesEnMemoria` y de `../../src/salida/registro` la clase `RegistroEnMemoria`. Pasa `new RegistroAutorizacionesEnMemoria(vigentePorId)`, `consumir: id => autorizaciones.consumir(id)` y la misma referencia `vigentePorId` al proxy. Reutiliza el patrón de aprobación real de `tests/salida/puerta.test.ts:12-22,88-101`, con `Aprobaciones` de `src/expediente/dominio/aprobacion.ts:39-55`. Usa `const enviar = crearEnvioPorProxy({ serializar, autorizaciones, proxy, coste })` y `const puerta = crearPuerta(enviar, registro, a.vigente)`. Invoca `await puerta(c, 'openai')` con `c = a.emitir('id')`, `serializar` síncrono a `Uint8Array` y `coste` asíncrono a número finito no negativo. El consumo ocurre dentro del contexto de la puerta, jamás después de que se resuelva. Para el caso de id discrepante, altera el id devuelto por el adaptador de prueba después del consumo real y comprueba el faltante con el id original. Un id que nunca se autorizó da `null`, sin crear una entrada.
6. Importa `{ conciliar, conciliarPeriodo }` de `../../src/salida/conciliacion` como en `tests/salida/conciliacion.test.ts:3-5`. Con el periodo cerrado llama a `await conciliarPeriodo(() => autorizaciones.instantanea(), () => observaciones.instantanea())`. El primer parámetro es la fuente de autorizaciones, aunque la primera lectura sea la de observaciones (`src/salida/conciliacion.ts:80-87`). Compara con `conciliar(autorizadas, observadas)` sobre las mismas instantáneas y verifica `conforme` y las listas `faltantes`, `sobrantes`, `duplicadas` y `distintas`. No instales servicios ni programadores.

## Comprobación previa

- En `main` (`b92a01e`) ejecuté `rg -n 'crearProxy|RegistroObservaciones' src/salida tests/salida`, rc 1. Falta el proxy. `transportar()` en `tests/salida/puerta.test.ts:246` es un doble. Verifiqué con `TSX_DISABLE_CACHE=1 node --import tsx -e 'for(const n of ["puerta","autorizaciones","conciliacion","registro"])console.log(n,Object.keys(require("./src/salida/"+n+".ts")))'` los siete nombres exportados en ejecución que usan los pasos 5 y 6. Los tipos están en `src/salida/conciliacion.ts:5-11` y `src/salida/registro.ts:3`.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {conciliar}=require("./src/salida/conciliacion.ts");const marca={id:"00000000-0000-4000-8000-000000000001",destino:"openai",sha256:"a".repeat(64),bytes:1};const a=[{marca,consumida:true}]; console.log(consultar([]),consultar([marca])); function consultar(o){const r=conciliar(a,o);return [r.conforme,r.faltantes.length]}'`. Resultado `[ false, 1 ] [ true, 0 ]`. No basta con haber preparado la marca para contar una petición transportada. El objetivo de cero peticiones sin autorización procede de la spec, línea 298.

## Archivos que puedes tocar

`src/salida/proxy.ts`, `tests/salida/proxy.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba los rechazos del constructor y de destino, mutación posterior del mapa, orden de llamadas, byte modificado, UTF-8 y bytes no convertibles sin pérdida, buffer compartido, doble consumo, fallo de cada registro, revocación antes de consumir y durante `observar` y dos llamadas seguidas con ids distintos sobre la misma instancia del proxy y el mismo destino. Verifica que revocar durante `observar` impide el transporte. Para id, huella, destino válido distinto y longitud discrepantes comprueba por separado consumo único, cero llamadas a observar y transportar, id en `faltantes` y `conforme:false`. Integra cada lado con la puerta y conciliación reales. Incluye los límites 199, 200, 299 y 300, un 302, error de transporte y estados `undefined`, `NaN` y `'200'`. En estos tres últimos exige rechazo y una sola anotación de resultado incierto. Configura únicamente `https://destino-a.invalid/` y `https://destino-b.invalid/` con barra final para `anthropic` y `openai`, respectivamente. Usa un receptor local en `127.0.0.1` con puerto efímero, sin resolver dominios externos. El transporte inyectado de test ignora la URL sintética y se dirige al receptor local, usa POST sin seguir redirecciones y compara los bytes recibidos. Ante 302 con Location de prueba exige una sola petición, resultado incierto y ausencia de segunda petición. Cierra el receptor en finally.
- Serializa con `JSON.stringify` las instantáneas de autorizaciones y observaciones y las llamadas a `resultado`. Exige exclusivamente los campos del contrato y ausencia de texto, cuerpo, URL y cabeceras, con marcadores sintéticos reconocibles. Prueba que el resultado de un fallo de anotación nunca permite reenvío. Sin datos reales, credenciales ni red externa.
- `GIT_DIR=/nonexistent pnpm test tests/salida/proxy.test.ts tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts tests/salida/conciliacion.test.ts`, `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/salida/proxy.ts`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), conciliación por petición probada y arquitectura intacta sin tocar `excepciones-transitorias.ts`. Solo archivos permitidos. Ninguna llamada a APIs externas ni cambios en los controles. RESULTADO recoge la revocación tras consumo, los destinos reales aún vacíos y el límite de independencia del ensayo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
