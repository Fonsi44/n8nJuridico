# G-PROXY · Aislar trabajadores y conciliar cada petición con una autorización independiente

Complejidad: muy alta (aislamiento de proceso, observación independiente y conciliación por cuerpo)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- `src/salida/puerta.ts` también lo toca G-SALIDA-RED. No se lanzan en paralelo. El coordinador ordena los dos encargos y coteja la firma tras la primera integración.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:60-64,81-83`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:77-83,145-161,298,399`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'G-PROXY|por petición|sin red' docs/superpowers` confirma que cuenta cada petición. `pjm search "proxy"` sin coincidencias.
- `src/salida/puerta.ts:7-15` valida la emisión y vigencia, llama al puerto y registra después el coste. `src/salida/registro.ts:3-16` guarda huellas de dominio, distintas de la del cuerpo final. `docs/encargos/RECIBOS/20261213_G-SALIDA/REVISION.md` remite los destinos europeos a G-SALIDA-RED. Conserva `tests/salida/arquitectura.test.ts:40-54` y sus excepciones intactos.
- PENDIENTE DEL COORDINADOR: cotejar destinos HTTPS exactos autorizados, contrato del transporte de G-SALIDA-RED y soporte de aislamiento de despliegue. Lista real vacía hasta validación. PENDIENTE DEL PROPIETARIO: alta, gasto o habilitación de servicios externos. Solo ensayos locales sintéticos.

## Lo que hay que hacer

1. Empieza por los tests. En `src/expediente/adaptadores/trabajador-aislado.ts` exporta `ejecutarAislado(ejecutable:string,args:readonly string[],entrada:Uint8Array):Promise<Uint8Array>` para ejecutables de configuración interna, sin shell, entorno mínimo sin credenciales y solo tuberías de entrada, salida y error. Implementa el aislamiento de macOS previsto en la spec con `/usr/bin/sandbox-exec` y política fija sin red para el árbol de procesos. Si no está soportado, no arranca, falla el perfil o el hijo falla, devuelve un error genérico y nunca ejecutes sin aislamiento. No cambies políticas de la máquina. En otros sistemas exige rechazo explícito hasta tener un adaptador probado. No confundas esto con soporte Linux de producción.
2. En `src/salida/conciliacion.ts` define `MarcaPeticion = Readonly<{id:string,destino:Destino,sha256:string,bytes:number}>`. Id UUID único por intento, destino del tipo `Destino` de `src/salida/registro.ts:3`, hash hexadecimal SHA-256 de los bytes definitivos y longitud en bytes. `conciliar(autorizaciones:readonly MarcaPeticion[], observaciones:readonly MarcaPeticion[])` devuelve `{conforme:boolean,faltantes:string[],sobrantes:string[],duplicadas:string[],distintas:string[]}` con ids ordenados y únicos por categoría. Exige correspondencia uno a uno por id y coincidencia de todos los campos. Rechaza datos inválidos y registros incompletos sin dar conformidad. Dos intentos idénticos requieren dos ids. No colapses duplicados con un mapa antes de contarlos.
3. En `src/salida/proxy.ts` exporta `crearProxy({destinos,consumir,observar,transportar})` que devuelve `(id:string,destino:string,cuerpo:Uint8Array)=>Promise<void>`. Configuración de confianza inmutable por id a URL HTTPS exacta y método POST, sin credenciales en URL, redirecciones ni URL suministrada por el trabajador. `consumir(id)` recupera de la puerta una autorización previa de un uso o null de forma atómica. `observar(marca)` escribe en un registro propio del proxy independiente de la puerta. `transportar(url,cuerpo)` recibe los bytes privados ya cotejados y no puede seguir redirecciones. En pruebas inyecta un receptor local, sin acceso exterior.
4. Captura copia privada del cuerpo antes de la primera espera. En el proxy calcula de nuevo la huella sobre esa copia, sin aceptar como medición la huella declarada por la puerta. Comprueba identidad, destino, tamaño y huella contra autorización consumida. Si falta autorización, no coincide, se revoca o falla el registro, no envíes. Registra el intento inmediatamente antes del transporte, separa el resultado incierto de la confirmación y no repitas automáticamente. Nunca incluyas cuerpo, texto, cabeceras, URL completa ni errores libres en registros. Sin credenciales en el proxy de pruebas.
5. En `src/salida/puerta.ts` conserva el puerto `Enviar = (destino:Destino,texto:string)=>Promise<number>`. Define e implementa estos contratos, con `MarcaPeticion` en `conciliacion.ts`.

```ts
interface RegistroAutorizaciones {
  autorizar(marca: MarcaPeticion, contenido: ContenidoAprobado): Promise<void>
  consumir(id: string): Promise<MarcaPeticion | null>
}
function crearEnvioPorProxy(deps: {
  serializar: (d: Destino, t: string) => Uint8Array
  autorizaciones: RegistroAutorizaciones
  proxy: (id: string, d: string, c: Uint8Array) => Promise<void>
  coste: (d: Destino, c: Uint8Array) => Promise<number>
}): Enviar
```

   Implementa `RegistroAutorizacionesEnMemoria` con `vigente` inyectado. `autorizar` exige `esEmitido`, vigencia estricta y UUID nuevo. Mantén en privado la referencia de la emisión solo hasta el consumo, nunca en el historial de marcas. `consumir` retira atómicamente la autorización y devuelve null si no existe, ya se consumió o `!vigente(contenido)`. No recicles ids. Prueba doble consumo y revocación.
   
   Para preservar el objeto aprobado sin añadir argumentos a `Enviar`, en `crearPuerta` envuelve la llamada a `enviar` en `AsyncLocalStorage<ContenidoAprobado>.run(contenido, …)` tras validar (`node:async_hooks`). `crearEnvioPorProxy` exige ese contexto, identidad auténtica y texto coincidente. Fuera de la puerta rechaza sin transporte. Sin variable global mutable compartida entre envíos. Serializa una sola vez, copia los bytes, genera UUID y calcula la marca de la puerta. Espera `autorizar(marca,contenido)` antes del proxy y devuelve el coste tras el éxito. Conserva `crearPuerta` y sus tests, sin clientes ni excepciones nuevos. Prueba dos autorizaciones simultáneas con el mismo texto y distinta identidad. En el proxy comprueba la vigencia al consumir y de nuevo inmediatamente antes del transporte si hay esperas intermedias, con una comprobación de vigencia inyectada por id desde la puerta, sin conceder una segunda autorización.
6. Implementa `conciliarPeriodo(autorizaciones: () => Promise<readonly MarcaPeticion[]>, observaciones: () => Promise<readonly MarcaPeticion[]>)` en `conciliacion.ts` para leer dos instantáneas cerradas independientes del mismo periodo y devolver el dictamen o fallo si alguna fuente falla. Sin instalar servicios, temporizadores globales ni programadores. Registra en RESULTADO la separación que queda por desplegar entre procesos, agenda, registros y conectividad de producción.

## Comprobación previa

- En `c7374f9` ejecuté `rg -ni 'proxy|concilia|autorizacion|sandbox-exec' src/salida src/expediente tests/salida`, rc 1. `uname -s` dio Darwin y `command -v sandbox-exec` devolvió `/usr/bin/sandbox-exec`. En `4421916` ejecuté `/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' /usr/bin/true; echo $?` y obtuve 0. Con `node --input-type=module` abrí `net.createServer(c=>c.end()).listen(0,"127.0.0.1")` y ejecuté dos hijos Node mediante `spawn` con `net.connect(puerto,"127.0.0.1")` contra ese mismo receptor, primero directo y luego bajo el perfil anterior. Salida observada `conectado`, `control 0`, `EPERM`, `aislado 1`. Cerré el receptor. Si el entorno del ejecutor impide repetirlo, deja constancia para que el coordinador lo repita fuera. La CI es Ubuntu (`.github/workflows/verificar.yml:14`). El objetivo de cero peticiones sin autorización procede de la spec, línea 298.

## Archivos que puedes tocar

`src/expediente/adaptadores/trabajador-aislado.ts`, `tests/expediente/adaptadores/trabajador-aislado.test.ts`, `src/salida/proxy.ts`, `tests/salida/proxy.test.ts`, `src/salida/conciliacion.ts`, `tests/salida/conciliacion.test.ts`, `src/salida/puerta.ts`, `tests/salida/puerta.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Trabajador real con dato sintético por tubería y una conexión de control a un receptor efímero propio en loopback. El ensayo real usa `test.skipIf(process.platform !== 'darwin')`. La prueba de rechazo para sistemas no soportados corre siempre con selección de plataforma inyectada y sin ejecución real del hijo. En Darwin debe funcionar el cálculo y quedar denegada la conexión del hijo aislado. Acredita primero que el receptor local funciona. En plataforma no soportada prueba denegación sin ejecutar el hijo. No uses red exterior. Si falta el ensayo real de Darwin, indica bloqueo.
- Puerta y proxy con aprobación real de `tests/salida/puerta.test.ts:8-19`, dos peticiones por el mismo canal, reintento con id nuevo, bytes UTF-8 y cambios de buffer, revocación durante espera, destino ajeno, autorización consumida, fallo de cada registro y transporte incierto. Conciliación con faltante, sobrante, duplicado en cada lado, huella, longitud o destino distintos y error de lectura. Demuestra independencia comparando la observación con los bytes capturados por el receptor local.
- `GIT_DIR=/nonexistent pnpm test -- tests/salida tests/expediente/adaptadores/trabajador-aislado.test.ts`, `pnpm verificar --sin-mutantes`, `pnpm mutar --mutate src/salida/proxy.ts,src/salida/conciliacion.ts` y `pnpm mutar --mutate src/salida/puerta.ts,src/expediente/adaptadores/trabajador-aislado.ts`.

## Aceptación

- Órdenes a 0 y ≥ 85 % por fuente (regla 8g), aislamiento del sistema demostrado y conciliación por petición probada sin afirmar cobertura de producción. Solo archivos permitidos. Ninguna llamada a APIs externas ni cambios en los controles del proyecto.

## Dudas para el coordinador

¿Se valida la separación entre el proxy de aplicación probado localmente y el transporte europeo de G-SALIDA-RED? El despliegue debe garantizar que la puerta solo tiene salida a través de ese proxy y fijar quién ejecuta la conciliación periódica.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
