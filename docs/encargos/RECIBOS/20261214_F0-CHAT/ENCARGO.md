# F0-CHAT · Entregar la respuesta si falla el guardado y registrar el fallo
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0167. En src/server/chat.ts:78-100 el stream SSE tiene un único evento terminal. Usa src/core/registro.ts.

## Lo que hay que hacer

1. Separar la excepción de appendExchange del resto. Intentar guardar una vez y, si rechaza, registrar error_inesperado con sitio chat.appendExchange y clase fija de fallo, sin mensaje ni datos del error. Emitir el mismo final con conversationId y respuesta ya obtenida, también ante abstención. No afirmar que se guardó ni volver a ejecutar el modelo.
2. En el catch exterior registrar error_inesperado con sitio fijo según etapa (chat.createConversation, chat.getHistory, chat.runQuestion o chat.stream) y emitir el error genérico actual si sigue abierto. No incluir contenido, id, mensaje, pila ni nombres arbitrarios. Conservar cancelación, cierre y filtrado de eventos.
3. Sustituir la expectativa de tests/server/chat.test.ts:158-165. Comprobar orden, evento terminal único, fin de lectura, progreso previo, ausencia de reintentos y traza segura en cada fallo. Forzar fallo real de escritura en el esquema efímero Postgres tras obtener la respuesta, comprobar que no queda medio intercambio. Verificar también éxito sin traza y cancelación.

Conservar el final ante fallo del guardado y la traza de etapa con datos fijos. Verificar la transacción real fallida y la cancelación.

## Comprobación previa

Confirmé con Node que await conversations.appendExchange precede a emit('final') dentro del mismo try. La prueba actual exige solo error. Comprobación estática. Base 257045e. Ejecuta primero las pruebas nuevas en rojo y registra el motivo antes de corregir.

## Archivos que puedes tocar

- `src/server/chat.ts`
- `tests/server/chat.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos incluida la cola. Pruebas focales en rojo y verde. Solo Postgres efímero del envoltorio cuando corresponda. Sin mediciones, red externa, API real ni datos privados. Da tiempo propio a las pruebas pesadas.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/server/chat.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

Con resultado disponible el cliente conectado recibe un final aunque falle la persistencia. Sin resultado recibe solo el error genérico como terminal. Mutación ≥ 85 % por fuente sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con rc, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
