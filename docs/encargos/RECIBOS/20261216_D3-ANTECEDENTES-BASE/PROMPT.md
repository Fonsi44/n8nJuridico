# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# D3-ANTECEDENTES-BASE · Validar y proteger el índice mínimo de conflictos con datos sintéticos

Complejidad: alta (contrato estricto, calendario civil, cifrado autenticado y revisión opaca)
Carril: C
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

- Continuación de la fase D3-ANTECEDENTES. Cotejada la ausencia de módulos y de un recibo de ejecución de BASE. Repetidos los dos controles de abajo en la base indicada y las cuatro consultas de `pjm precheck`. El análisis de #0169 de esta mesa está aceptado en `tmp_codex/mesa-resto/respuestas/20261215-015315-ANALISIS-0169.md`. El defecto sigue abierto para la capa operativa. La reparación de coincidencia por nombre y la compatibilidad con nombres históricos se tramitan mediante D3-CONFLICTOS-REGLASB y D3-CLIENTESB. Los cuatro archivos de esta fase son nuevos y conservan la validación del interviniente en las consultas.
- Orden del coordinador en `tmp_codex/mesa/respuestas/20261214-154117-D3-ANTECEDENTES.md` del principal, puntos 1 a 5. Esta base precede a D3-ANTECEDENTES. Solo dos módulos de servidor sin acceso a datos y sus dos pruebas en memoria. Nada de SQL, migración, credenciales, lectura de fichas, permisos efectivos, asignación, UI, rutas, retirada, decisión de conflicto, borrado ni integración con la aplicación. La única aleatoriedad del código nuevo es la que usa la primitiva GCM. Sin cambios en dependencias, controles ni módulos existentes.
- Lee Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,68-87` (fase 3 de `5c4b6f1` y ampliación del principal en líneas 75-77), sin spec propia, `docs/empresa/plan-de-empresa.md:166` y D2, D7, D22, D27 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/despacho-normas.md:26-27`, `docs/conocimiento/paginas/conservacion-y-recuperacion.md:7-36` y `docs/conocimiento/paginas/trampas-encargos.md:7-23,37-47`. Rige la decisión de `18bc5fd` sobre la propuesta de `docs/empresa/fuentes/2026-12-14-conservacion-antecedentes.md:44-63`. `rg -ni 'D3-ANTECEDENTES|clientes retirados|conflictos de intereses' docs/`, `pjm search "D3-ANTECEDENTES"` (`evt_0f1fcbf2bb8d40b8b405` y `evt_b5996913053e4dffa5a5`), `pjm search "conflictos"` (#0036) y `docs/encargos/RECIBOS/20261213_D3-CLIENTES/REVISION.md:8-17`. Cuatro `pjm precheck` sin avisos en las rutas nuevas.
- Los arts. 51.4 y 22.5 del EGAE exigen considerar antiguos clientes y mantener el secreto. El plazo del índice lo fija el despacho según el criterio provisional del producto. PENDIENTE DEL PROPIETARIO: validar el tratamiento en la puerta legal antes de la fase G. PENDIENTE DEL COORDINADOR: la segunda entrega proporcionará desde el servidor el nombre de la ficha vigente y autorizada, el permiso de alta o cotejo, el día civil de PG en Madrid, la política y los identificadores. Custodia y rotación de raíz propia, integración en retirada y revisión y servicio de purga se resolverán por separado. Sin datos reales, API, red externa ni provisión de clave.
- En `7b0e969`, `web/lib/clientes/contrato.ts:10-18,34-39` solo define nombre y correo para los datos de contacto. `web/lib/expedientes/contrato.ts:120-140` limita las partes a 100 y solo admite vínculo para cliente. `web/lib/clientes/conflictos.ts:16-28,52-79` sirve para los nombres y el contrato de consulta. `web/lib/clientes/revision.ts:110-147` es el precedente de HMAC con versiones. `web/lib/integraciones/cifrado.ts:3-27` proporciona AES-256-GCM y `web/lib/clientes/seleccion.ts:20-23` ilustra la separación de usos. No importes la capa de BD ni la selección. Lee también `web/node_modules/next/dist/docs/app/guides/data-security.md` y `web/node_modules/next/dist/docs/app/guides/testing/vitest.md`.

## Lo que hay que hacer

1. TDD por comportamiento. Distingue el rojo por ausencia de módulos de los fallos funcionales que debes observar antes de cada implementación mínima. No cambies `datosCliente` ni `interviniente` para pasar estas pruebas. Sin `any`, dobles del cifrado, reloj del sistema, acceso a variables de entorno, trazas sensibles ni salida de datos por errores. Solo datos de prueba inventados. Usa Zod estricto a todos los niveles sobre objetos JSON. Para estructuras internas con bytes comprueba también que sean instancias de `Buffer`. Ninguna clave sobrante se omite en silencio. Nunca expongas errores de Zod, JSON o criptografía ni les adjuntes el original, una causa con datos o material sensible.

2. En `datos-antecedente.ts` exporta `class AntecedenteInvalido extends Error` con mensaje fijo «Revise los datos del antecedente.» y `class IndiceIncompleto extends Error` con «No se pudo completar el cotejo.». Usa la primera para declaración, nombre de origen, día de referencia, política o cálculo inválidos. Usa la segunda para carga almacenada, contexto, raíz, protección, apertura y revisión inválidos. Define y exporta los tipos siguientes. Construye objetos nuevos con las claves **en este orden** y listas en orden de entrada. Sin propagación del contacto, la declaración ni datos ajenos a la proyección.

```ts
type Materia = "civil" | "mercantil" | "laboral" | "administrativo" | "otra"
type Persona = { nombre: string, nif: string | null }
type DatosAntecedente = {
  nombre: string, nif: string | null, contrarios: Persona[],
  materia: Materia, alta: string, fin: string, abogado: string
}
type Preparado = { datos: DatosAntecedente, vence: string }
```

3. Exporta `prepararAntecedente(nombreCliente: unknown, declaracion: unknown, anos: number, hoy: string): Preparado | null`. Solo aquí se inyecta `hoy`, día civil de referencia del servidor. Separa el nombre de la ficha identificada de lo confirmado por un profesional autorizado. La declaración contiene **exactamente** `{nif,contrarios,materia,alta,fin,abogado,ley1010}`. Ni el nombre del cliente, ni el actor, ni el reloj, ni la política vienen de ella. Define el formato de cada confirmación con `{valor: T, confirmado: true}`, de aquí en adelante `Confirmado<T>`.
   - `nif` de cliente o contrario es `Confirmado<string>` o `{sinNif:true, confirmado:true}` para ausencia acreditada. En la proyección solo el último pasa a `null`. Una ausencia de información es un error. Para el ensayo usa nueve caracteres ASCII en `A-Z0-9`, al menos un dígito, sin recortes, separadores ni salto final. Es forma de transporte, sin acreditar identidad o dígito de control.
   - `contrarios` es `Confirmado<Array<{nombre: Confirmado<string>, nif: NifConfirmado, relacionConfirmada: true}>>` donde `NifConfirmado` es la unión anterior. De 1 a 100 elementos por `web/lib/expedientes/contrato.ts:138`. Solo `{sinContrarios:true, confirmado:true}` produce `[]`. No deduzcas la relación de un nombre, correo o asunto común, no fusiones homónimos ni reduzcas una lista incompleta. Rechaza ramas mezcladas, falta, `null`, claves extra y confirmación distinta de `true` en cualquier campo o relación.
   - `materia` es `Confirmado<Materia>`, `alta`, `fin` y `abogado` son `Confirmado<string>`. `ley1010` es `Confirmado<boolean>` particular del asunto. Los valores booleanos son literales, sin coerción. El punto 5 de la respuesta 154117 confirma para pruebas la lista cerrada, el formato de NIF, el aniversario civil y el rechazo de diez años sin justificación del asunto. No conserves confirmaciones, justificación, plazos seleccionados, documentos, hechos, notas, correo ni categorías especiales o penales. Solo conserva el día de vencimiento fuera de los datos como parte de `Preparado`.
   - En el nombre de cliente, el de cada contrario y el abogado examina primero la **cadena original**, incluso los extremos. Longitud de 1 a 120 unidades UTF-16 por `web/lib/clientes/contrato.ts:10-16`. Rechaza `@`, controles y formato Unicode, caracteres de dirección, saltos, separadores de línea o párrafo y sustitutos aislados antes de usar `trim` o `interviniente.shape.nombre`. Usa la prueba Unicode de la sonda y rechaza también U+FFFD para que la sustitución de bytes UTF-8 no válidos al descifrar no legitime un nombre. Un par sustituto bien formado no falla por ser un par. Después aplica `interviniente.shape.nombre` para recortar espacios y exigir identidad no vacía tras normalización. Preserva escritura, mayúsculas y orden. Al revalidar lo almacenado exige además igualdad literal con el valor validado. No sanees una fila alterada. Estos controles de estructura no acreditan el contenido de un nombre libre.

4. Exporta `vencimiento(fin: string, anos: number): string`. Usa `dia` de `web/lib/agenda/contrato.ts:3` para todas las fechas ISO, incluido el resultado. Usa `Temporal.PlainDate` de `temporal-polyfill` instalado en `web/package.json:44`. Suma años civiles a fin con `overflow: "constrain"`. El aniversario de 29/02 cae en 28/02 cuando no existe el primero. Sin UTC, zona del proceso ni multiplicación por días. Plazo entero de 5 a 10, por defecto 6 en la futura política del servidor. Esta función exige el número explícito. En `prepararAntecedente` exige `alta <= fin <= hoy` y, para 10, el valor confirmado `ley1010.valor === true`. No elijas un plazo alternativo. Valida **todo** antes de devolver `null` si `vence <= hoy`. De lo contrario devuelve `{datos, vence}`.
   - Exporta `validarGuardado(valor: unknown, vence: string): DatosAntecedente`. Valida la proyección estricta del paso 2, con las mismas reglas de forma, fechas válidas, `alta <= fin`, nulabilidad y límite, ahora con 0 a 100 contrarios. Comprueba con la fecha de caducidad autenticada que la diferencia entre años de `vence` y `fin` es un entero de 5 a 10 y que `vencimiento(fin, diferencia) === vence`. Rechaza cualquier otra combinación con `IndiceIncompleto`. No uses la política actual ni inventes una confirmación histórica. La vigilancia de la fecha de hoy y la selección de vigentes al leer pertenecen al servidor posterior.

5. En `proteccion-antecedente.ts` exporta estos tipos y las funciones de los pasos 6 y 7. Los UUID son canónicos en minúsculas, obtenidos en el futuro del servidor, validados con `z.uuid()` y sin conversión silenciosa. Los hexadecimales son minúsculos de 64 caracteres sin salto final. La raíz, los sobres y los sellos son `Buffer`, sin conversiones desde texto. Exige 32 bytes de raíz independiente por el requisito de AES-256 en `web/lib/integraciones/cifrado.ts:7-9`. En estas pruebas se genera en memoria. Nunca uses las claves de tokens, MFA o expediente.

```ts
type Identidad = { despacho: string, id: string, expediente: string, cliente: string }
type FilaAntecedente = { id: string, origen: string, vence: string, sobre: Buffer, sello: Buffer }
type Coincidencia = { aviso: "posible conflicto", alta: string, fin: string, abogado: string }
type ContextoRevision = {
  despacho: string, cuentaId: string, permisos: ["alta" | "cotejo", string][],
  anos: number, version: string, consulta: Interviniente,
  filas: FilaAntecedente[], coincidencias: Coincidencia[]
}
```

   - En todas las fórmulas `J(x)` es `JSON.stringify(x)` sin espacios. `MAC(k,x)` es `createHmac("sha256", k).update(J(x), "utf8").digest()` binario de 32 bytes. `H(b)` es SHA-256 en hex de los bytes de `b`. Sea `D = "clientes/antecedentes/v1"`. Para cada uso deriva `K(uso) = MAC(raiz, [D, despacho, uso])`. Los únicos usos son `"datos"`, `"origen"`, `"sello"` y `"revision"`. Nunca devuelvas subclaves. Devuelve cada HMAC en hex solo donde se indique expresamente.
   - `origen = MAC(K("origen"), [expediente, cliente]).toString("hex")`. `contexto = J([D, despacho, id, origen, vence])`. El sobre usa `cifrar(J(datos), K("datos"), contexto)` de `web/lib/integraciones/cifrado.ts:11-18` con el objeto y orden del paso 2, incluido el orden de cada contrario. `sello = MAC(K("sello"), [contexto, H(sobre)])`. El primer elemento del último array es la **cadena** del contexto. No guardes fuera del sobre referencias legibles al expediente, cliente o profesional.

6. Exporta estas operaciones síncronas. Traduce todo error de protección a `IndiceIncompleto`. Nada de aceptar resultados parciales ni abrir un sobre antes de verificar el sello.
   - `protegerAntecedente(raiz: Buffer, identidad: Identidad, preparado: Preparado): FilaAntecedente`. Solo se llamará desde servidor tras el paso 3 con un resultado no nulo. Revalida el objeto completo y `validarGuardado` antes de cifrar. Construye la fila en el orden indicado con el id suministrado. El llamador asignará id aleatorio nuevo. Repetir con igual entrada debe producir el mismo origen y sobres diferentes. La función no sustituye la comprobación de las confirmaciones ni concede permiso de alta.
   - `verificarSello(raiz: Buffer, despacho: string, fila: FilaAntecedente): void`. Valida la forma exacta, `vence` ISO, `sobre` de al menos 30 bytes y versión GCM 1 (`web/lib/integraciones/cifrado.ts:3-5,20-21`), `sello` de 32 bytes y el HMAC del paso 5 mediante `timingSafeEqual` sobre longitudes iguales. El despacho autorizado viene separado de la fila. No descifres. Esto permitirá más adelante autenticar el vencimiento de una fila antes de descartarla sin abrirla.
   - `abrirAntecedente(raiz: Buffer, despacho: string, fila: FilaAntecedente): DatosAntecedente`. Verifica el sello, abre GCM con ese contexto y `K("datos")`, lee JSON, aplica `validarGuardado` con `fila.vence`, reconstruye la proyección en el orden fijado y exige que `J(proyeccion)` sea literalmente el texto abierto. Rechaza valores no canónicos, claves duplicadas, sobrantes, cambios de orden o fechas incompatibles aunque el cifrado y el sello sean correctos. Ninguna reparación del texto almacenado ni cambios en la entrada.

7. Exporta `firmarRevision(raiz: Buffer, entrada: ContextoRevision): string`. La capa de servidor futura será responsable de **autorizar**, seleccionar y abrir todas las filas vigentes, cotejar y construir las coincidencias que correspondan. Esta función solo valida y vincula los datos de esa vista. Sin acceso a BD, cálculo de permisos o decisión de conflicto. Valida exactamente la entrada y todos los registros antes de devolver el HMAC hex siguiente.

```ts
MAC(K("revision"), [
  D, despacho, cuentaId, permisos, anos, version, pregunta, filas, coincidencias
]).toString("hex")
```

   - `permisos` es una lista no vacía de pares `[capacidad, UUID de concesión]` sin capacidad repetida. Orden canónico `alta` y después `cotejo` cuando coexistan. `anos` es el entero 5 a 10 de la política actual. `version` es el UUID de versión actual del índice. `pregunta` es el array `[papel,nombre,documento,grupo]` validado por `interviniente` de `web/lib/clientes/conflictos.ts:22-28`. Para los nombres aplica también la comprobación previa del paso 3. Exige la consulta ya validada, sin aceptar alteraciones por recorte, y reconstruye la tupla en el orden indicado aunque las claves lleguen en otro orden.
   - `filas` es la lista de `[id,origen,vence,H(sobre)]` tras validar el sello de cada fila respecto del despacho dado. Requiere ya orden por id ASCII ascendente estricto y origen único. Incluye las filas sin coincidencia. `coincidencias` son objetos nuevos en el orden de sus filas coincidentes, con las cuatro claves del tipo `Coincidencia` en el orden indicado, aviso literal, fechas ISO coherentes y abogado canónico del paso 3. No puede haber más coincidencias que filas. Exige que los permisos ya lleguen en el orden indicado. No ordenes entradas mutándolas. Cero filas y cero coincidencias producen una revisión válida dependiente de actor, despacho, permiso, versión, pregunta y política. No persistas ni publiques sus entradas. Una firma válida por sí sola no acredita exhaustividad ni autorización.

## Comprobación previa

Ejecuté desde la raíz de `7b0e969`, sin PG, red ni credenciales. Repite los dos controles antes de implementar. El primero devolvió 1 por falta de **ambos módulos**. El contrato existente admitió `11110111` y recortó `11110000` en el orden de los ocho casos. Recortó LF final, tabulador inicial, separador de párrafo y separador de línea. Rechazó el control de dirección. Admitió dos sustitutos aislados y la arroba. Los ocho deben fallar en la base nueva. El contrato antiguo queda intacto.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 NODE_ENV=test node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {interviniente} from './web/lib/clientes/conflictos.ts'
const x='Muestra Inventada'
const proh=/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}@]/u
const casos=[x+'\n','\t'+x,x+'\u2029',x+'\u2028',x+'\u202e',x+'\ud800','\udfff'+x,x+'@dominio.invalid']
assert(casos.every(s=>proh.test(s)))
const parses=casos.map(s=>interviniente.shape.nombre.safeParse(s))
const recortes=parses.map(p=>p.success&&p.data===x)
assert(recortes.slice(0,3).every(Boolean))
assert(!proh.test('Válida \u{10400}'))
const modulos=['datos-antecedente','proteccion-antecedente'].map(f=>existsSync('web/lib/clientes/'+f+'.ts'))
console.log({admitidos:parses.map(p=>+p.success).join(''),recortes:recortes.map(Number).join(''),modulos})
if(!modulos.every(Boolean))process.exitCode=1
JS
```

El segundo devolvió 0 con seis aniversarios, una apertura correcta, cuatro trasplantes rechazados y revisión vacía estable. Usa las primitivas instaladas y las fórmulas propuestas con raíz de prueba nueva, sin depender de la implementación futura. Su éxito no prueba la validación del contenido, los permisos, el cotejo ni el borrado.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 NODE_ENV=test node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {createHash,createHmac,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {cifrar,descifrar} from './web/lib/integraciones/cifrado.ts'
const {Temporal}=createRequire(resolve('web/package.json'))('temporal-polyfill')
const j=JSON.stringify,dom='clientes/antecedentes/v1',raiz=randomBytes(32)
const d=randomUUID(),id=randomUUID(),ex=randomUUID(),cl=randomUUID()
const mac=(k,o)=>createHmac('sha256',k).update(j(o),'utf8').digest()
const k=(u,desp=d)=>mac(raiz,[dom,desp,u])
const h=b=>createHash('sha256').update(b).digest('hex')
const origen=mac(k('origen'),[ex,cl]).toString('hex')
const fin='2024-02-29'
const v=n=>Temporal.PlainDate.from(fin).add({years:n},{overflow:'constrain'}).toString()
const fechas=[5,6,7,8,9,10].map(v)
assert.deepEqual(fechas,['2029-02-28','2030-02-28','2031-02-28','2032-02-29','2033-02-28','2034-02-28'])
assert(!fechas.includes('2030-03-01'))
const vence=fechas[1],ctx=j([dom,d,id,origen,vence])
const datos={nombre:'Nebulosa Inventada',nif:null,contrarios:[],materia:'civil',
 alta:'2023-02-15',fin,abogado:'Profesional Inventado'}
const sobre=cifrar(j(datos),k('datos'),ctx),sello=mac(k('sello'),[ctx,h(sobre)])
assert.equal(descifrar(sobre,k('datos'),ctx),j(datos))
for(const campos of [[randomUUID(),id,origen,vence],[d,randomUUID(),origen,vence],
  [d,id,'f'.repeat(64),vence],[d,id,origen,fechas[2]]]){
 const otro=j([dom,...campos])
 assert(!timingSafeEqual(mac(k('sello',campos[0]),[otro,h(sobre)]),sello))
 assert.throws(()=>descifrar(sobre,k('datos',campos[0]),otro))
}
const actor=randomUUID(),permisos=[['cotejo',randomUUID()]],version=randomUUID()
const q=['contrario','Nombre de Prueba',null,null]
const rev=(filas,anos=5)=>mac(k('revision'),[dom,d,actor,permisos,anos,version,q,filas,[]])
const una=[[id,origen,vence,h(sobre)]]
assert(timingSafeEqual(rev([]),rev([])))
assert(!timingSafeEqual(rev([]),rev(una)))
assert(!timingSafeEqual(rev(una),rev(una,6)))
console.log({aniversarios:fechas.length,aperturas:1,trasplantesRechazados:4,revisionVaciaEstable:true})
JS
```

## Archivos que puedes tocar

- `web/lib/clientes/datos-antecedente.ts`
- `web/lib/clientes/proteccion-antecedente.ts`
- `web/pruebas/clientes-datos-antecedente.test.ts`
- `web/pruebas/clientes-proteccion-antecedente.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `clientes-datos-antecedente.test.ts`. Prueba confirmación individual omitida, falsa y con tipo incorrecto en cada dato y relación, NIF ausente acreditado frente a desconocido, sin contrarios frente a lista desconocida, listas de 0, 1, 100 y 101 y dos homónimos. NIF con 8, 9 y 10 caracteres, sin dígitos, con separadores, minúscula, símbolo y salto final. Rechaza ramas mezcladas y claves extra en cada nivel, incluidos nombre de cliente, correo, fecha de corte y plazo en la declaración. Revisa los cinco valores de materia, categoría o justificación libre, ley falsa con 9 y con 10 y ley cierta sin trasladarla a otros casos. Compara claves, orden y contenido exactos de la salida. Comprueba que cambiar después el objeto original no cambia lo proyectado.
- Repite la matriz de ocho caracteres de la sonda en nombre del cliente de origen, contrario y abogado, tanto antes de preparar como al validar lo guardado. Añade control interior, retorno, combinación CRLF, caracteres de dirección de apertura y cierre, espacio de anchura cero, U+FFFD, vacío tras normalizar, 120 y 121 unidades y par sustituto válido. Verifica recorte exterior ordinario solo al preparar y rechazo de espacios sobrantes al leer. Comprueba clases, mensajes fijos y ausencia de valores de entrada, trazas de datos o causas internas en los errores.
- Valida fechas imposibles, año cero, fin antes de alta, fin futuro, alta y fin iguales, día anterior al vencimiento, igualdad y posterior, declaración errónea aunque esté vencida, años 4, 5 a 10, 11, fracción, cadena, `NaN` y desbordamiento de año. Seis aniversarios de la sonda y cambio de año. Rechaza caducidad desplazada un día, aniversario de cuatro u once años y 01/03 en vez de 28/02. Demuestra que leer una ficha de plazo histórico válido funciona con otra política actual. El cálculo no depende de la fecha de ejecución.
- `clientes-proteccion-antecedente.test.ts`. Construye un oráculo independiente con `node:crypto` y la primitiva GCM existente. Calcula subclaves y mensajes en el orden de los pasos 5 y 7 sin usar helpers de producción. Contrasta origen, sello, apertura, JSON exacto y HMAC de revisión. Misma carga dos veces, cambio de uso, raíz distinta, raíz de 31, 32 o 33 bytes, UUID no canónicos, IV, etiqueta y cuerpo alterados, buffers inválidos, versión, 29 frente a 30 bytes, longitud de sello, fecha, id, despacho y origen trasplantados. Cambia también expediente o cliente conservando el resto. Comprueba que la verificación del sello no abre GCM mediante un sobre de tamaño y versión válidos con etiqueta incorrecta y sello recalculado. La apertura sí debe rechazarlo.
- Cifra deliberadamente con GCM válido y sella de forma independiente JSON incorrecto, claves repetidas, distinto orden, correo extra, campos inválidos, los ocho casos en las tres posiciones y discordancia de fechas. Verificar el sello en estos casos funciona, abrir debe fallar. Prueba revisión con lista vacía y con varias filas, alta y cotejo solos y juntos, mismo resultado con orden de propiedades de entrada distinto, UUID, permisos, versión, pregunta, política, fila no coincidente, sobre recifrado, fechas y abogado cambiados uno por vez. Verifica estabilidad, rechazo de duplicados de permiso, de id o de origen, orden de filas inválido, sello dañado en la última y carga extra. Deben poder coexistir dos coincidencias con las mismas fechas y abogado cuando procedan de filas distintas. Sin firmas parciales. Compara material sensible mediante aserciones booleanas y mensajes neutros, sin valores de prueba en títulos, fallos o informes.
- Desde la raíz del worktree, prepara la función de abajo y ejecuta **una invocación por orden**. El límite exterior exigido en la respuesta 154117 cubre la espera de la cola y el proceso, con 280 s y 8 s de gracia dentro de cinco minutos. `rc` captura el estado de `timeout` antes de imprimir, sin tuberías. Conserva cada salida con etiqueta distinta. La sonda local del límite conservó 0 y 37, y un agotamiento abreviado devolvió 124. Cualquier agotamiento es una pasada incompleta. Sin instalar dependencias, abrir ni imprimir `.env.local`, `db:migrar`, `dev` o `start`. Ninguna de las dos focales ni sus fuentes abre una conexión PG. Solo la suite general utiliza también sus esquemas de prueba habituales según la regla 8g.

```sh
mkdir -p tmp_codex/salidas
verificar_antecedentes() {
  local etiqueta="$1" rc=0
  shift
  GIT_DIR=/nonexistent timeout -k 8 280 "$@" >"tmp_codex/salidas/$etiqueta.txt" 2>&1 || rc=$?
  printf '%s rc=%s\n' "$etiqueta" "$rc"
  return "$rc"
}
verificar_antecedentes datos_rojo node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-datos-antecedente.test.ts
verificar_antecedentes proteccion_rojo node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-proteccion-antecedente.test.ts
verificar_antecedentes focal node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-datos-antecedente.test.ts pruebas/clientes-proteccion-antecedente.test.ts
verificar_antecedentes regresion node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts
verificar_antecedentes web node herramientas/pesado.mjs ejecutar -- pnpm -C web test
verificar_antecedentes tipos pnpm -C web typecheck
verificar_antecedentes lint pnpm -C web lint
verificar_antecedentes build node herramientas/pesado.mjs ejecutar -- pnpm -C web build
verificar_antecedentes mut_datos node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/clientes/datos-antecedente.ts
verificar_antecedentes mut_proteccion node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/clientes/proteccion-antecedente.ts
```

- Guarda los rojos por el motivo esperado y repite en verde con otra etiqueta. Antes de sobrescribir cada `web/reports/mutation/mutation.json` comprueba que `source` coincide con los bytes finales y anota los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`, línea y sustitución. Informa la tasa de la herramienta, la tasa `100 × Killed / (Killed + Survived + NoCoverage)` y la que añade agotados y errores de ejecución solo al denominador. Si la cola impide terminar o hay agotados, repite cada fuente afectada en exclusiva con la misma función y límite. Compara mutantes por ubicación y sustitución, sin mezclar pasadas.

```sh
verificar_antecedentes exclusiva_datos node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/clientes/datos-antecedente.ts
verificar_antecedentes exclusiva_proteccion node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/clientes/proteccion-antecedente.ts
```

## Aceptación

- Verdes finales a cero y al menos 85 % de mutación por fuente puntuable excluyendo agotados según D27, `web/stryker.config.json:14-28` y regla 8g de `herramientas/lib/codex.mjs:20-23`. Sin archivos ausentes ni informe vacío. Cuatro archivos nuevos y RESULTADO. Solo los contratos y la protección en memoria. No alterar `interviniente` ni atribuir a los rojos una prueba de retirada o autorización.
- En `tmp_codex/RESULTADO.md` deja Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Detalla rojos, verdes, rc, cobertura por fuente, diferencias entre verificación del sello y apertura, datos sintéticos y límites. No afirmes que la forma de un dato demuestra su veracidad, que exista ya integración en la aplicación o que se haya validado el tratamiento jurídico.

## Dudas para el coordinador

- Alta de BASE resuelta en 5c936628. D3-ANTECEDENTES sigue pendiente. Solo datos sintéticos. La validación jurídica y el tratamiento de datos reales siguen pendientes de E0-LEGAL y P4-LEGAL.
- PENDIENTE DEL COORDINADOR: cotejar las firmas y los mensajes exactos antes de refrescar D3-ANTECEDENTES, comprobar el ordinal de la migración y el acceso denegado incluso con contención ajena. La capa transaccional aportará los datos de fuentes autorizadas, los volverá a verificar contra el reloj de PG y solo firmará tras validar todas las filas vigentes. No registrar en evidencia histórica una copia perdurable de las coincidencias que deben poder caducar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
