# G-MFA-QR-BASEC

## Skills usadas

- superpowers:systematic-debugging para localizar el reinicio en la inserción y la nueva llamada al reconectar la disposición.
- superpowers:test-driven-development para los dos rojos y los controles.
- superpowers:verification-before-completion para verificar el árbol y las puertas.

## Bloqueado

Ninguna puerta pendiente del ejecutor. Los dos intentos iniciales sin acceso a la cola se resolvieron desde CLI. Sin commit ni cambios en la pantalla.

## Cambiado

- web/componentes/cuenta/ClaveTotp.tsx conserva los descartes en la instancia y recuerda el fallo de dibujo durante las pausas.
- web/pruebas/cuenta-clave-totp.test.tsx añade siete casos de regresión y control. Los dos archivos de URI quedan intactos respecto al índice.
- tmp_codex/RESULTADO.md recoge los resultados con resúmenes filtrados en tmp_codex/salidas/.

## Encontrado

Base 11ada24. Índice SHA-256 e2bd947554e7c56b26965fbadb733918b36d161b8f1c4b075567876329fd68b6. Sin diferencias de trabajo al iniciar. Node 24.22.2, pnpm 12.8.1, uqr 0.1.3.

React y React DOM 19.3.1, Next 16.5.1. El SHA-256 de uqr/dist/index.mjs instalado es 7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325.

- #0125. La inserción reiniciaba el permiso al cambiar la semilla. Cada instancia crea al confirmar una semilla válida su propia tabla aleatoria de 32 KiB. La tabulación simple combina por XOR una palabra independiente de 64 bits por posición y símbolo ASCII. De los 160 bits de la clave solo se conserva en el conjunto una huella de 64 bits por descarte. Es local, síncrona y pierde información. Una colisión accidental entre dos claves distintas (probabilidad 2⁻⁶⁴ por par) ocultaría la nueva. Es un mecanismo local de igualdad, sin uso para autenticación. La tabla y el conjunto dejan de ser necesarios al desmontar. El correo no participa. La protección se mantiene incluso al presentar otra semilla entre medias.
- #0126. El efecto de disposición redibujaba también después de una excepción. Una referencia booleana recuerda el fallo y se reinicia al cambiar correo o semilla. Así un éxito se regenera al reanudar y el fallo mantiene la alternativa manual mientras sigan los mismos datos. La retirada vacía las hojas Text y Attr y libera el dibujo. No se garantiza el borrado de cadenas en memoria gestionada.
- Sonda retirada.sh intacta, cero grupos fallidos. Referencias estables 11110 y cuatro retiradas 00000. Suspense y Activity dieron 11 00 11 sin salida y 11 00 00 con salida. En vista continua 11 11 11 y 11 11 00. Se comprueba también la limpieza antes de leer el siguiente reto y la independencia de instancias.
- La prueba reconstruye las coordenadas del trazado, contrasta cada celda con uqr real y comprueba el borde de cuatro módulos frente al control sin margen. Distingue opciones por defecto, L y otra clave. La lectura independiente y la integración del alta siguen pendientes del coordinador.
- Se usó TMPDIR del worktree. Límite de 280 s con 8 s de gracia, incluida la cola. Las duraciones de cola desde verde se estiman con el ticket cada 100 ms. El tramo de cierre desde la última salida incluye trabajo silencioso, especialmente en tipos y lint. En rojo3 la aproximación usa la primera salida de pnpm. Salidas filtradas en memoria por CLI y analizadas con context-mode, sin volcar datos de prueba.

### Verificación final

- Focal 37/37 en dos archivos. Interfaz vigente 58/58. Suite 890/890 en 67 archivos. Tipos y lint rc 0 y build rc 0 con 27 páginas estáticas. El directorio web/.cache/almacenes pasó de cero subdirectorios a uno durante la suite y cero al cierre. Sin indicios de esquemas propios pendientes en el sistema de archivos. No se consultó la base compartida directamente.
- Cada JSON es posterior al inicio de su pasada, con una sola fuente y source idéntico byte a byte. Se conservó el resumen de URI antes de ejecutar la mutación del componente. Sin omisiones, agotados ni errores de ejecución. Tasa solicitada 100 × Killed / (Killed + Survived + NoCoverage). La alternativa añade Timeout y RuntimeError al denominador y coincide en ambos casos. No se requirió turno exclusivo.
- SHA-256 final de URI ef96ea5fd93a7d9f939b7342b643f5967c944dbc33940f0059ba6a145287da24 y de ClaveTotp 3407274afccd758befad5871229ccc2494ac94618fe204728cbdfd45934b4129.

## Órdenes ejecutadas

- rc 0 en mkdir -p tmp_codex/salidas, git rev-parse --short HEAD, git diff --quiet, git diff --cached --binary HEAD | shasum -a 256 y git status --short. Consultas locales con awk, grep, rg, sed, find, wc, ls, head, tail, node -p, node -v y pnpm -v. La búsqueda inicial de Next con el prefijo 01-app falló (rc 1), localizada la guía con find en app. Sin informe de mutación ni directorios de almacenes previos. Lecturas del principal de ENCARGO, REVISION, RESULTADO y shasum -a 256 de retirada.sh (2353e7409b551626f289510889a601a1e896b725b098ed0351c501ae94876d6b).
- rojo · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 1, 0.04 s (hasta primera salida 0.04, entre salidas 0.00, cierre 0.00).
- rojo2 · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 1, 0.07 s (hasta primera salida 0.07, entre salidas 0.00, cierre 0.00).
- rojo3 · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 1, 121.66 s (hasta primera salida 119.34, entre salidas 2.31, cierre 0.01).
- rc 0 en edición Python de la prueba, git diff --check y node herramientas/pesado.mjs estado. El sandbox de ctx_execute no permite publicar el ticket compartido (EPERM en rojo2). La ejecución pasó a CLI con reducción en memoria y lectura de salidas filtradas por ctx_execute. ps denegado, sin necesidad de usarlo. Rojo3 confirmó los seis fallos esperados con 30 controles verdes. Presencia indebida después del intervalo en las tres vistas y la primera instancia. Dos intentos frente a uno en ambas pausas. Edición Python del componente rc 0.
- sonda · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/qr-mfa/retirada.sh /Users/fonsi/Documents/n8nJuridico-trabajo/qr-mfa-base-c` · rc 0, 1.55 s (cola aprox. 0.00, ejecución hasta última salida 1.53, cierre 0.02).
- tipos · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web typecheck` · rc 0, 11.16 s (cola aprox. 0.00, ejecución hasta última salida 0.11, cierre 11.05).
- lint · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web lint` · rc 0, 10.02 s (cola aprox. 0.00, ejecución hasta última salida 0.14, cierre 9.88).
- verde · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 0, 64.46 s (cola aprox. 63.11, ejecución hasta última salida 1.34, cierre 0.01).
- interfaz · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx` · rc 0, 15.22 s (cola aprox. 14.15, ejecución hasta última salida 1.05, cierre 0.02).
- tiposFinal · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web typecheck` · rc 0, 1.75 s (cola aprox. 0.00, ejecución hasta última salida 0.06, cierre 1.69).
- lintFinal · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web lint` · rc 0, 4.64 s (cola aprox. 0.00, ejecución hasta última salida 0.07, cierre 4.57).
- suite · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test` · rc 0, 104.01 s (cola aprox. 48.12, ejecución hasta última salida 55.86, cierre 0.03).
- build · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web build` · rc 0, 106.24 s (cola aprox. 99.25, ejecución hasta última salida 6.77, cierre 0.22).
- focalFinal · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 0, 81.04 s (cola aprox. 80.15, ejecución hasta última salida 0.88, cierre 0.01).
- uri · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/uri-totp.ts` · rc 0, 79.06 s (cola aprox. 49.13, ejecución hasta última salida 29.66, cierre 0.27).
- Cotejo Python rc 0. lib/cuenta/uri-totp.ts · uri · source idéntico, 25 mutantes · Killed 17, Timeout 0, Survived 1, NoCoverage 0, Ignored 0, CompileError 7, RuntimeError 0 · 17/18 = 94.44 %, con Timeout y RuntimeError solo al denominador 94.44 %. Survived 17 L14:18-14:60 MethodExpression. Detalle en tmp_codex/salidas/uri.estados.txt
- svg · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/ClaveTotp.tsx` · rc 0, 155.01 s (cola aprox. 28.12, ejecución hasta última salida 126.64, cierre 0.24).
- Cotejo Python rc 0. componentes/cuenta/ClaveTotp.tsx · svg · source idéntico, 124 mutantes · Killed 81, Timeout 0, Survived 8, NoCoverage 0, Ignored 0, CompileError 35, RuntimeError 0 · 81/89 = 91.01 %, con Timeout y RuntimeError solo al denominador 91.01 %. Survived 41 L70:45-70:50 BooleanLiteral, Survived 44 L73:19-73:32 ConditionalExpression, Survived 47 L74:6-74:8 ArrayDeclaration, Survived 48 L78:40-78:45 BooleanLiteral, Survived 49 L79:29-79:34 BooleanLiteral, Survived 50 L81:24-81:29 BooleanLiteral, Survived 60 L94:9-94:27 ConditionalExpression, Survived 91 L121:9-121:17 ConditionalExpression. Detalle en tmp_codex/salidas/svg.estados.txt

- rc 0 en las ampliaciones de control con Python (permutación y última posición, incluidas en la comprobación de filtraciones), la consulta de versiones con node y grep y la comprobación booleana de getRandomValues en jsdom. Un primer cotejo Python de URI dio rc 1 por comparar el nombre del archivo con el identificador de sesión. Se corrigió el argumento y se repitió sobre el mismo JSON antes de iniciar la mutación siguiente.
- rc 0 en git diff --check, git diff --cached --check, git diff --stat, git status --short, git diff --cached --binary HEAD | shasum -a 256, shasum -a 256 de fuentes y control de directorios con find y wc. Huella del índice idéntica a la inicial. Solo difieren del índice el componente y su prueba. Escritura y verificación del recibo con Python rc 0.

Siguiente paso: auditar ambos arreglos y cotejar localmente el SVG mediante decodificación independiente antes de retomar la conexión.
