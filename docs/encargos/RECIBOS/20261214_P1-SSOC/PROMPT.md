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

# P1-SSOC · Compatibilidad de SSO con la administración y las claves ajenas del despacho

Complejidad: alta (reparación de concurrencia en PostgreSQL, incidencia #0075)
Carril: E
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Dictamen NO por un P2 de coordinación y revisión independiente, `docs/encargos/RECIBOS/20261214_P1-SSOB/REVISION.md:8-46,48-93` y devolución `tmp_codex/mesa/respuestas/20261214-092953-P1-SSOB.md` del principal. Continúa en `sso-vinculo` con las cinco altas de B. Lee `ENCARGO.md:9-23,78-103` y `RESULTADO.md:57-84` de B y `docs/encargos/RECIBOS/20261214_P1-SSO/ENCARGO.md:16-23`. El punto 6 de A queda corregido aquí en cuanto al orden común. Conserva la reversión de B. Las líneas de las cinco altas corresponden a B.
- Plan 8, `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:19-25,46-51,94-95`, `docs/empresa/plan-de-empresa.md:171,461-463,475-477,633` y D3, D7, D22, D27, D34 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md:23,45-47`. Desde el principal, `pjm search "interbloqueo"` y `pjm precheck web/lib/cuenta/sso.ts` señalan #0075 (evt_38a669b140e6446e8a70). Antes de tocar código lee `web/node_modules/next/dist/docs/app/api-reference/functions/cookies.md` y `web/node_modules/next/dist/docs/app/guides/testing/vitest.md`.
- `web/lib/cuenta/despacho.ts:30-34,82-87,99-131` obtiene despacho y titular con `FOR UPDATE OF d, m` al editar. La actividad necesita la cuenta del actor por la clave ajena de `web/migraciones/002_expedientes.sql:1-4`. En B, `web/lib/cuenta/sso.ts:20-38,153-171,180-202` retiene la cuenta y espera la pertenencia del titular. En una baja también puede retener primero la pertenencia del miembro que la edición necesita borrar. Cambiar solo el modo de bloqueo de la cuenta dejaría este segundo ciclo. `web/lib/cuenta/recuperacion.ts:53-80` también toma despacho y titular antes de cuenta y pertenencias. La pertenencia y la cascada se definen en `web/migraciones/001_cuentas_y_consultas.sql:16-28` y `web/migraciones/029_e_sso.sql:1-15`.
- La revisión independiente del primer borrador de C señaló además #0076. En `web/lib/expedientes/escritura.ts:32-49`, `crearExpediente` obtiene `FOR SHARE OF m` y la clave ajena de `creador_id` en `web/migraciones/002_expedientes.sql:10-13` requiere `KEY SHARE` sobre la cuenta. El bloqueo compartido del despacho permite que la operación llegue a esa clave. B obtiene `FOR UPDATE` de la misma cuenta y queda esperando la pertenencia. Lee `pjm precheck web/lib/cuenta/sso.ts` actualizado en el principal.
- #0077. `web/lib/expedientes/permisos.ts:11-21,38-48` mantiene un bloqueo compartido sobre la pertenencia del titular. Al compartir, la asignación de `web/lib/expedientes/escritura.ts:65-74,89-94,153-160` requiere la clave de la pertenencia del miembro (004_asignaciones.sql:10-11). Al preparar un contacto, la selección de `web/lib/clientes/registro.ts:71-89` y `seleccion.ts:50-59` requiere la clave de la sesión (018_clientes.sql:23-30). B retiene esas filas antes de esperar por el titular. La solución debe cubrir todas las claves ajenas anteriores al vínculo.
- PENDIENTE DEL COORDINADOR: confirmar el ordinal 029 al integrar y mantener P1-SSO abierta para el flujo de autorización, alta, rotación y revinculación verificables, MFA, sesiones limitadas al despacho, retirada de retos y sesiones, registro de accesos y prueba de extremo a extremo. PENDIENTE DEL PROPIETARIO: proveedor y cuentas, configuración real, custodia de claves y gasto. Sin nuevas rutas, accesos, credenciales, retos, sesiones ni proveedores. Nada de red externa, datos reales, secretos, instalaciones o cambios en herramientas, configuraciones o puertas.

## Lo que hay que hacer

1. Coteja la base efectiva y el acumulado antes de editar. TDD en español y TypeScript estricto sin `any`. Frente a B solo cambian `web/pruebas/cuenta-sso.test.ts` y `web/lib/cuenta/sso.ts` además del resultado. Conserva los demás bytes. No prepares el índice. Registra el rojo de los cuatro cruces de edición, los tres de creación de expediente y los dos de asignación y selección antes de cambiar la producción. La espera de laboratorio se libera antes de comprobar los resultados.
2. En `sso.ts` define un único auxiliar interno `bloquearDespacho(c: PoolClient, despachoId: string): Promise<boolean>`. Con el cliente de la misma `transaccion` ejecuta `SELECT id FROM despachos WHERE id=$1 FOR SHARE` parametrizada con el id localizado de la fila del vínculo. Exige una fila. Mantén ese bloqueo compartido por fila hasta el fin de la transacción. Antes solo localiza los identificadores sin retener bloqueos de fila. Nunca tomes otro despacho o uses un id de despacho facilitado por el cliente. No valen bloqueo de tabla, `FOR UPDATE` del despacho, `SKIP LOCKED`, reintentos, esperas por reloj, bloqueos globales o convertir los errores de BD en rechazos ordinarios.
3. En `crearIntentoSso` y `comprobarIntentoSso` conserva la localización limitada al despacho de la confianza y la huella canónica correspondiente (41-73,76-112). Usa el auxiliar al comienzo de `bloquear`, antes de pedir la cuenta. Si no queda despacho, devuelve ausencia interna. La creación resuelve `null` y la comprobación `false` sin consumir ningún otro intento. Después del despacho, vuelve a comprobar y bloquear cuenta verificada, pertenencia exacta y vínculo por id, cuenta y despacho. Solo después bloquea los intentos pertinentes, ordenados por huella cuando sean varios.
4. En `revocarVinculoSso` conserva la huella de `sesionActual()` y la localización de sesión y destino de `revocar`. Si hay destino, llama al mismo auxiliar antes de bloquear cualquier cuenta. La falta de destino o la desaparición del despacho impiden considerar el vínculo administrable. No decidas un 404 prematuro. Tras la espera conserva el orden de cuentas por id, sesión del actor, pertenencias por cuenta, vínculo y finalmente intentos por huella. Revalida dentro de la transacción al actor, sesión, titularidad, pertenencia y destino exacto. No intentes administrar un despacho ausente. Da 401 si falta la sesión o dejó de ser válida, también al esperar por un destino ausente. Con sesión vigente, 404 indistinguible para lo ajeno, desaparecido o no administrable y 204 solo al retirar el vínculo autorizado. Mantén el borrado condicionado a sesión vigente de 205-220, la cascada y el error técnico si la escritura autorizada no se efectuó.
   En las tres rutas, aplica una regla común para las filas anteriores al vínculo. Usa `FOR NO KEY UPDATE` en `cuentas` y `miembros` y también en la fila de `sesiones` de la revocación. Mantiene la exclusión entre operaciones y frente a cambios, retiradas y borrados de esas filas y es compatible con el `KEY SHARE` de las claves ajenas. Conserva la ordenación, condiciones y comprobaciones. Mantén `FOR UPDATE` del vínculo y los intentos.
5. Conserva la confianza privada, firma y plazos de `web/lib/cuenta/oidc.ts:44-78,120-166`. Tras las esperas, relee datos y `clock_timestamp()` al decidir. No uses la hora de inicio de la transacción. Preserva el consumo único y la nueva lectura tras verificar y borrar en `sso.ts:105-148`. Si falta el intento al bloquear, `false`. Borrado sin fila tras bloqueo, error técnico incluso para entrada nula. Con consumo efectivo, una prueba inválida o vencida devuelve `false` y gasta el intento. Solo el éxito confirmado permite `true`. Mantén la reversión de `web/lib/bd/conexion.ts:47-65` y el error neutro sin causa ni datos de 15-16 de SSO. Una desconexión al confirmar puede dejar desenlace desconocido. Sin reintentar ni publicar un éxito.
6. No cambies administración, recuperación, conexiones, migraciones, sesiones ni contratos públicos. Conserva la separación de cuentas y despachos y el alcance local. No escribas en registros, errores, aserciones o informes correos, cookies, nonces, huellas personales, tokens, sujetos, claves, parámetros de conexión ni consultas con sus valores.

## Comprobación previa

En el principal, `shasum -a 256 docs/encargos/RECIBOS/20261214_P1-SSOB/codex.diff` y en `/Users/fonsi/Documents/n8nJuridico-wt-sso-vinculo`, `git diff --cached --binary | shasum -a 256`, dieron `ceb0efaa0fcabaacc86a3eb068bd4915bb3430c8ad1aead4391b2490614a3693`. La base histórica de B era `6723ff24bb04851da69f25c0b355cc322e42eb6e`. Coordinación avanzó el worktree a `80006204fd43d530d2b9b2664b9b4c174a375547`, base efectiva de C. Tras el avance se conservan los cinco archivos con la misma huella y se volvió a reproducir la primera sonda, rc 1. `git diff --cached --name-status` dio las cinco altas de B y `git diff --name-status` quedó vacío. Contrasté por bytes las cinco altas con la extracción de coordinación sobre `e3c616c`. Despacho, recuperación, conexión y las dos migraciones anteriores citadas también coinciden entre extracción, worktree y `e3c616c`.

Sonda estructural ejecutada en la raíz de ese worktree sobre B, rc 1. En `bloquear` aparecen `cuentas UPDATE`, `miembros UPDATE` y `vinculos_sso UPDATE`. En `revocar`, `cuentas UPDATE` y `sesiones UPDATE`. Falta `FOR SHARE` del despacho. Solo comprueba la presencia de SQL. El orden efectivo se prueba mediante las esperas por PID.

```sh
node --input-type=module <<'JS'
import fs from 'node:fs'
const f=fs.readFileSync('web/lib/cuenta/sso.ts','utf8')
for (const name of ['bloquear','revocar']) {
  const cuerpo=f.split('async function '+name+'(')[1].split('\n}')[0]
  const tablas=[...cuerpo.matchAll(/FROM (\w+)[^\n]*?FOR (UPDATE|SHARE)/g)].map(m=>m[1]+' '+m[2])
  console.log(name,tablas)
}
const lock=/FROM\s+despachos\b[^"'`]*?FOR\s+SHARE\b/i.test(f)
console.log('FOR SHARE sobre despachos en sso.ts',lock)
if(!lock)process.exitCode=1
JS
```

Ejecuté además esta comprobación de las salidas conservadas en el principal, sin abrir conexiones. Los experimentos en PostgreSQL 17 son de coordinación (`REVISION.md:25-64`). En cada directorio, `cruce.ts` desde la línea 982 contiene el caso, `rc.txt` los códigos, `antes` y `despues` el contador `pg_stat_database.deadlocks` de la instancia desechable y `cruce-*.log` los resultados. El tercer ensayo ejecuta primero consumo y después creación. Estos archivos históricos no se modifican ni deben pasar a verde.

```sh
node --input-type=module <<'JS'
import fs from 'node:fs'
const root='tmp_codex/salidas/coord-relevo/ssob-cruce/arbol/tmp_codex/salidas/'
let fallos=0
for(const i of [1,2,3]){
  const dir=root+'cruce-'+i+'/'
  const leer=x=>fs.readFileSync(dir+x,'utf8').trim()
  const a=Number(leer('antes')), b=Number(leer('despues'))
  const archivos=fs.readdirSync(dir).filter(x=>/^cruce-\d+\.log$/.test(x)).sort()
  const texto=archivos.map(leer).join('\n')
  const casos=texto.split('\n').filter(l=>l.startsWith('cruce {')).map(l=>JSON.parse(l.slice(6)))
  const esperas=texto.match(/^esperas confirmadas de edición/gm)?.length
  if(casos.length!==2||esperas!==2||!Number.isInteger(b-a))throw Error('Evidencia incompleta')
  const malos=casos.filter((x,j)=>x.edicion!==200||x.entradas!==1||
    (i===1?x.retirada!==204||!x.renombrado||x.vinculo:
     i===2?x.retirada!==404||x.miembros!==0||x.intentos!==0||x.vinculo:
     x.operacion!==true||!x.renombrado||x.intentos!==j)).length
  console.log({i,esperas,antes:a,despues:b,malos})
  fallos+=malos
  if(b!==a)process.exitCode=1
}
console.log('cruces fallidos',fallos)
if(fallos)process.exitCode=1
JS
```

Resultado rc 1, `cruces fallidos 6`. Dos cruces con las esperas confirmadas por directorio, de 0 a 2 interbloqueos en cada una de las tres bases y las cinco invocaciones de Vitest con rc 1. En todos los casos, edición 200 con una actividad y error técnico en SSO. En los dos renombrados con revocación persistió el vínculo. En las dos bajas desaparecieron vínculo e intento pero la revocación falló en vez de resolver 404. Para el titular, al consumir quedó un intento y al crear quedaron cero.

Coordinación comprobó aparte #0076 sobre la misma extracción de B. El directorio `cruce-4` bajo `tmp_codex/salidas/coord-relevo/ssob-cruce/arbol/tmp_codex/salidas/` del principal contiene la copia de prueba `cruce.ts`, dos salidas y contadores de una instancia desechable de PostgreSQL 17. El alta se detuvo ante la barrera de expedientes y SSO en miembros por el PID de esa alta. Tras liberar, en las dos vueltas de las tres operaciones hubo una carpeta por caso y error neutro de SSO. Sin intento nuevo al crear, un intento pendiente al consumir y vínculo vigente al revocar. Dos ejecuciones con rc 1, seis pares de esperas, contador de interbloqueos de 0 a 6 y base retirada. Estos seis son adicionales a los de edición, con el mismo código de B. La huella y la reproducción en C se verifican de nuevo con las pruebas del encargo.

En las carpetas hermanas `cruce-5` y `cruce-6` se conservan las dos pruebas de #0077. Cada pareja se repitió dos veces en una instancia desechable propia con las dos esperas por PID. En cada instancia el contador pasó de 0 a 2. En las cuatro ejecuciones, rc 1, se guardó una asignación o selección, la revocación dio error técnico y quedaron vínculo e intento. Para la selección se probó la clave ajena con el SQL de alta bajo `conExpediente` y datos sintéticos. No se llamó a ningún proveedor. Quedaron cero esquemas de prueba antes de retirar cada instancia.

## Archivos que puedes tocar

`web/lib/cuenta/oidc.ts`, `web/lib/cuenta/sso.ts`, `web/migraciones/029_e_sso.sql`, `web/pruebas/cuenta-oidc.test.ts`, `web/pruebas/cuenta-sso.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `web/pruebas/cuenta-sso.test.ts` cubre `web/lib/cuenta/sso.ts` y `web/migraciones/029_e_sso.sql`. Usa PostgreSQL real en el esquema aleatorio propio de `web/pruebas/aislamiento.ts:7-36`. Reutiliza `datos`, `emitir`, `firmar`, `retirar`, `intentos`, `existe` y el aislamiento de navegadores de B. Importa el `cambiarDespacho` real. Usa datos nuevos por caso, nombre distinto del inicial, sesiones vigentes y solo firmas locales. Ninguna migración directa o cambio de parámetros de PostgreSQL.
- En las cuatro pruebas siguientes usa `pesado`, `intercalar` y `lanzar` (521-569). Limita las barreras de tabla a la inspectora en el esquema propio. Prepara los datos antes de retenerla. Para renombrar toma `LOCK TABLE actividad_despacho IN SHARE MODE`. Para retirar toma `LOCK TABLE miembros IN SHARE MODE`, crea dos cuentas ordenadas por UUID, asigna la menor al miembro y la mayor al titular y emite un intento del miembro antes de la barrera.
- Lanza primero la edición por `cambiarDespacho(titular.persona.id, cambio)`. Usa `{accion:"renombrar",nombre:"Nombre sintético"}` o `{accion:"retirar",miembro:v.persona.id}`. Con `expect.poll`, `pg_stat_clear_snapshot()` y `pg_blocking_pids` identifica el PID de la edición que espera a la inspectora en el `INSERT INTO actividad_despacho` o el `DELETE FROM miembros` correspondiente. Lanza entonces la operación SSO en otra conexión. En **un mismo sondeo** distingue la espera directa por ese PID en `FROM miembros ... FOR UPDATE` de B y en `FROM despachos ... FOR SHARE` de C. Identifica solo la consulta bloqueada y la clase de espera, sin volcar datos. No hagas dos sondeos sucesivos que exijan primero una de las variantes. En C comprueba que SSO aún no ha bloqueado cuentas, por ejemplo observando que ese PID aún no tiene `RowShareLock` concedido en `'cuentas'::regclass` del esquema de la inspectora.
- Registra la espera y deja terminar la transacción inspectora. No esperes el resultado de las dos operaciones bajo la barrera. Recoge **ambas** promesas y el estado después de liberarla, también ante rechazo. Mantén el drenaje de promesas del `finally`. Haz las aserciones del resultado y del orden fuera de la barrera. Así el rojo sobre B debe alcanzar la anomalía de las operaciones, incluso si cambia la víctima del ciclo. Una espera de la propia sonda agotada no reproduce el P2. En C exige la espera por el despacho antes de cuentas y ambas promesas resueltas, sin excepción, en cada caso. Ningún `sleep`, espera fija o reintento de la operación para forzar el orden.

| Edición primero | Operación SSO y datos | Resultado exigido tras liberar |
| --- | --- | --- |
| Renombrar | El titular revoca el vínculo del miembro con un intento | 200 y 204, nombre nuevo, conserva la pertenencia, sin vínculo ni intentos |
| Retirar al miembro | El titular revoca ese vínculo | 200 y 404, sin esa pertenencia, vínculo ni intentos |
| Renombrar | Consumir un intento del propio titular con su firma válida | 200 y `true`, nombre nuevo, vínculo vigente, cero intentos y rechazo al repetir |
| Renombrar | Crear un intento para el propio titular | 200 y nonce canónico, nombre nuevo, vínculo vigente y una única huella correspondiente |

- Comprueba una sola actividad de la edición con su actor, el estado del titular y que otro despacho con cuentas independientes conserva nombre, pertenencias, vínculo, intentos y actividad. En la espera del mismo despacho, comprueba que la fila de ese otro despacho sigue libre para editar. Usa en la prueba una transacción independiente con `SELECT id FROM despachos WHERE id=$1 FOR UPDATE NOWAIT` para esa otra fila, exige una fila y libera. No escribas en las tablas retenidas por la inspectora. No imprimas el nonce ni la prueba.
- Prueba el orden inverso con datos nuevos y sin barrera de tabla. La inspectora retiene por huella con `FOR UPDATE` un intento pendiente del miembro. Lanza la revocación del titular, confirma por PID que espera en `intentos_sso` y, antes de lanzar el renombrado, exige que una transacción independiente con `SELECT id FROM despachos WHERE id=$1 FOR UPDATE NOWAIT` sobre el propio despacho falle con `55P03`. Comprueba en otra que la fila ajena está libre. La espera en el JOIN por sí sola puede deberse al titular. Lanza entonces el renombrado. Observa que `propio` espera por el PID de revocación en su lectura de `despachos` con `FOR UPDATE OF d, m`. Libera el intento, recoge ambas resoluciones y exige 204 y 200, nombre nuevo, una actividad, pertenencia conservada, vínculo e intento ausentes. Comprueba también durante esta espera que la fila de otro despacho sigue libre para edición. Mantén los casos de 570-624 en los que dos operaciones SSO del mismo despacho deben poder compartir el bloqueo del despacho y llegar a contender por las cuentas. En 602, 611, 708, 813 y 833 adapta las esperas a `FOR NO KEY UPDATE` sobre cuentas, miembros o sesiones para C. Durante el rojo sobre B permite reconocer también `FOR UPDATE` en un único sondeo. En verde exige el modo de C.
- Cruce con el alta de expediente (#0076). En tres casos separados usa `crearExpediente` real con `titular.persona`, nombre sintético y sin turno. En el caso de consumo prepara antes el intento y la firma del titular. En el de revocación prepara un intento del miembro. Con `pesado` e `intercalar`, la inspectora retiene `LOCK TABLE expedientes IN SHARE MODE`. Lanza el alta y observa su PID esperando ese bloqueo en `INSERT INTO expedientes`. Lanza la creación del intento del titular, el consumo del titular o la revocación del vínculo del miembro por ese titular. Identifica el segundo PID esperando al primero en `FROM miembros ... FOR UPDATE` en B y `FROM miembros ... FOR NO KEY UPDATE` en C. Distingue ambas variantes en el mismo sondeo. Libera antes de esperar resultados y drena ambas promesas incluso ante rechazo. En B registra el desenlace sin exigir una víctima concreta. En C exige ambas promesas resueltas, el alta correspondiente y una sola carpeta del titular en ese despacho, sin efectos ajenos. Para crear, nonce canónico y una única huella correspondiente. Para consumir, `true`, intento ausente y repetición rechazada. Para revocar, 204, sin vínculo ni intento y con pertenencia intacta. Conserva los demás vínculos de cada caso.
- Prueba las dos claves adicionales de #0077 en casos separados. Crea una carpeta privada con el titular y un intento del miembro. En ambos usa `pesado` e `intercalar`. Observa primero por PID la barrera de la inspectora, luego lanza la revocación del vínculo del miembro por el titular y observa la espera en miembros por ese primer PID como en #0076. Libera y drena ambas promesas. En C exige 204 sin vínculo ni intento, con pertenencias y sesión vigentes, además del resultado de la primera operación y sin afectar a otro despacho.
  - Para la asignación elige UUID del miembro menor que el del titular. Retén `LOCK TABLE asignaciones IN SHARE MODE`. Lanza `modificarExpediente` del titular con `{accion:"compartir",compartido:true,miembros:[v.persona.id]}` y observa su espera en `DELETE FROM asignaciones`. Exige carpeta compartida y una sola asignación a ese miembro.
  - Para la selección, retén `LOCK TABLE selecciones_cliente IN SHARE MODE`. Lanza `conExpediente` real con el titular y el SQL parametrizado del alta de `web/lib/clientes/seleccion.ts:51-59`. Usa su misma sesión sintética y huella aleatoria para la selección. Observa la espera en `INSERT INTO selecciones_cliente` y exige una alta en la carpeta y sesión correctas. Solo se ensaya la relación de BD, sin contactos ni proveedor.
- Tras reproducir los cruces, prueba desaparición y revalidación. Con despacho sintético sin actividad y destino localizado, retén su fila con `FOR UPDATE` desde la inspectora. Observa la espera SSO, elimina en la inspectora las dependencias propias de esa prueba y el despacho y confirma. Exige ausencia al crear, `false` al consumir y 404 al revocar con sesión vigente, en casos separados. Si durante la espera se retira la sesión del actor, exige 401 también con destino ya ausente. Conserva los casos de sesión y titularidad perdidas, despacho ajeno, plazo transcurrido, miembros retirados, sesión inexistente y vínculo ya revocado. Ningún efecto ajeno.
- En la prueba de 755-799 la pausa actual sobre el despacho impediría llegar al borrado. Muévela a una tabla ordinaria auxiliar del esquema de prueba con una única fila, visible desde las dos conexiones. La inspectora retiene esa fila y el disparador `BEFORE DELETE` de intentos espera por ella con `FOR UPDATE` y devuelve `OLD` al continuar. Observa por PID el `DELETE FROM intentos_sso` ya iniciado antes de expirar la firma. Mantén las comparaciones de 775-790 con `clock_timestamp()` hasta su vencimiento y libera. Debe resolver `false` con cero intentos. Retira disparador, función y tabla en `finally`, sin alterar la migración.
- Conserva las garantías de B (`web/pruebas/cuenta-sso.test.ts:841-919`), marca con control confirmado, error técnico sin causa y reversión del borrado omitido con firma válida y con null, posterior consumo único y rechazo ordinario que sí consume. Mantén los controles de COMMIT diferido, integridad, unicidad, cascada y migración repetible. `web/pruebas/cuenta-oidc.test.ts` cubre `web/lib/cuenta/oidc.ts` con `jose` real, clave fijada, verificación sin red, índice independiente, confianza, identidad y plazos.

Desde la raíz del worktree, una orden pesada cada vez. Hasta cinco minutos por orden, salidas grandes a `tmp_codex/salidas/`. Ejecuta la primera en rojo y en verde, después el resto sobre los bytes finales de C. Conserva los tiempos y concurrencia comprobados en `REVISION.md:77-82` de B.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-oidc.test.ts pruebas/cuenta-sso.test.ts pruebas/migraciones.test.ts pruebas/identidades.test.ts pruebas/cuenta-despacho.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/oidc.ts --timeoutMS 15000 --concurrency 3
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/sso.ts --timeoutMS 15000 --concurrency 3
```

- Conserva antes de repetir cada nuevo `web/reports/mutation/mutation.json` en `tmp_codex/salidas/` con nombres propios por fuente, tramo e intento. Comprueba ruta única exacta, fuente idéntica por bytes, estados y mutantes únicos por ruta, posición inicial y final, mutador y sustitución. Informa los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`. Cotejé los JSON de B en `tmp_codex/salidas/coord-ssob-aislado/`. OIDC 95/98 y SSO 124/134, sin agotados ni falta de cobertura. En B, coordinación obtuvo 120/120 en la focal y 632/632 en la suite (`REVISION.md:73-82`). Son antecedentes. C requiere medición nueva.
- Si una fuente no cabe, registra el intento incompleto. Para `archivo` igual a `lib/cuenta/oidc.ts` o `lib/cuenta/sso.ts` obtén `awk 'END { print NR }' "web/$archivo"`. Divide desde la línea 1 hasta la última en tramos inclusivos contiguos y disjuntos por funciones completas con tipos, auxiliares y módulo. Usa `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate "${archivo}:${desde}-${hasta}" --timeoutMS 15000 --concurrency 3`. Verifica límites, que no haya huecos, solapes o duplicados y que los informes cubran la misma fuente final. Suma por fuente los estados del último informe completo de cada tramo, sin promediar ni mezclar intentos. Si una función no cabe o falla el cotejo, informa del bloqueo.
- Calcula por fuente `100 × Killed / (Killed + Survived + NoCoverage)` y contrasta incluyendo los agotados solo en el denominador. Ningún agotado se acredita como eliminado. Contrasta los esquemas antes y después y la limpieza tras cada corte. No elimines esquemas de autoría incierta o ajenos. Nunca uses un informe vacío, antiguo o parcial como prueba de cobertura total.

## Aceptación

- Los cuatro cruces con edición primero, el inverso, los tres con alta de expediente y los dos de asignación y selección acreditan por PID el orden de C y terminan sin interbloqueos, sin error técnico y con todos los resultados y efectos exigidos. La prueba de vencimiento sigue llegando al borrado después de verificar la firma. Se conservan las garantías de reversión, aislamiento y consumo único.
- Tras los rojos, todas las órdenes finales a cero, o los tramos completos previstos. Ambas fuentes con datos puntuables y ≥ 85 % de mutación por archivo sin aprovechar agotados (Plan 8:21,46-51 y `web/stryker.config.json:14-28`). En RESULTADO explica los ciclos de #0075, #0076 y #0077 y su corrección, esperas, resultados, estado final, diferencias frente a B, rc, tiempos, omisiones, informes, limpieza y pendientes. Distingue las mediciones de C de las de coordinación sobre B. P1-SSO sigue abierta.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
