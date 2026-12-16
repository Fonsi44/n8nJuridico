# F4-PALANCASG · Plan compartido en búsqueda

## Skills usadas

- superpowers:test-driven-development para el rojo de la API, el verde con D y el limitador reales y los casos de regresión.
- superpowers:verification-before-completion para comprobar la fuente final, los códigos de salida, la cobertura, la mutación y el alcance.

## Bloqueado

Ningún bloqueo pendiente. La cola predeterminada de pesado devolvió EPERM en el primer intento. Las tandas siguientes usaron N8N_PESADO_DIR en tmp_codex/cola. No se repitió la sonda externa ni se ejecutaron mediciones.

## Cambiado

- eval/plan-congelado.ts — sesión privada, reserva por posición, barrera de control, transporte limitado, cotejo con D y resumen sin texto. 240 líneas. SHA-256 `7c3f4a2645d30cfa003513ef16f3e94ad900d1a79f899428920d97127f977351`.
- tests/eval/plan-congelado.test.ts — 61 pruebas sintéticas con conector e índice ficticios, incluidos los cambios de orden, las carreras y la manipulación de peticiones. 484 líneas. SHA-256 `d1176d1d7ca010299a1e2b0c5cbf2d28003f8a3ccbf8c079c2a760262dec5a80`.
- tmp_codex/RESULTADO.md — recibo local. Las salidas se conservan en tmp_codex/salidas.

## Encontrado

- Sonda previa de coordinación conservada. `/bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/palancasg-plan-local.sh` dio rc 1 según el encargo. SHA-256 cotejado `47cde0e736a0d1e24a02fd436ca21262670c224323c78b43bb1ee2505335ce62`. D aceptaba 2/3/3 peticiones en los pares aun con huellas iguales. La prueba focal verifica 1/2/2 solo en control, incluida la cadena cruda con cercas, espacios y el respaldo tras dos respuestas inválidas.
- EntradaPlan contiene clave, question e history. La clave contiene huellaBateria, replica, posicion, intento, id, modelo, etapa y fecha. El orden de la lista determina el del informe. Se admiten huecos y las posiciones se pueden ejecutar en paralelo dentro de cada fase. Cada clave se copia al construir el brazo y se comprueba al ejecutar. Se captura una única lectura de today por ejecución.
- La traza se copia antes del guardado y la fase solo avanza tras resolver todos los guardados. Los fallos dejan la sesión inválida y se borran las cadenas. El cierre es idempotente y devuelve copias de los pares cotejados y una incidencia cerrada si corresponde. No hay acceso público a las respuestas de P. Los errores técnicos de conteo conservan contador_tokens sin incluir el nombre aportado por el contador.
- Con entrada larga P no cuenta. V puede contar una vez por brazo con evidencia ordenada de forma distinta. Con 95.001 prevalece etapa_busqueda. El rechazo invalida. Cero delegaciones posteriores a P. Se rechaza un redactor separado si V está desactivado porque R eludiría el limitador general. Con V activo se preserva el redactor de deps detrás del corte.
- Se corrigió la reserva que impedía pasar a la variante, el tipo de la clave mutable y la complejidad detectada por lint. El refuerzo de mutación cubre los dos lados del limitador. Un rojo posterior demostró que podía reutilizarse el adaptador durante el guardado sin evidencia. Ahora se cierra antes de entregar la traza.
- Evidencia limitada a transporte y corte sintéticos. Sin CLI nueva, E, llamadas a proveedores, datos reales, cambios de producto ni operaciones de escritura Git.

## Órdenes ejecutadas

Preparación y lecturas agrupadas con context-mode, rc 0. Se consultaron AGENTS.md, docs/README.md, las dos skills, la guía local de Vitest, D, makePlan, el limitador, las pruebas existentes, los scripts de verificación y la configuración de Stryker. No se citaron páginas de conocimiento. `pjm search "F4-PALANCASG"` desde el repo principal sin coincidencias. `docker ps` confirmó el puerto 5433. El envoltorio producto prepara Postgres temporal local y comprueba 127.0.0.1:5433. Se comprobó el descriptor de Zod con pnpm exec tsx. Escrituras locales y filtrado de resultados con shell, Python y Node, rc 0.

```sh
export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
# Desde rojo2
export N8N_PESADO_DIR="$PWD/tmp_codex/cola"
# Focal (rojo*, verde*, refuerzo)
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/plan-congelado.test.ts tests/eval/par-articulo.test.ts
# Integral (ver1 a ver5)
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
# Mutación (mut1 a mut3)
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/plan-congelado.ts
```

Entorno y comprobación de ausencia de configuraciones locales con rc 0 en todas las tandas. Cada fila indica el archivo de salida sin extensión, rc, segundos y SHA-256.

```text
rojo rc=1 0s e48fcd7d3f1227ed4e39bc1b27a6205e4bbe8c7b5f5a0aeb6649d42f31e10118
rojo2 rc=1 2s 15a9f752525a27206bdb2b72a4273824c946ae4025b4c1003256e9b240741e5a
verde1 rc=1 2s 611e619e7b9588297db30b8c440f3b5d9c9ba50c001cf683103ee60d7713fdd5
verde2 rc=0 2s 906a7cacd6fdceb316e78a7edc07f6e2cad0ba17d7bacf8d43dbb3dc2ef57e17
ver1 rc=2 4s aa189d7324190b1b146bac039be7d837c2a5cafd88c4205de05220683ab628d6
ver2 rc=1 6s 59730de62a082a0f1bc0fd04eca181081dde766495009d677d34eaa2ac72e58d
rojo3 rc=1 2s ca7b4e569166c00798c49daca8e71fc06440a9e20982abc962ae9477908d4062
verde3 rc=0 1s d9cd583191eb15231e39997ad5985c54a53d80cb0b93840a82da68ff49c44588
ver3 rc=0 14s f801f9a6dc7fa01409cc7729e2b41c21147dfacd772f02077b5cc9eb31fc262e
mut1 rc=1 67s 3d4d4ec3203e458631a213f293a4b997cfc19a36ec7b6fee8726f71b50d3b33c
refuerzo rc=0 2s 4671be2c4c546d494efa815262b6a53fd1863165f541d010a51abb5c41cfe653
ver4 rc=0 14s 9706b9315e231b925e7fb051fb63e439a0d415af86f9af3f476fd8fa5bee8265
mut2 rc=0 77s 077f25febb5bd539acc7f3ef673f960a1c0ff4ef1986ce769a9353e49d996b3b
rojo4 rc=1 2s b95acd7cba5bb7a7b6c19d86c63eea1d57a1dd47132cee657f1623038be53d7f
verde4 rc=0 1s a287a9226bf83dd72e443ef48a1de3b2a2458848263f28c69b839bf30a5e9655
ver5 rc=0 14s 209ac1b865c24c28464c8955c6c8e027940a3b370cfb6f271e26ef0ae7c5a39c
mut3 rc=0 63s 26cdfbb6e2c80ba8b8de839a2e8cabddec674e00ab47ba69f4de05de6ef8bf16
```

- rojo2 falló por ausencia de eval/plan-congelado. D pasó sus 39 pruebas. verde1 tuvo 8 fallos y verde2 pasó 71. ver1 falló en tipos y ver2 en lint. rojo3 detectó el rechazo del redactor con V activo y verde3 pasó 76. ver3 pasó 2.018. mut1 dio 77,78 %. refuerzo pasó 95 y ver4 pasó 2.037. mut2 dio 87,13 %. rojo4 tuvo un fallo de reutilización durante guardar.
- verde4 pasó 100 de 100 pruebas, 61 de G y 39 de D, con GIT_DIR=/nonexistent y sin base de datos. ver5 pasó tipos, lint, cobertura y duplicados. 88 archivos, 2.042 pruebas superadas y 3 omitidas por las condiciones Darwin y sandbox-exec de trabajador-aislado.test.ts. Cobertura de G del 100 % en sentencias, ramas, funciones y líneas. Los dos duplicados detectados quedan fuera de G.
- mut3 sobre la fuente final en una sola tanda, sin dividir. El contenido instrumentado del informe coincide con eval/plan-congelado.ts. Puntuación 88,07 % (155/176), umbral 85 %. De 331 mutantes, 155 eliminados, 21 supervivientes, 0 sin cobertura, 0 por tiempo y 155 excluidos por Stryker (130 CompileError y 25 RuntimeError). SHA-256 de reports/mutation/mutation.json `efe1536d87bdd71499aa76d93a8a1bc02e9cf51ba5eb80f6468026fe6d352327`.
- `git diff --check` y `git diff --cached --check` dieron rc 0. Los dos archivos nuevos siguen sin seguimiento. `git diff --no-index --check /dev/null <archivo>` dio rc 1 por diferencia en cada uno, sin diagnósticos de espacios. 724 líneas de código y pruebas en total.

Siguiente paso: proponer para I `eval/replica-articulo.ts` como mando que archive denominadores y estrato del control en cerrarControl antes de la variante, conserve el contador local de búsqueda, coteje cargos con E una vez integrada y gestione regla y oro, copia e índice, resultado del cribado y recibo.
