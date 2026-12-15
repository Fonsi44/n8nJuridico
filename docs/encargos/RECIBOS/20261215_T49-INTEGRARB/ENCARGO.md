# T49-INTEGRARB — Cotejar los cambios de cada tarjeta antes de integrarla

Complejidad: alta (índice Git, reintentos y publicación por lotes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0165 (`pjm search 'integrar hace git add'`). El flujo original de T49-INTEGRAR se introdujo en `055053c`. La tarjeta figura en la tabla de herramientas. Lee `docs/conocimiento/paginas/encargos-codex.md`.

`herramientas/codex.mjs:425-489` reúne las rutas candidatas, restaura dos artefactos operativos y prepara el commit. `herramientas/codex.mjs:665-684` ya enumera las rutas reales de cada tarjeta tras el rebase y antes de las puertas de mutación y del avance de main.

## Lo que hay que hacer

1. Carga la sección «Archivos que puedes tocar» del `ENCARGO.md` del recibo elegido para la tarjeta y reutiliza `archivosDe`. Detén la integración si falta el recibo, falta la sección, aparece repetida o su lista está vacía. Compara los nombres completos y relativos a la raíz contra esa lista. En las tres fases lee nombres con `-z` desde una salida sin `.trim()` ni recortes por línea. Separa por NUL y descarta únicamente el terminador vacío. El auxiliar genérico actual recorta la salida, así que usa una variante que preserve nombres. Conserva rutas con espacios y trata los renombrados como retirada y alta. El error identifica la tarjeta y cada ruta fuera de alcance.
2. Coteja la huella candidata antes de preparar el índice, incluidos cambios seguidos por Git, altas que entrarán al índice y cambios del commit de un reintento. Ten en cuenta las restauraciones operativas existentes al calcular lo que entrará en el commit. Conserva los vetos de Stryker. `--autor-claude` atribuye autoría y se aplica después del cotejo de alcance. Revalida el índice efectivo antes de confirmar y el diff real de la tarjeta después del rebase, antes de las puertas y del avance de main. Un rechazo previo al commit deja intacto el índice de la tarjeta. Un rechazo en cualquier etapa impide publicar y cerrar el lote.
3. Verifica desde el CLI mediante `repositorioTemporal(t)` con Git real. Cubre una tarjeta válida con ruta con espacios, una ruta fuera de lista cuya diferencia con una admitida sea un espacio inicial, un alta no seguida, una retirada, un renombrado entre una ruta permitida y otra prohibida y un reintento fuera de alcance. Prueba sección ausente, vacía y repetida, índice parcialmente preparado y lote con segunda tarjeta inválida antes de aplicar la primera. Comprueba el cotejo posterior al rebase con un fixture acotado que produzca un diff final con una ruta ajena. Comprueba los estados de main, índice, archivos locales y recibo correspondientes al rechazo. Da a los casos de CLI un timeout propio. Actualiza la lista del fixture de la prueba de mutación web para que su archivo web esté autorizado y siga midiendo su propia puerta. Conserva la preparación y el cierre existentes de tarjetas válidas.

## Comprobación previa

Inspección de solo lectura ejecutada. La selección de recibo entrega su directorio y la preparación enumera las rutas, pero `prepararIntegracion` solo evalúa el veto a las dos configuraciones de mutación. `aplicarTarjeta` prepara el índice completo y el bucle de integración pasa el diff real a mutación sin cotejarlo con el encargo. El rojo de CLI debe producirse en repositorio temporal antes de cambiar el código. Postgres queda fuera porque se comprueba la integración local de Git. La fuente que cambia es el ejecutable `herramientas/codex.mjs`, fuera del patrón de mutación de herramientas `herramientas/lib/*.mjs`. Su verificación ejecuta el CLI real mediante pruebas de Node.

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `pnpm verificar --sin-mutantes`
- `node herramientas/saber.mjs lint`

## Archivos que puedes tocar

- `herramientas/codex.mjs`
- `herramientas/lib/codex.test.mjs`
- `tmp_codex/RESULTADO.md`

## Aceptación

El lote solo llega a las puertas y a main con cambios autorizados por el recibo de cada tarjeta. Las integraciones y los reintentos dentro de alcance conservan su flujo. Registra el rojo y el verde de las pruebas de CLI.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
