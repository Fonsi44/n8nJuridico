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

# G-MFA-UI-RECUPERACIONC · Una única apertura, retirada de secretos y verificación de la reentrada

Complejidad: muy alta (competencia entre aperturas, pausas de React y secretos en referencias DOM)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación en marcha autorizada el 14/12. Lee el Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:82-106`, la spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245`, D7, D27, D33 y D35 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md:43-55` y las guías locales de Next en `web/node_modules/next/dist/docs/` sobre componentes de cliente y navegación. Esta entrega termina el trabajo anterior. Deja en pausa la conexión del QR y el resto de la web. No añadas dependencias, APIs, telemetría ni cambios de permisos. Sin fuentes externas ni secretos reales.
- Trabaja solo sobre el índice trasladado de B a `codex/mfa-ui-recuperacion-c` en `a0cca13`, diff binario SHA-256 `d73001bd9acb9396016fab3bd86134ca97a94736edf4b2747938e95e0688e23f` (incluye A). `git diff --cached --name-only` debe dar las cinco rutas de producto, sin cambios fuera del índice al inicio. Si no coincide informa del bloqueo sin reconstruirlo ni tocar el índice. La rama de B se cerró tras el traslado.
- Lee `docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACIONB/ENCARGO.md` (SHA-256 `311d11fb731345b094a6e1add050e58f13af438eca60319415096f7abbac18c2`), `RESULTADO.md` y `REVISION.md` del mismo recibo (NO, revisión `9ceaeebb7f7873757fbf266318e7f95ed884dbe189e9044421a219077a3f0ffe`). Conserva el contrato acumulado de A y B y sus pruebas. Los números de línea de aquellos encargos describen su entrada respectiva. Revisa #0108, #0109, #0110 y la extensión #0122 por CLI desde el principal, `pjm search "G-MFA-UI-RECUPERACIONB"`. `pjm precheck` de los cinco archivos sin avisos. En B pasaron 1133 pruebas y los 159 recorridos. También obtuve dos diálogos compitiendo en Chrome y retención del texto de la clave. En C sin cambios se reproduce además la restauración de un lote al volver de una pausa después de pagehide.
- Las sesiones y el efecto de un 503 se explican en B, líneas 11 y 16-24, `web/lib/bd/conexion.ts:47-62`, `web/lib/cuenta/sesion.ts:46-75` y `web/app/api/cuenta/mfa/route.ts:5-15`. Mantenlos intactos. `web/componentes/cuenta/Invitaciones.tsx` y `web/componentes/Dialogo.tsx` son de consulta. Compartir con autorización es una acción explícita. Ninguna clave, código, cookie, respuesta ni campo de autenticación en logs, capturas, trazas, informes, nombres de pruebas o errores.

## Lo que hay que hacer

1. TDD, en español, TypeScript estricto sin `any`. Demuestra cada defecto antes de tocar su fuente, con pruebas permanentes y la comprobación previa. No cambies el significado de ninguna expectativa anterior.
2. #0108. En `web/componentes/cuenta/Equipo.tsx:109-169,259-285` la pregunta al DOM en la resolución no distingue una apertura pendiente. Define un único responsable en Equipo de la exclusión entre la invitación creada y el restablecimiento. Decide antes de abrir o insertar un diálogo, también si las dos actualizaciones se agrupan o se procesan con distinta prioridad. Si ya hay restablecimiento o su apertura concurre con la entrega de la invitación, queda el diálogo del miembro y su foco en Cancelar. No montar otro modal, código de invitación ni aviso que robe foco. Conserva aplazada la invitación de esa apertura y muéstrala solo a petición expresa con «Mostrar invitación creada» después de cerrar. Una solicitud, sin perder el código, publicarlo dos veces o reabrir por una respuesta obsoleta. Si ya está abierta una invitación, tampoco apiles desde un disparador del fondo. Sin esperas, sondeos, selectores globales como árbitro ni parches a métodos del DOM. Mantén el comportamiento ordinario del resto de acciones y los avisos locales.
3. Sigue admitiendo la reapertura del mismo integrante y el cambio de integrante, incluso si falta el cierre anterior. Usa identidad por apertura. Respeta el titular, los dos miembros distintos, la pérdida de rol y la desaparición del miembro. No expongas confirmación sobre otro recurso. Mismos cuerpos, URL, mensajes públicos y salidas de B. No tocar el servidor ni retirar sus comprobaciones, el 404 ajeno ni las guardas de origen.
4. #0109. En `web/recorridos/cuenta.spec.ts:36-98` conserva la función autónoma serializable `observarReentrada(dialogo)` y su ciclo actual antes de `segundoFactor`. Observa desde antes de enviar en reentrada hasta la retirada del diálogo. Reconoce la lista inicial, inserción directa o envuelta y vaciado de los contenedores antes de la notificación. Examina tanto elementos añadidos como retirados y sus descendientes con el selector de la lista del reto. Incluye la entrega normal y el drenaje de registros pendientes. Sin guardar datos de las listas, retener nodos al terminar, modificar el DOM observado, intervenir métodos de la página ni declarar fallo al retirar un contenedor vacío u otra lista. Conserva las garantías de cierre, desconexión y descarte del handle, incluso en error. Añade en ese mismo spec un control sintético de la función real en Chrome, sin servidor adicional ni material sensible. Incluye los dos órdenes del control nativo y negativos. El coordinador lo ejecuta.
5. #0110. En `web/componentes/cuenta/SegundoFactor.tsx:95-116,136-146,287-293,414-420` vacía el Text mismo de la clave manual y de cada código de recuperación antes de desvincular o sustituir esos nodos y antes de continuaciones, navegación o refresco. Un elemento sin hijos no basta. Mantén asociadas las hojas solo a su instancia. No escribir la clave transitoriamente en otra parte ni reponerla en nodos retirados. Conserva la lectura y selección de la clave durante el alta y la reinscripción activa, la escritura y copia explícita del lote, acuse, foco y salida de B. Mantén el campo de código vacío cuando se retira, cambia de modo o se recibe un rechazo. No se promete borrar toda cadena JS.
6. #0122. En `SegundoFactor.tsx:490-530` la pausa desconecta los efectos de disposición. Evita que la desconexión y reconexión de efectos haga una segunda preparación o pierda la invalidación por pagehide. Limpia también al ocultar con Activity o Suspense. Con pagehide durante la pausa se descarta definitivamente esa apertura. Ni al volver visible ni al recibir pageshow puede aparecer clave, campo activo o lote de ese reto, iniciarse otro POST o entregarse la respuesta anterior. Lo mismo al perder open, incluso al reponerlo en la misma tarea durante la pausa. No borres una sesión del servidor. Preserva el montaje posterior de un reto realmente nuevo. Una pausa sin invalidación no debe perder un lote aún sin guardar ni reanudar automáticamente la petición de preparación ya resuelta. Comprueba en la versión instalada la duración de las suscripciones y retíralas al desmontar, también si se desmonta oculto. Sin listeners permanentes ni almacenes globales. No actualices estado en un efecto de inserción. Examina también preparación, JSON o copia que acaba al estar en pausa y conserva una salida segura en caso incierto. Mantén StrictMode sin peticiones duplicadas y los avisos de B.

## Comprobación previa

Trabaja desde la raíz asignada. Dependencias ya instaladas. Coteja `git rev-parse HEAD`, `git diff --cached --binary HEAD | shasum -a 256`, `git diff --quiet` y la lista al inicio. Primero lee las sondas siguientes del principal, solo lectura. Comprueba su SHA-256 y ejecútalas por separado en zsh antes y después. Si cambia un guion, informa. No detengas la serie por los rojos esperados. Todas usan proveedores inventados. Guarda solo recuentos en el informe. La última prueba en Chrome la hace coordinación.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo
b=$d/recuperacion-b
c=$d/mfa-ui-recuperacion-c
shasum -a 256 "$b"/{previa-1,previa-2,previa-3,transitorio}.sh "$c"/{avisos-nodos,pausa-segundo,transitorio-chrome}.sh
/bin/zsh -e "$b/previa-1.sh" .
/bin/zsh -e "$b/previa-2.sh" .
/bin/zsh -e "$b/previa-3.sh" .
/bin/zsh -e "$b/transitorio.sh" .
/bin/zsh -e "$c/avisos-nodos.sh" .
/bin/zsh -e "$c/pausa-segundo.sh" .
```

Huellas en ese orden.

```text
aaf72339aa0fdcf5bb2331223ca84f46d3e2d3af2a8149dc8bb077888d85ef3d
e5a9a367f529613876cd3e4652a228c350b2bbd033c2bee9d0962f30ca7c4fc1
d0154283c0046a72bc19a145a0646efbeccce0baf1a5c603963a2122a9d67b94
e13070dc0bd70cf37621ee6e2e843ddc52c7fb43801116004ee53bc6df7823b9
c4ac00c0f193f085c061b9223bdcc13cf3cdd4674ee105a97417248e940de655
34a95048ad35fee450897b57985e6772ce847d27c8b910eeaa3677837dc01bd6
579575a7353a3d38a109d994b411875609da6bcbd69c0c5d69b5809f1bd6bb9a
```

- Las tres primeras dieron 0 tras el traslado. En la primera exige el resultado de aceptación de B para los inciertos, con `00010` y cero DELETE. Conserva el reintento de rechazos definidos, los ocho abortos, ninguna fila al continuar y la reapertura del mismo miembro. `previa-3` es un ejemplo de sensibilidad. Usa la función real en la siguiente.
- `transitorio` dio 1, dos fallos, `vaciada` y `dos_contenedores`. En este último jsdom omite el registro de retirada de la lista cuando ya se ha separado el padre. Lo he comprobado viendo solo etiquetas. Tras reparar debe pasar al menos `vaciada`, todos los controles y solo cabe que siga rojo el segundo si se demuestra esa limitación. No introduzcas un falso positivo para satisfacer jsdom. PENDIENTE DEL COORDINADOR: `/bin/zsh -e "$c/transitorio-chrome.sh"` en una página sin red. En el árbol de entrada dio cuatro fallos de 18, con y sin esperar una microtarea. Debe dar 0/18, cero red.
- `avisos-nodos` dio 1, diez grupos con fallo. Con el clic pendiente coinciden una petición, dos diálogos y un código. Si el factor abre antes, una petición, un diálogo, cero códigos y foco correcto. En página y diálogo la clave sigue en ambas referencias tras enviar, desmontar, pagehide o 503. Al continuar vi además las diez hojas de los códigos aún pobladas. No basta que el observador o el manejador de reset deje de ejecutarse. Prueba los órdenes con despachos independientes.
- `pausa-segundo` dio 1, ocho grupos con fallo. En los dos modos la clave continúa montada con texto durante la pausa y hay otra preparación al volver. En las filas de recuperación el contenedor se vacía pero diez Text quedan con valor y al restaurar hay diez códigos incluso tras pagehide. Comprueba también los positivos no exigidos por el guion.

## Archivos que puedes tocar

- `web/componentes/cuenta/Equipo.tsx`
- `web/componentes/cuenta/SegundoFactor.tsx`
- `web/pruebas/cuenta-equipo-mfa.test.tsx`
- `web/pruebas/cuenta-mfa-ui.test.tsx`
- `web/recorridos/cuenta.spec.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `web/pruebas/cuenta-equipo-mfa.test.tsx` cubre `Equipo.tsx` bajo StrictMode. Incluye clic encolado antes del render en el mismo turno, liberación del fetch con el factor ya abierto y apertura durante el reset, con foco, un solo diálogo incluso transitorio, ningún campo de invitación al mismo tiempo, reapertura del mismo integrante y recuperación expresa de la invitación pendiente una sola vez. Control de invitación sin factor. No dependas de retardos de reloj en las aserciones.
- `web/pruebas/cuenta-mfa-ui.test.tsx` cubre `SegundoFactor.tsx`. Página y diálogo, alta y reinscripción, cierre explícito, Escape, pérdida y reposición de open, entrega, error de transporte, 503, desmontaje y pagehide. Conserva referencias a los Text de la semilla y las diez filas desde antes de la retirada y contrasta vaciado de cada uno, también en la continuación. Cruza pausas de Suspense y Activity en StrictMode con y sin invalidación, incluyendo una pausa con el lote ya montado, ocultar mientras hay una petición, nueva instancia y desmontaje oculto. Cuenta solicitudes, abortos, escuchas activas propias y salidas, y comprueba la respuesta tardía. Datos sintéticos únicamente, sin volcar nodos ni texto libre tampoco al fallar. Usa recuentos, estructura o booleanos. Timeout propio en montajes pesados `{ timeout: 35_000 }`.
- `web/recorridos/cuenta.spec.ts` prueba el recorrido real acumulado y el control nativo de observación. Mantén traza, vídeo, capturas y volcado de árbol desactivados también en error. En los dos recorridos con pruebaMfa retira además las tres llamadas manuales a captura (líneas 116,149,237) y su importación. En utiles.ts:16-23 esa función fuerza screenshot aun con la opción automática apagada. Preserva en esos tres puntos, sin imagen, la espera de fuentes y la comprobación de desbordamiento horizontal y conserva todas las comprobaciones de accesibilidad. No cambies utiles.ts ni otros recorridos. No abras puertos ni arranques servidores. Solo lista las pruebas de navegador y deja su ejecución a coordinación. Usa timeouts propios en recorridos pesados.
- Órdenes separadas desde la raíz, nunca simultáneas. Límite de cinco minutos por orden con cola incluida. Usa `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0` delante de cada orden de verificación de Node y pnpm. Para las órdenes git usa solo el prefijo `timeout -k 8 280 env N8N_LIVE=0`, conservando el repositorio real. Solo el PostgreSQL de pruebas del proyecto y esquemas aleatorios propios creados por la suite, sin migrar la base compartida. Guarda inventario de nombres temporales antes y después sin mostrar credenciales, distingue concurrencia y si hay residuos identifica su propietario e informa a coordinación sin retirarlos. El lanzador se encarga del entorno, no lo abras ni manipules.

```sh
node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts
node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx
node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx
pnpm -C web exec playwright test cuenta.spec.ts --list
pnpm -C web exec playwright test --list
git diff --check
git diff --cached --check
```

- Salidas grandes a `tmp_codex/salidas/`. Antes de sobrescribir `web/reports/mutation/mutation.json` coteja `source` con los bytes finales por archivo, guarda cada informe con nombre distinto y resume estados por línea. Si no cabe una fuente entera, conserva el intento y ejecuta tramos no solapados por la misma cola y con los mismos límites. Para acreditarlos compara el multiconjunto exacto contra instrumentación completa estática del mismo archivo y configuración con el Instrumenter instalado (ubicación, mutador y sustitución, corrigiendo solo si procede el origen de línea y columna). Ningún hueco, cambio de fuente, informe anterior, parcial o sin mutantes puntuables vale como pasada. Coteja agotados, supervivientes y equivalencias sin darlos por detectados. Repite los agotados en exclusiva si cabe. En el árbol quedan como referencia `tmp_codex/salidas/mutacion-B-equipo.json` y `mutacion-B-factor.json` de coordinación, respectivamente SHA-256 `38ad627974f062b046b0a9011e2d6994462e526e0a4ba75c61672e6c171314d3` y `b420fbafe477b05aeb48d3d6cb7c43ea6b5b1b71c25c824a87c0089d27358a0e`. No cuentan para C.

## Aceptación

- Rojos reproducidos y pruebas acumuladas a verde con la distinción de jsdom ya descrita. Órdenes aplicables a cero, mutación por fuente ≥ 85 % sin contar agotados como detectados (D27, regla 8g en `herramientas/lib/codex.mjs:20-23`). Incluye los siete estados y las tasas Killed sobre Killed + Survived + NoCoverage y con Timeout + RuntimeError añadidos solo abajo. En `tmp_codex/RESULTADO.md` deja Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, huellas iniciales y finales por archivo, rc por ensayo, límites, riesgos y controles pendientes.
- PENDIENTE DEL COORDINADOR: ejecutar en base efímera y puertos reservados build, Playwright de cuenta y suite completa sin trazas, además del control nativo, la entrada en frío y los cruces de promesas y diálogos descritos en el recibo de B. D7 y D33 vigentes. D32 sustituido por revisión independiente de Codex (propietario, 14/12).

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
