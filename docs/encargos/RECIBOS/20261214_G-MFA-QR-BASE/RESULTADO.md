# G-MFA-QR-BASE · f636e8e

## Skills usadas

- Superpowers (using-superpowers y test-driven-development) para seleccionar el flujo y comprobar los dos módulos ausentes antes de escribirlos.
- accessibility-inclusive-design para el orden de lectura, el nombre del gráfico, la alternativa manual y el foco.
- superpowers:verification-before-completion para contrastar órdenes, fuentes y resultados. De cierre-de-sesion se aplica a Codex el recibo. encargo-codex e integrar-encargo corresponden a coordinación.

## Bloqueado

Sin bloqueos en BASE. Las ocho órdenes exigidas terminaron con rc 0 en sus pasadas finales. La suite general necesitó repetición por tiempo de cola. La decodificación independiente, la conexión y las pruebas de navegador quedan asignadas a coordinación.

## Cambiado

- `web/lib/cuenta/uri-totp.ts` valida sin modificar la identidad y genera en memoria la URI TOTP con un único emisor provisional.
- `web/componentes/cuenta/ClaveTotp.tsx` presenta el SVG local y la definición seleccionable, gestiona errores y retira ambas representaciones.
- `web/pruebas/cuenta-uri-totp.test.ts` contrasta etiqueta, consulta, escape y límites de ambos datos.
- `web/pruebas/cuenta-clave-totp.test.tsx` reconstruye las celdas, comprueba la alternativa, el SSR, las transiciones y la limpieza con StrictMode.
- `tmp_codex/RESULTADO.md` recoge alcance, verificaciones y pendientes.

## Encontrado

- La orden de la mesa y el evento evt_99a5c936c2654bcc8d1e separan BASE de la reparación B y de la conexión futura. El servidor conoce la cuenta del reto pero la preparación actual devuelve modo y semilla. No hay fuente alternativa para el correo. La instancia debe crearse en el cliente con los datos del reto actual, sin pasarlos desde un componente de servidor porque quedarían en el payload de React.
- Se comprobó uqr 0.1.3 instalado en el worktree. SHA-256 de dist/index.mjs `7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325`. El paquete incluye los cuatro módulos de margen. Marca provisional Cotejo, pendiente del propietario.
- Solo datos sintéticos. Sin conexión de la pantalla ni cambios en la validación del servidor. El cotejo de la matriz con el mismo codificador deja pendiente la decodificación local independiente a cargo de coordinación. En la conexión también quedan navegador, tema claro y oscuro, móvil, foco, ampliación, alta en frío, diálogo, reinscripción, verificación ordinaria y recorridos.
- La limpieza abarca la representación DOM y las referencias propias. JavaScript no garantiza la eliminación física de cadenas en memoria.
- El primer informe JSON de Stryker incluía literalmente el fuente de las pruebas en testFiles y, con él, direcciones sintéticas. Vitest también mostró una línea de fuente al fallar la resolución del import. Un control local booleano dio rc 1. Se retiró esa línea del registro temporal sin cambiar el diagnóstico ni el rc. Ahora se componen las direcciones en tiempo de ejecución y se regeneraron los informes, sin alterar la configuración ni el JSON. No se guardaron imágenes ni trazas.
- La guarda de la interfaz exige tokens de diseño. El rectángulo usa el fondo de acceso blanco fijo de app/tokens.css con respaldo blanco para el SVG aislado. El relleno inicial de SVG es negro. Para el contraste independiente se necesita un renderizador que interprete las propiedades CSS de SVG. Se comprobó el contrato en jsdom, sin verificación óptica.
- La prueba reconstruye en orden todas las coordenadas del único path y coteja cada celda con uqr real para longitudes 23, 21 y 254 y una segunda semilla. Compara los cuatro módulos de borde contra la matriz sin margen y distingue las opciones predeterminadas y L con margen 4. La alternativa accesible se conserva ante correo inválido o error local. Con semilla inválida solo se presenta el aviso. Tras pagehide se requiere una instancia nueva.

## Órdenes ejecutadas

Desde la raíz, con TMPDIR en tmp_codex. Salidas largas en tmp_codex/salidas. Lecturas agrupadas por operación.

- rc 0. pwd, git status --short, git rev-parse --short HEAD, node -v y pnpm -v. Árbol inicial limpio, Node v24.22.2, pnpm 12.8.1.
- rc 0. Consultas locales con rg, head, tail, sed, grep, cat y wc sobre las reglas, el mapa, skills, documentación y revisiones indicadas, mesa del principal, guías instaladas de Next, fuentes de cuenta, estilos, pruebas y configuración de la cola y de mutación. Búsqueda de otpauth, código QR, semilla Base32 y clave manual en docs. Comprobación local de la expresión de Zod con Node, versión con grep y huella con sha256sum.
- rc 0 cada una. En el principal, pjm brief, pjm search "G-MFA-QR", pjm search "otpauth" y pjm precheck para cada una de las cuatro rutas web anteriores. Los cuatro sin avisos.
- rc 0. mkdir -p de salidas, escritura de pruebas con cat y ajuste local con python3. Tras el rojo, escritura de las dos fuentes y web/node_modules/.bin/prettier --write limitado a las cuatro rutas.
- rc 1 en la consulta de disponibilidad de Prettier en ambas raíces. Solo existe en web. ps denegado al consultar el tiempo del proceso en la cola, operación no permitida, rc individual no capturado. Se usó node herramientas/pesado.mjs estado (rc 0).

### Ejecución y TDD

En la tabla, Q equivale a `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web`. F equivale a `Q test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx`. Límite externo de 290 s y 4 s de gracia por invocación. Los tiempos totales incluyen la cola.

| Orden | rc | Evidencia |
|---|---:|---|
| F, rojo | 1 | 3 s. Los dos imports fallaron por falta de ClaveTotp y uri-totp. Ninguna prueba llegó a ejecutarse. |
| F, verde1 | 0 | 191 s. 11/11. |
| Q test pruebas/cuenta-mfa-ui.test.tsx | 0 | 152 s. 58/58. |
| Q mutar --mutate lib/cuenta/uri-totp.ts | 0 | 153 s, unos 124 hasta la primera salida y 29 de ejecución. Informe inicial mut-uri-resumen.txt. |
| F, rojo-estricto | 1 | 148 s. 11/12. Tras lanzar una excepción solo la primera vez, el doble montaje volvía a invocar al codificador. |
| F, verde2 | 0 | 47 s. 12/12. Se dibuja tras confirmar el montaje del nodo. |
| Q test | 1 | 87 s. 864/865. tokens.test.ts:69 rechazó los dos colores literales de ClaveTotp. |
| Q build | 0 | 29 s. 27 páginas estáticas generadas. |
| Q mutar --mutate componentes/cuenta/ClaveTotp.tsx | 1 | 68 s, unos 20 hasta la primera salida y 48 de ejecución. 77,78 %. Informe inicial mut-svg-resumen.txt. |
| F pruebas/tokens.test.ts | 1 | 2 s. 12/17. Cuatro comprobaciones del nuevo contrato de color y la guarda existente en rojo. |
| F, verde3 | 0 | 2 s. 14/14. Incluye sustitución directa por clave inválida, vaciado síncrono en pagehide y eliminación de escuchas antes del desmontaje. |
| pnpm -C web typecheck | 0, 0, 0, 0 | 18, 1, 1 y 17 s. |
| pnpm -C web lint | 0, 1, 0, 0 | 16, 4, 3 y 12 s. En el segundo intento React rechazó la mutación de un nodo guardado en estado y la actualización desde el efecto. Ahora la referencia guarda el nodo y el estado indica su montaje. |

Ajustes de pruebas, componente y recibo mediante python3, cat y Prettier local con rc 0. Consultas de cola con node herramientas/pesado.mjs estado y lecturas acotadas de los registros con rc 0. El primer lanzamiento de mutación avisó de que zsh no podía cambiar la prioridad del proceso en segundo plano. La orden sí entró en la cola y terminó. Los siguientes se ejecutaron sin solicitar el cambio de prioridad.

### Informes de mutación

Antes de sustituir cada informe, Node leyó web/reports/mutation/mutation.json, exigió una única fuente con mutantes, comparó source como bytes UTF-8 y guardó los siete recuentos, SHA-256 e identificador, ubicación, estado y mutador en tmp_codex/salidas/*-resumen.txt. Los cotejos iniciales dieron rc 0. Se conservan por separado y no se suman a las pasadas finales.

- URI inicial. Killed 17, Timeout 0, Survived 1, NoCoverage 0, Ignored 0, CompileError 7, RuntimeError 0. Ambas tasas 94,44 %. Línea 14 MethodExpression cambió mayúsculas por minúsculas en el escape hexadecimal. El apóstrofo admitido produce 27 en ambas variantes.
- Componente inicial. Killed 42, Timeout 0, Survived 12, NoCoverage 0, Ignored 0, CompileError 27, RuntimeError 0. Ambas tasas 77,78 %. Supervivientes en L22 BlockStatement, L34 y L43 ConditionalExpression, L35 ArrayDeclaration, L37, L47, L48, L58 y L71 StringLiteral, L71 ArrowFunction y L106 y L108 ObjectLiteral. Esta versión quedó descartada.

### Verificación final

| Orden | rc | Resultado |
|---|---:|---|
| F | 0 | verde3, 14/14 en 2 archivos. |
| Q test pruebas/cuenta-mfa-ui.test.tsx | 0 | mfa2, 58/58. 234 s totales, 1,09 s de Vitest. |
| Q test | 124 | suite2, SIGTERM a los 290 s tras la espera en cola. Sin resumen. No cuenta como verde. |
| Q test | 0 | suite3, 867/867 en 67 archivos. 122 s totales, unos 68 hasta primera salida, 54,87 s de Vitest. |
| pnpm -C web typecheck | 0 | tipos4. |
| pnpm -C web lint | 0 | lint4, cero avisos. |
| Q build | 0 | build2, 27/27 páginas, 280 s totales incluida la cola. |
| Q mutar --mutate componentes/cuenta/ClaveTotp.tsx | 0 | mut-svg2, 284 s. Unos 235 hasta primera salida y 49 de ejecución. |
| Q mutar --mutate lib/cuenta/uri-totp.ts | 0 | mut-uri2, 110 s. Unos 80 hasta primera salida y 30 de ejecución. |

No hubo que repetir las mutaciones en exclusiva. Ninguna quedó incompleta por la cola. Los tiempos hasta primera salida incluyen el arranque de pnpm.

| Fuente | Total | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | D27 | Ampliada |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| uri-totp.ts | 25 | 17 | 0 | 1 | 0 | 0 | 7 | 0 | 94,44 % | 94,44 % |
| ClaveTotp.tsx | 76 | 48 | 0 | 3 | 0 | 0 | 25 | 0 | 94,12 % | 94,12 % |

D27 se calculó como 100 × Killed / (Killed + Survived + NoCoverage). La tasa ampliada suma Timeout y RuntimeError solo al denominador. Ambas fuentes superan el 85 % sin contar agotados como aciertos.

- `mut-uri2-resumen.txt` recoge la fuente con SHA-256 `ef96ea5fd93a7d9f939b7342b643f5967c944dbc33940f0059ba6a145287da24`. Sobrevive L14:18 MethodExpression (id 17, cambio de caja en hexadecimal).
- `mut-svg2-resumen.txt` recoge la fuente con SHA-256 `1976fdca965402588ad8b5d710d083fc2cd307e3ef17c2086241de97a251ead4`. Sobreviven L22:11 BlockStatement (id 15, vacía el catch y devuelve undefined de forma implícita), L34:19 ConditionalExpression (id 20, montaje siempre verdadero) y L35:6 ArrayDeclaration (id 23, sustituye la lista vacía por una dependencia constante). Los tests no distinguieron esas variantes.
- rc 0 en cada cotejo final mediante Node y sha256sum. La comprobación de literales de las direcciones, semillas, formas escapadas y marca de error en salidas e informes regenerados dio rc 0 para ambas fuentes. rc 0 en `web/node_modules/.bin/prettier --check` de las cuatro rutas. rc 0 en git diff --check, que no cubre archivos nuevos. git status --short dio rc 0 y solo las cuatro altas web sin seguimiento. RESULTADO y las salidas están en tmp_codex, ignorado por git. Sin commit.

Siguiente paso: coordinación debe auditar BASE y decodificar localmente el SVG con datos ficticios antes de conectar el correo autenticado del reto tras integrar B y BASE.
