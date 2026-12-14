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

# G-MFA-MULTI · Recuperar el segundo factor de una cuenta que pertenece a varios despachos

Complejidad: muy alta (autorización por cuenta, pruebas concurrentes en Postgres y límites del soporte)
Carril: E
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Base `584f682`. La comprobación previa se registró sobre `35e587e`. Se han cotejado las dos bases sin cambios en web, plan y diseño de esta tarjeta. Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:82-94` y `herramientas/tarjetas.json:114`. Lee la especificación `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-246`, D7, D22, D33 y D35 de `docs/DECISIONES.md` y `docs/conocimiento/paginas/trampas-encargos.md`. El acceso de soporte es excepcional, autorizado, temporal y registrado (`docs/empresa/plan-de-empresa.md:396,491`). Solo cuentas sintéticas.
- `pjm search "segundo factor"`, decisión `evt_821ad31b8c0f42e3a672`. TOTP, diez códigos de un solo uso conservados como huellas y restablecimiento por el titular anotado en actividad. El plan mantiene el 403 si hay otra pertenencia. `rg -i 'G-MFA-MULTI|varios despachos' docs/` y `pjm search "G-MFA-MULTI"` (`evt_09596e516aa649409863`) remiten a `docs/encargos/RECIBOS/20261214_G-MFA-REINSCRIPCION/REVISION.md:49-57`. Quedaron sin distinguir las dos lecturas de pertenencia, el bloqueo del factor y una consulta sin sesión previa.
- `web/migraciones/001_cuentas_y_consultas.sql:20-28` permite varias pertenencias. El factor y sus códigos pertenecen a la cuenta y se comparten entre sus pertenencias. `web/lib/cuenta/recuperacion.ts:10-47,51-99`, `web/lib/cuenta/mfa.ts:17-31,67-102,112-135,153-163,177-215,237-263` y `web/lib/cuenta/sesion.ts:35-60` ya separan acceso, renovación y sustitución. `web/app/api/cuenta/mfa/route.ts:5-15` y `web/app/api/cuenta/mfa/restablecer/route.ts:7-22` son las vías de servidor. Ningún despacho adquiere autoridad sobre la cuenta en los demás.
- PENDIENTE DEL PROPIETARIO: si se pierden TOTP y todos los códigos, determinar si se permitirá recuperación asistida, con qué prueba de identidad, autorización y registro. No habilites esa vía, ni la des por resuelta. El coordinador aceptó el 14/12 documentar y probar por separado el procedimiento ya autorizado, incluidas las denegaciones. La pantalla y los recorridos siguen en sus propias tarjetas.

## Lo que hay que hacer

1. Empieza por las pruebas en los dos archivos existentes. Usa los POST reales, el esquema aleatorio de `web/pruebas/aislamiento.ts:7-36`, las cookies de prueba y los ayudantes de `web/pruebas/cuenta-recuperacion.test.ts:15-109,351-388,538-583,678-685`. Sin simular Postgres, consultas ni resultados. Prepara un titular de A y una cuenta miembro de A, con otra pertenencia en B. Repite con rol `miembro` y `titular` en B, respetando la unicidad del titular. Cuando sea miembro de ambos, prueba cada titular con su sesión separada. No imprimas datos sensibles, tampoco al fallar una comparación. Compara los valores en memoria con `isDeepStrictEqual` y comprueba el booleano. En los pasos 1–3 separa los navegadores. El archivo usa un solo `Map` de cookies (líneas 15-22). Antes de alternar, guarda una copia independiente por titular, por el afectado y por su otro navegador. Limpia y repuebla el mapa con la copia que corresponda sin cambiar su referencia. Al terminar cada petición guarda también los cambios, incluidos reto, sesión y borrados, y restaura el navegador anterior en `finally`. No solapes cambios de navegador con peticiones pendientes. El intento del titular no debe sustituir el reto de quien se reinscribe.
2. En `cuenta-recuperacion.test.ts` acredita el procedimiento desde un reto de primer factor vigente de la cuenta afectada. `{accion:"recuperar",codigo}` con un código disponible abre una sesión, consume solo ese código y conserva el factor. `{accion:"regenerar",codigo}` con TOTP válido cambia todo el lote y conserva el factor y la sesión de otro navegador. Para reemplazar el factor usa un reto nuevo, `{accion:"reinscribir",codigo}` con TOTP válido o código disponible y después `{accion:"confirmar",codigo}` con TOTP de la nueva semilla. Cubre ambas vías. Al iniciar se consume la prueba, se eliminan los otros retos de la cuenta y se devuelve solo `{modo:"reinscribir",semilla}`, sin emitir sesión. Comprueba que se conserva el reto usado para la reinscripción, necesario para confirmarla (`web/lib/cuenta/mfa.ts:196-199`). Al abandonar queda consumida la prueba y se conservan el factor y las otras sesiones. Al confirmar se sustituye el factor, se invalidan los retos que queden, las sesiones previas y el lote anterior y se entrega un lote nuevo de diez junto con la identidad (`mfa.ts:205-214,251-262`). Prueba uso único y aislamiento de las demás cuentas. Compara todas las filas de pertenencia y actividad de A y B antes y después. No incluyas despacho en la petición.

   - Prueba el último código en dos cuentas sintéticas independientes, sin TOTP disponible para el usuario. En cada una consume nueve códigos mediante `usarCodigoRecuperacion` en la transacción de prueba y constata que queda uno de los diez. En la primera usa ese último directamente para `reinscribir`. Verifica consumo, confirmación con el TOTP nuevo, lote nuevo y rechazo del anterior. En la segunda usa el último para `recuperar`. Entra y comprueba que no quedan códigos disponibles. Con la sesión sola, sin reto, `reinscribir` da 401. Con nuevo primer factor y el mismo código gastado también da 401, sin semilla pendiente, lote nuevo ni sustitución del factor. Ten en cuenta el incremento del contador de fallos del segundo rechazo (`mfa.ts:166-173,192-199`). No reutilices el estado del caso positivo.
   - Añade a la repetición secuencial de `web/pruebas/cuenta-recuperacion.test.ts:595-619` una regeneración concurrente. Prepara un único reto del afectado sin sesión en su navegador y una única sesión vigente en el otro. Calcula un TOTP válido con el reloj de la BD (líneas 538-548,580-583 y `web/lib/cuenta/totp.ts:37-52`). Retén la cuenta con `FOR UPDATE` como en el paso 4. Lanza ambos `regenerar(codigo)` con el mismo reto y TOTP antes de soltarla. Constata la espera real acotada, libera y recoge ambas promesas, con `Promise.allSettled` en `finally`. Exige estados ordenados `[200,401]`. Solo el 200 entrega diez códigos distintos, cuyas huellas coinciden exactamente con las diez nuevas filas sin usar. Comprueba que desaparece el lote anterior y el reto, que se conserva la semilla confirmada y avanza el intervalo una sola vez. Consulta en la BD el paso de una a dos sesiones, la anterior del otro navegador y una nueva. Nunca deduzcas el número de éxitos de la cookie compartida por los intentos. Verifica que ese otro navegador conserva su acceso y que cuentas ajenas, pertenencias y actividad no cambian. No imprimas códigos, cookies, claves, semillas ni huellas en ninguna aserción.
3. En esos casos manda también `POST /api/cuenta/mfa/restablecer` con `{miembroId}` desde la sesión del titular de A. Exige 403 y solo `{message:"No se puede restablecer desde aquí. Contacte con soporte."}`, incluso durante la sustitución. Restaura el estado exacto del navegador del afectado según el paso 1 y comprueba que se puede completar el reto original tras el rechazo. Conserva el 403 propio, el 403 de actor sin titularidad única, el 404 idéntico para ajeno e inexistente y el control positivo de un único despacho con una sola actividad (`cuenta-recuperacion.test.ts:390-505`). Sin prueba válida, ni una sesión anterior ni el primer factor ni el titular permiten sustituir el factor. Conserva 400 para campos adicionales, 401 sin reto y `private, no-store`. No sugieras retirar membresías para sortear el 403.
4. Distingue las lecturas de `recuperacion.ts:66-80`. Si el miembro ya es ajeno al consultar el destino, devuelve 404 sin consultar ni bloquear el conjunto de sus membresías. Obsérvalo con `vi.spyOn(c,"query")` sobre el cliente real dentro de `transaccion`, sin sustituir el método, contando solo el tipo de consulta y sin registrar parámetros. Añade el control positivo de relectura. Para el segundo caso, bloquea solo la cuenta destino en otra transacción con `SELECT id FROM cuentas WHERE id=$1 FOR UPDATE`. Lanza el restablecimiento cuando la cuenta todavía está en A y B. Constata que la consulta de destino está esperando por ese bloqueo, elimina la pertenencia a A en la transacción que mantiene el bloqueo y confirma. La lectura nueva ve únicamente B. Exige el mismo 404, sin borrado ni actividad en ninguno de los dos, permaneciendo B intacto. Es una intercalación controlada en la BD de prueba, sin atribuirla al PATCH de producción, que también bloquea el despacho (`web/lib/cuenta/despacho.ts:29-37,99-120`). Conserva el caso inverso de incorporación a B durante la espera.
5. En `cuenta-mfa.test.ts` aísla `mfa.ts:68`. Con factor confirmado, reto válido, `ventana_inicio` nula y sin alta pendiente, retén solo la fila de `factores_mfa` con `FOR UPDATE` en otra transacción. Lanza `preparar()`, acredita la espera de la consulta de bloqueo del factor y al liberar exige 200 con `{modo:"verificar"}`. No bloquees la cuenta ni fuerces una actualización de ventana. Para `mfa.ts:94` observa las consultas del cliente real entregado al callback de `iniciarReto` hasta que se resuelva su promesa. Sin cookie de sesión anterior debe haber cero borrados en `sesiones`. Con una sesión válida en ese navegador debe haber uno dirigido a su huella y debe sobrevivir la de otro navegador. En los pasos 4 y 5 registra solo el tipo de consulta, sin guardar SQL, valores, argumentos, cookies ni huellas en los resultados. Para el destino del borrado comprueba el efecto en la BD. En `finally` limpia el historial de cada espía con `mockClear()` y restáuralo con `mockRestore()` incluso si falla el caso. Reutiliza `web/pruebas/cuenta-mfa.test.ts:19-43,55-88,542-556,586-596`.
6. Con lo comprobado escribe `docs/evidencia/2026-12-14-recuperacion-varios-despachos.md` en español. Separa instrucciones para la persona, el titular y soporte. Explica qué usar si conserva TOTP, si solo queda un código y si ha perdido ambos. Distingue entrar una vez de cambiar el factor y cuándo se cierran las sesiones. Si queda un solo código y se quiere sustituir el factor perdido, indica que se use directamente en «reinscribir». «Recuperar» para entrar lo consume y no proporciona otra prueba. No prometas que soporte puede restablecerlo. Para el último supuesto detén el procedimiento, sin solicitar códigos, semillas, documentos ni datos de otros despachos. Expón el límite de inferencia del 403 y la decisión pendiente. Vincula cada afirmación al caso y ruta comprobados, sin prometer una pantalla desplegada. Incluye la fecha de prueba y resultados reales. No añadas vías de acceso, permisos, servicios, configuración ni migraciones.

## Comprobación previa

- En `35e587e`, `test -f docs/evidencia/2026-12-14-recuperacion-varios-despachos.md` dio 1. La guía falta. La revisión de REINSCRIPCION, líneas 49-57, identifica carencias de prueba. No se afirma un defecto reproducido del servidor. Ejecuté desde la raíz esta sonda sobre las funciones actuales.

```sh
TSX_DISABLE_CACHE=1 node --import tsx -e '
const {solicitudMfa}=require("./web/lib/cuenta/mfa.ts")
const {restablecerSegundoFactor}=require("./web/lib/cuenta/recuperacion.ts")
for(const accion of ["recuperar","reinscribir","regenerar"]) for(const n of [6,20]) {
 const p={accion,codigo:"0".repeat(n)}
 console.log(accion,n,solicitudMfa.safeParse(p).success,solicitudMfa.safeParse({...p,despachoId:"A"}).success)
}
;(async()=>{for(const [existe,ids] of [[false,[]],[true,["B"]],[true,["A","B"]],[true,["A"]]]) {
 const lecturas=[[{id:"A"}],existe?[{propio:false}]:[],ids.map(despacho_id=>({despacho_id}))]
 let i=0,borrados=0
 const c={query:async sql=>{if(sql.startsWith("SELECT"))return {rows:lecturas[i++]}
 if(!sql.startsWith("DELETE"))throw Error("operación inesperada")
 borrados++;return {rowCount:0}}}
 console.log(existe,ids.join("+"),(await restablecerSegundoFactor(c,"a","b")).estado,i,borrados)
}})()'
```

- Salida 0. Para longitudes 6 y 20, `recuperar` dio falso/verdadero, `reinscribir` verdadero/verdadero y `regenerar` verdadero/falso. Añadir `despachoId` dio falso en todos. Formatos en `mfa.ts:17-31` y `recuperacion.ts:4`. Destino ausente, solo B en la relectura, A+B y solo A dieron respectivamente estado/lecturas/borrados solicitados `404/2/0`, `404/3/0`, `403/3/0` y `200/3/3`. Filas sintéticas, sin conexión. No verifica SQL, cookies ni concurrencia. Los casos de caracterización del servidor pueden empezar verdes. No fabriques fallos. Registra el rojo de la guía ausente y cualquier desviación observada al probar el contrato.

## Archivos que puedes tocar

`web/pruebas/cuenta-recuperacion.test.ts`, `web/pruebas/cuenta-mfa.test.ts`, `docs/evidencia/2026-12-14-recuperacion-varios-despachos.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Lee `web/node_modules/next/dist/docs/app/api-reference/functions/cookies.md` y `web/node_modules/next/dist/docs/app/guides/testing/vitest.md`. Sin instalaciones ni red externa. En los casos de concurrencia y transacciones usa `{ timeout: 35_000 }` como en `web/pruebas/cuenta-recuperacion.test.ts:487,962-984`. Adapta `esperarBloqueo` de las líneas 945-960 con `pg_stat_clear_snapshot()`, `pg_blocking_pids` y la sentencia esperada para no confundir esperas. Sin pausas fijas. Libera el bloqueo antes de esperar el resultado. Liquida todas las promesas incluso ante fallo, sin mostrar consultas con parámetros. Documenta limpieza del esquema propio, sin tocar esquemas ajenos.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-recuperacion.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-invitaciones.test.ts`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `pnpm -C web typecheck`, `pnpm -C web lint` y `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `test -s docs/evidencia/2026-12-14-recuperacion-varios-despachos.md` y cotejo manual con los resultados.
- Solo pruebas y documentación. No hay fuente puntuable en la lista según `web/stryker.config.json:14-20` y la regla 8g, `herramientas/lib/codex.mjs:20-23`. No mutes fuentes ajenas. PENDIENTE DEL COORDINADOR: contrastar aparte los supervivientes de REINSCRIPCION por código y línea en ambas fuentes, sin contar tiempos agotados ni atribuir al encargo la puntuación histórica.

## Aceptación

- Órdenes a cero, esquema desechable limpiado, denegaciones sin efectos y ambos órdenes de lectura distinguidos. Guía trazable a pruebas reales, con las limitaciones expresas. Si falla el producto, informa de la reproducción y el alcance en RESULTADO sin cambiar producción ni relajar una aserción. No declarar resuelta la pérdida de todas las pruebas ni la interfaz.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
