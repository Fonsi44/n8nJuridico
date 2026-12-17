# F4-PALANCASUD

integrar la rama: NO
verificado: SÍ (229 focales, 3844 generales y una omitida, 143/158 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## P2 bloqueante

D32 y contraste propio. En eval/observacion-articulo.ts:241–244 se devuelve tokens sin validar. En un contador sintético se resuelve primero una promesa con un objeto normal y luego, antes de entregar esa promesa, se define sobre el objeto un getter then que devuelve una función que resuelve con 1. La devolución async consulta then antes de que eval/run.ts:206–207 pueda validar. Con una versión de texto de 60 000 repeticiones de una palabra, la sonda de coordinación dio una lectura y cierre válido en control y en artículo por separado. Sin texto largo no se ejercita el contador.

Exigir entero seguro no negativo tras comprobar vigencia y antes del retorno, sin conversiones y manteniendo contador_tokens. Probar ambos brazos. Pedido al redactor.

## Contraste

Diff idéntico al de la entrega, dos archivos. Sin red. Pruebas focales de observación, par y plan congelado y verificación sin mutantes repetidas en la cola compartida. Informe de mutación del autor cotejado con la fuente, 143 muertos, 14 vivos, un agotado y 167 errores de compilación excluidos. Las sondas anteriores de método sustituido, cierre intercalado, proxy, Map y Uint8Array pasan. Ningún ensayo real.
