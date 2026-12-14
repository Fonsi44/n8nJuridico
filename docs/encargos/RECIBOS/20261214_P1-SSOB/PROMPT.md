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

# P1-SSOB · Revertir el consumo SSO si el borrado del intento bloqueado no devuelve fila

Complejidad: alta (reparación transaccional sobre la entrega acumulada con OIDC local)
Carril: E
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Dictamen NO de coordinación y revisión independiente, un P2 comunicado en `tmp_codex/mesa/respuestas/20261214-085121-P1-SSO.md` del principal. Continúa en `sso-vinculo`. Lee el recibo de A que facilita coordinación, `docs/encargos/RECIBOS/20261214_P1-SSO/`, especialmente `ENCARGO.md:9-23,58-81`, `RESULTADO.md:27-36,57-89` y `REVISION.md` registrada en 6723ff2 tras el contraste de mutaciones. Los números de línea del código corresponden al acumulado de A.
- Plan 8, `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:19-25,46-51,94-95`, `docs/empresa/plan-de-empresa.md:171,461-463,475-477,633` y D3, D7, D22, D27, D34 y D35 en `docs/DECISIONES.md`. Desde el principal, `pjm search "P1-SSO"` (evt_c1ea7a03188d467eb2fd y evt_b73d46fef0334074afe8) y `docs/conocimiento/paginas/trampas-encargos.md:14-18,43-52`. Antes de tocar código lee las guías instaladas en `web/node_modules/next/dist/docs/app/api-reference/functions/cookies.md` y `web/node_modules/next/dist/docs/app/guides/testing/vitest.md`.
- Los pasos 6 y 7 de A exigen consumo efectivo o error técnico. En `web/lib/cuenta/sso.ts:91-112` la búsqueda inicial solo localiza. Tras los bloqueos, se comprueba la existencia del intento. En 116-130 se agrupan el borrado sin fila y el rechazo de la prueba bajo `return false`. `web/lib/bd/conexion.ts:47-65` confirma toda resolución del callback, incluido false. El error lanzado dentro de la transacción sí revierte. `web/pruebas/cuenta-sso.test.ts:869-882` exige hoy ese resultado incorrecto.
- PENDIENTE DEL COORDINADOR: confirmar el ordinal 029 al integrar y mantener P1-SSO abierta para el flujo de autorización, alta y rotación verificables, integración con G-MFA, sesiones limitadas al despacho, retirada de retos y sesiones, registro de accesos y prueba de extremo a extremo. PENDIENTE DEL PROPIETARIO: proveedor y cuentas, configuración real, custodia de claves y gasto. Sin acceso real, red externa, proveedor remoto, datos privados, instalaciones ni cambios en la configuración, ganchos o puertas.

## Lo que hay que hacer

1. Coteja el acumulado antes de editar. TDD en español, TypeScript estricto sin `any`. Mantén las cinco rutas y el resto de garantías de A. La diferencia respecto de A debe limitarse a `web/pruebas/cuenta-sso.test.ts` y `web/lib/cuenta/sso.ts` además del resultado. Si la base efectiva ha cambiado, comprueba los bytes y explica el cambio. No borres trabajo anterior ni prepares el índice.
2. Primero sustituye la expectativa equivocada de la prueba de 869-882 por los dos casos de Tests. Comprueba en PostgreSQL el rojo en ambas entradas, con un intento distinto por caso. Conserva el desencadenante real de la incidencia. Un fallo de entorno o de preparación por sí solo no reproduce el P2.
3. En `consumir` conserva el `false` de 105, 107 y 112 si no se localiza el destino, no hay vínculo tras comprobar la autorización o ya falta el intento al intentar bloquearlo. Nunca consumas un intento ajeno ni otro intento del mismo vínculo. Conserva el orden de bloqueos de 20-38 y del paso 6 de A, cuentas, sesión del actor cuando proceda, pertenencias, vínculo e intento, con orden estable por clave dentro de cada clase.
4. Si el intento ya está bloqueado, mantén la verificación local de `verificarConPlazo` y el único `DELETE ... RETURNING i.vence` condicionado por la huella, el vínculo y el despacho de 122-129. Al recibir ese resultado, comprueba primero que se ha devuelto la fila. Si falta, lanza `fallo()` dentro de la transacción, antes de consultar la validez o el índice de la prueba. La huella es clave primaria en `web/migraciones/029_e_sso.sql:10-14`. La ausencia tras el bloqueo es un fallo de escritura aun con entrada nula. No compruebes antes la prueba para evitar el borrado. No reintentes ni hagas una segunda búsqueda para suplir la falta de fila.
5. Con la fila devuelta, conserva el rechazo ordinario de una prueba nula, inválida, de otro índice o fuera de plazo. Devuelve `false` confirmando el consumo. Mantén el reloj de PostgreSQL, la nueva lectura tras verificar y borrar, el límite exclusivo de caducidad y la ventana del token de 131-133. Solo devuelve `true` después de confirmar el consumo correcto. Mantén la captura privada de la confianza y la validación canónica del nonce en `comprobarIntentoSso(confianza: ConfianzaOidc, nonce: string, entrada: unknown): Promise<boolean>`.
6. Deja que `transaccion` revierta y que el límite externo de 143-147 convierta el error al de 15-16, `new Error("No se pudo completar la operación de identidad.")`, sin causa, datos de consulta ni metadatos. Mantén la misma política ante fallos de escritura y de COMMIT en creación y revocación (`sso.ts:63-73,201-234`). Sin registros generales, capturas ni salidas con nombres, correo, cookies, tokens, nonces, huellas personales, claves, sujetos o parámetros de conexión.
7. Conserva las garantías de `web/lib/cuenta/oidc.ts:44-78,120-166`, la firma y clave fijadas localmente y la pertenencia exacta. No alteres migraciones ni accesos existentes. El resultado solo comprueba el vínculo en ese instante. No genera ni revoca sesiones personales, no entrega permisos, no omite MFA ni registra identidades por correo. Sin rutas, botones, altas, retos, cookies ni credenciales nuevas.

## Comprobación previa

La base efectiva de B es `6723ff24bb04851da69f25c0b355cc322e42eb6e`. Coordinación avanzó por fast-forward para incluir el dictamen de A. `git diff --name-status f224bb5..6723ff2 -- src eval tests web` queda vacío y el parche del índice sigue dando exactamente el SHA-256 de A. Las siguientes comprobaciones corresponden al estado previo a ese avance.

En el principal, `shasum -a 256 docs/encargos/RECIBOS/20261214_P1-SSO/codex.diff` y en `/Users/fonsi/Documents/n8nJuridico-wt-sso-vinculo`, `git diff --cached --binary | shasum -a 256`, dieron `e4646ed2391fa2b4be1fcc4ecf49b31f12484a762537d9627fcb35b6ceece9f8`. `git rev-parse HEAD` dio `f224bb5bdbdc9be9f4006a722347dfe766b68d7f`, `git diff --cached --name-status` dio las cinco altas y `git diff --name-status` quedó vacío.

Ejecuté desde `web/` sobre A esta sonda diagnóstica en memoria. Emplea firma efímera real y las funciones de A. Solo simula las respuestas del cliente SQL para observar la orden de cierre. No abre conexiones. No la añadas a los tests ni la uses para acreditar PostgreSQL.

```sh
env -i PATH="$PATH" NODE_ENV=test TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent WEB_ESQUEMA_PRUEBA=web_prueba_000000000000000000000000 node --import tsx --input-type=module <<'JS'
import {randomUUID,randomBytes} from 'node:crypto'
import {generateKeyPair,SignJWT} from 'jose'
import {comprobarIntentoSso} from './lib/cuenta/sso.ts'
import {indiceSso,verificarOidc} from './lib/cuenta/oidc.ts'
const par=await generateKeyPair('RS256')
const c={despachoId:randomUUID(),emisor:'https://id.example.test/',clienteId:randomUUID(),kid:'uno',clavePublica:par.publicKey,claveIndice:randomBytes(32)}
const v={id:randomUUID(),despacho_id:c.despachoId,cuenta_id:randomUUID()}
const sub=randomUUID(), nonce=randomBytes(32).toString('base64url'), indice=await indiceSso(c,sub)
const t=await new SignJWT({iss:c.emisor,aud:c.clienteId,sub,nonce}).setProtectedHeader({alg:'RS256',kid:c.kid}).setIssuedAt().setExpirationTime('5m').sign(par.privateKey)
if(await verificarOidc(c,t,nonce,new Date())!==indice)throw Error('Control inválido')
let fallos=0
for (const [caso,valida,esperado,fin] of [['omitido',true,'tecnico','ROLLBACK'],['omitido',false,'tecnico','ROLLBACK'],['ausente',true,false,'COMMIT'],['efectivo',false,false,'COMMIT'],['efectivo',true,true,'COMMIT']]) {
 let cierre='',borrados=0,liberado=false,inesperado=false
 const r=(...rows)=>({rows,rowCount:rows.length})
 globalThis.poolCotejo={async connect(){return {release(){liberado=true},async query(q) {
 if(q.startsWith('SELECT current_database()'))return r({propia:true})
 if(q==='BEGIN'||q.includes('set_config'))return r()
 if(q.includes('current_schema()'))return r({nombre:process.env.WEB_ESQUEMA_PRUEBA})
 if(q==='COMMIT'||q==='ROLLBACK'){cierre=q;return r()}
 if(q.includes('JOIN intentos_sso'))return r(v)
 if(q.includes('FROM cuentas')||q.includes('FROM miembros'))return r(v)
 if(q.startsWith('SELECT indice'))return r({indice})
 if(q.startsWith('SELECT huella FROM intentos_sso'))return caso==='ausente'?r():r({})
 if(q.startsWith('SELECT clock_timestamp()'))return r({ahora:new Date()})
 if(q.startsWith('DELETE FROM intentos_sso')){borrados++;return caso==='omitido'?r():r({vence:new Date(Date.now()+300000)})}
 inesperado=true;throw Error('Consulta fuera del diagnóstico')
 }}}}
 const resultado=await comprobarIntentoSso(c,nonce,valida?t:null).catch(e=>e instanceof Error && e.message==='No se pudo completar la operación de identidad.' && !('cause' in e)?'tecnico':'otro')
 delete globalThis.poolCotejo
 console.log({caso,valida,resultado,cierre,borrados,liberado,inesperado})
 if(resultado!==esperado||cierre!==fin||borrados!==(caso==='ausente'?0:1)||!liberado||inesperado) fallos++
}
console.log('discrepancias',fallos)
if(fallos)process.exitCode=1
JS
```

Rc 1, dos discrepancias. Con borrado omitido, tanto firma válida como entrada nula dieron `false`, un borrado solicitado y `COMMIT`. Con intento ausente observé `false` sin borrado. Con borrado efectivo, `false` para la nula y `true` para la firma válida. Los tres controles confirmaron. Se liberó el cliente en los cinco casos, sin consulta inesperada.

Por separado revisé el caso de coordinación en PostgreSQL 17 efímero, `tmp_codex/salidas/coord-sso-aislado-1/extra.ts:1-16`, `borrado.log:5-19,38-39` y `rc.txt:1` del worktree. Dio rc 1, 25 aprobadas y 2 fallidas. Las dos observaron `false` en vez de error técnico, un intento pendiente y éxito al retirar el disparador. No modifiques esos artefactos.

## Archivos que puedes tocar

`web/lib/cuenta/oidc.ts`, `web/lib/cuenta/sso.ts`, `web/migraciones/029_e_sso.sql`, `web/pruebas/cuenta-oidc.test.ts`, `web/pruebas/cuenta-sso.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `web/pruebas/cuenta-sso.test.ts` cubre `web/lib/cuenta/sso.ts` y `web/migraciones/029_e_sso.sql` con PostgreSQL real. Reutiliza `aleatorio`, `prepararEsquema`, `afterAll` (`web/pruebas/aislamiento.ts:7-36`) y las funciones de 30-55,75-132 y 841-867 de la prueba. Solo el esquema aleatorio propio `web_prueba_*`, firmas efímeras reales y datos ficticios. Mantén migración repetible, claves, unicidad, cascada y aislamiento. Ninguna migración directa contra datos de trabajo.
- Usa dos casos independientes con `test.each([true, false])`, `pesado` y datos nuevos. Para cada uno obtén `miembro: v` de `datos()`, emite `n` con `emitir(v)` y firma `t` con `firmar(v,n)`. Dentro de `omitir("intentos_sso", "DELETE", ...)` exige `await errorTecnico(comprobarIntentoSso(v.c, n, valida ? t : null))` y un único intento de ese vínculo. Al retirar el disparador comprueba con la misma firma válida, también para el caso de entrada nula, `true`, cero intentos y `false` al repetir, todavía cero. Evita cualquier aserción que pudiera imprimir la firma o el nonce.
- Demuestra la reversión de la escritura. Un disparador que devuelve `NULL` deja el intento incluso si se confirma. En este par de casos, antes de devolver `NULL`, haz que el disparador inserte una marca sin datos de identidad en una tabla auxiliar ordinaria del esquema de prueba, creada solo por la prueba. Comprueba el control con un `DELETE` deliberado sobre el intento de la prueba en otra transacción confirmada, bajo el mismo disparador. Debe quedar una marca y el intento. Vacía la marca antes de invocar el código. Tras el error técnico, consulta en una nueva transacción y exige cero marcas y un intento. Comprueba que la promesa se rechaza, con el mensaje exacto y sin `cause`. El `.catch(e => e)` del auxiliar de A en 860-866 no distingue un Error resuelto de uno rechazado. En estos dos casos comprueba expresamente el canal de rechazo en `errorTecnico` con `.then(() => false, e => ...)` y aserción booleana o equivalente, sin exponer los datos ni volver a ejecutar la operación. Mantén todas las exigencias anteriores para creación y revocación. No uses una tabla temporal de conexión ni una secuencia como prueba de reversión. Retira disparador, función y tabla en `finally`. No cambies los casos de creación ni revocación ni escribas fuera del esquema. Conserva el disparador de esos dos controles. Si añades una función auxiliar de marca, su nombre y ámbito deben ser propios de los dos casos de consumo.
- Sin disparador, en un intento nuevo de ese mismo tipo, una entrada `null` debe resolver `false`, dejar cero intentos y rechazar la posterior firma válida del mismo nonce. Conserva los casos de prueba inválida y de intento ya ausente de 344-394 y 927-945. Preserva el consumo concurrente único, las esperas controladas por bloqueos, vencimiento durante el borrado, pertenencia retirada, intento ajeno intacto, revocación acotada, fallos de escritura y el fallo diferido de COMMIT de 502-546. Mantén los códigos 401, 404 y 204 de revocación.
- `web/pruebas/cuenta-oidc.test.ts` sigue cubriendo `web/lib/cuenta/oidc.ts` con `jose` real, límites, índice independiente y casos de cambio de clave con igual kid, ventana, emisor, audiencia, firma y nonce. Conserva las garantías de ausencia de red y la separación de cuentas y despachos. Sin sustituir criptografía o BD por dobles en las pruebas.

Desde la raíz del worktree, una orden pesada cada vez, hasta cinco minutos por orden y salidas largas en `tmp_codex/salidas/`. Ejecuta la primera sobre A con las expectativas corregidas y repítela tras el cambio. Luego ejecuta las demás sobre los bytes finales de B.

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

- A dio 118/118 en la focal y 630/630 en la suite en el entorno ordinario de coordinación (dictamen 085121). En el lanzador de A fallaron ocho de la suite por SASL en la conexión BOE de sustitución (`RESULTADO.md:57-62`). Esas cifras no fijan los recuentos de B. Si se reproduce, informa de la suite incompleta, identifica las pruebas y continúa las comprobaciones independientes. No cambies conexiones, leas archivos de entorno, sustituyas datos ni relajes pruebas. La repetición de coordinación sobre A no acredita B.
- Guarda antes de cada nueva orden el informe fresco `web/reports/mutation/mutation.json` en `tmp_codex/salidas/` con nombres propios de B por fuente e intento. Compara ruta única, bytes con la fuente final, estados y unicidad por posición inicial y final, mutador y sustitución. Informa cada repetición y clasifica agotados, supervivientes, falta de cobertura y errores por separado. Sin acumulación entre intentos. Un informe vacío, parcial o de otra versión no acredita el archivo.
- Cotejé los JSON de A en `tmp_codex/salidas/`, `oidc3.json` y `sso3.json` frente a `coord-sso-aislado-1/oidc.json` y `coord-sso-aislado-1/sso.json`. Cada uno contiene solo su fuente, idéntica en ambas pasadas. OIDC dio 95 eliminados, 3 vivos y 31 errores de compilación en ambas. SSO pasó de 122 eliminados, 11 vivos y 48 errores de compilación a 118 eliminados, 1 vivo, 48 errores de compilación y 14 agotados. Esos 14 eran 10 vivos y 4 eliminados en la ejecución del autor. La repetición de coordinación sobre la misma fuente en `coord-sso-aislado-2/sso.json` con `--timeoutMS 15000 --concurrency 3` dio exactamente los mismos estados que `sso3.json` del autor y cero esquemas residuales. Esos parámetros dan tiempo a las operaciones reales de PostgreSQL y limitan las ejecuciones en paralelo. Se conserva el corte por archivo, sin cambiar la configuración. Contrasta los agotados por ubicación y sustitución cuando haya repeticiones. Coteja también el antiguo superviviente 73 en `sso.ts:112` por instrucción, ubicación, mutador y sustitución. Al separar el caso ausente del fallo de escritura revisa si ahora se detecta. Informa `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste con los agotados añadidos solo al denominador. Nunca los acredites como eliminados.

## Aceptación

- Los dos rojos alcanzan el borrado omitido y pasan al separar el fallo técnico de los rechazos ordinarios. Reversión observada, intento reutilizable una sola vez tras retirar el disparador, entrada inválida consumida en condiciones normales y ausencia antes del bloqueo tratada como rechazo. Sin cambios en los demás accesos o en la confianza.
- Tras el rojo, todas las órdenes a cero. Ambas fuentes con datos puntuables y ≥ 85 % de mutación por archivo sin aprovechar agotados (Plan 8:21,46-51 y `web/stryker.config.json:14-28`). Documenta en RESULTADO lo verificado en B, límites, rc, tiempos, omisiones, informes, limpieza, diferencias frente a A y pendientes de rotación, revinculación y sesiones. Distingue las comprobaciones del ejecutor de las de coordinación. P1-SSO sigue abierta.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
