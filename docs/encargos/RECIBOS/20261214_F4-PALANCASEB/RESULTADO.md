# F4-PALANCASEB · Atribución del gasto en cada envío

Base recibida `942700bb3e3dc655efef20dd0f47198949fb875c`. Frente a `0fe8494` no hay cambios de base en las rutas de evaluación. Comprobé antes de editar que el árbol coincidía con el índice de E y que el SHA-256 de `git diff --cached --binary` era `4c5f7cfcdbd1ac3a908eaef38cb02510a7773164bdb63455e2cb48726ad0f4f1`. Revisión de E con SHA-256 `d49c4b14b75ea42cb702e1c31a545a298158c9533d1ff96ee08ba2aabdbb504c`. La devolución del principal y #0106 coinciden. El índice conserva E. La reparación queda en el árbol de trabajo.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones aplicables. La ficha local `encargo-codex` excluye al ejecutor. Integrar y cerrar la sesión de coordinación quedan fuera del encargo.
- `superpowers:systematic-debugging` para contrastar la reserva, la petición inicial y la delegación en cada reintento.
- `claude-api` para comprobar los tipos de Messages en el SDK local 1.19.0, incluidos el bloque de texto y la caché. Sin red, credenciales ni API.
- `superpowers:test-driven-development` para reproducir los fallos, pasar a verde y refactorizar.
- `superpowers:verification-before-completion` para cotejar las sondas, pruebas, bases temporales, huellas y mutantes.

## Bloqueado

PENDIENTE

## Cambiado

- `eval/gasto.ts` comparte la correspondencia exacta de sistemas, verifica cada emisión antes de delegar, limita las incidencias públicas y detecta claves completas repetidas al ordenar.
- `eval/run.ts` usa esa correspondencia al entrar al limitador. Mantiene independiente la cota y conserva la etapa esperada antes de la espera.
- `eval/cli.ts` conserva los bytes de E. Ya inyectaba un único libro y una observación para ambos modelos.
- `tests/eval/gasto.test.ts` añade cruces de las cuatro etapas, entradas inseguras, transparencia, reintentos, incidencias JS y colisiones. Los controles directos de E salvo el paso sin contexto llevan el sistema correcto.
- `tests/eval/run.test.ts` reproduce la mutación por el llamador y el contador, el sufijo y el cambio de sistema con la misma cota, con proveedor real y cliente en memoria.
- `tests/eval/cli.test.ts` exige igualdad de consulta y cierre en la integración aislada con totales de 12 y 21 µ€.
- `tmp_codex/RESULTADO.md` documenta la intervención y remite a evidencias en `tmp_codex/salidas/`.

## Encontrado

El proveedor construye los parámetros tras la espera y reutiliza el bloque en cada reintento. Comparar solo el modelo permitía atribuir una petición de plan al redactor. El fallo es sintético. No hay constancia de esas mutaciones en la cadena actual. Se conserva solo la concordancia al emitir. El observador inspecciona descriptores de datos propios, rechaza accesores y proxies sin invocarlos y trata los errores de inspección dentro de `observar`. Ante discordancia la reserva conserva la identidad prevista y la notificación sigue sumando, sin proyectar uso. Si se liquida sin uso acreditado, la comprobación de fila de E añade también `fila`.

Las cuatro posiciones ordinales son necesarias para colisionar. Se compara cada par contiguo en la copia ordenada. Dos reservas con la misma clave producen dos registros y dos cargos. La incidencia se vuelve a calcular en cada consulta y cierre porque los registros de la réplica se conservan. Se comprobó también una diferencia firmada de −2 µ€ con total 2 y cargo 4 mediante una notificación sintética ajena a la liquidación.

El gasto real es 0 €. Todo importe de ensayo es sintético. El contador de entrada ordinaria excluye la caché. No se midió Sonnet ni se llamó a Anthropic, BOE o fuentes externas. Sin `pnpm eval`, lectura de secretos, cambio de tarifas, controles, juez, baterías o prerregistro. #0009 se mantiene aparte.

### Huellas por ruta

Primer campo de cada línea en la entrada y al terminar, respectivamente, bajo `salidas/bytes-entrada.txt` y `salidas/eb-bytes.txt`.

```text
999043b6e9c532e5745fcae3802162fd59dd9deafd026fe818917e60794c509c 999043b6e9c532e5745fcae3802162fd59dd9deafd026fe818917e60794c509c eval/cli.ts
b024ec90260c1b7f35b5091a3c2137696e444e6f9d23b5f113a84610c2e516f7 6994f699b15e46b899c4a897ebbb1008f80a156e73fe4516321e13baaa9e65e3 eval/gasto.ts
2082a0d26841af07a06e47f8b153ae71ee2b5e32dfa6998798a0f93183d244b5 78f2985b77dd5ade4a0f512d94b0d247d56a72ffe2663d17ff9df862eefa76ad eval/run.ts
c0b50721cddc20ec12e53b78e079b831fee9a52cde44c5be74188a47f9bf2263 c1507d7e50ee57720d109070114cac053e61514db901648886b60c5eb769720e tests/eval/cli.test.ts
4f1e6193887f578cb01aa34323e7a8dc96d287c3ac9e8bcc6edbe14af06793ed b72c724fa321248d26309798c22442367f466b61851bd74eec530d480abde10e tests/eval/gasto.test.ts
4de52f915f58a6322abaf318e248c336dea74514b0f9c431a4c1cbc076b6684f a3e6cf2ef0be04db9a71a63acbdd67e7b2b99985aa554b4bab4981d1e8eb516c tests/eval/run.test.ts
```

### Pruebas y aislamiento

- En rojo, 17 fallos y 300 correctas en siete archivos. Las cuatro discrepancias del limitador, los cruces, entradas inválidas, reversiones y 429 no señalaban la etapa. Se publicaba el marcador y se daban por completas las claves duplicadas. El control estable pasó. Después pasaron 317 de 317. Otro rojo aisló un array con propiedades `type` y `text` haciéndose pasar por bloque, con 1 fallo y 65 correctas. Se excluyó ese caso. La focal final dio **319 de 319**.
- `pnpm verificar --sin-mutantes` terminó con tipos, lint, cobertura y duplicados correctos. 87 archivos, 2.033 correctas y 4 omitidas de 2.037. Ramas de gasto 99,42 % y de run 96,43 %. CLI excluida de cobertura por la configuración vigente. La repetición detallada dio los mismos totales. `eb-omitidos.txt` identifica el llavero temporal de macOS por `security create-keychain` con rc 50, más tres de `tests/expediente/adaptadores/trabajador-aislado.test.ts`. La línea 60 requiere otro sistema y las líneas 223 y 233 requieren que la prueba de `sandbox-exec` de la línea 11 devuelva cero. Se ejecutó en Darwin.
- La prueba de `tests/eval/run.test.ts:578` se ejecutó en 112 ms en la repetición detallada. Con dos pools, esquema temporal y gasto ajeno, comprobó dos cargos propios de 92 µ€ tras redondeo por fila, 184 µ€ de coste propio, saldo 0,120276 € y cero reservas abiertas. El esquema se borra en `finally`.
- Verifiqué que el destino del envoltorio `herramientas/lib/postgres.mjs` en modo local está restringido a 127.0.0.1:5433 y bases `verif_*`. Contenedor Docker del proyecto en ese puerto. `.env.local` ausente en este árbol. Catálogos en `eb-*-pre.txt`, `-durante.txt` y `-post.txt`. Concurren colas de otros trabajos. Las bases ajenas que aparecieron en los listados no se utilizaron. En el rojo inicial el segundo muestreo capturó la base. El rojo breve de forma terminó antes del muestreo, sin test de BD ni base residual.

### Mutación

Usé el `Instrumenter` local 10.1.1 resuelto desde el núcleo de Stryker, la ruta absoluta de cada fuente, su contenido completo y `mutate: true`, con las opciones del esquema local y `stryker.config.json` (`plugins: null`, `excludedMutations: []`, `ignorers: []`). `eb-estatica-{gasto,run,cli}.txt` contiene los inventarios previos al comprobador, con líneas y columnas desde uno para ambos extremos, mutador y sustitución. Solo acreditan qué claves se esperan. Para los resultados se toman exclusivamente informes nuevos de EB, nunca los de E.

La orden completa de run agotó 280 s con 492/1.116 en el último avance. El intento 1–391 agotó el mismo plazo con 328/493. En ambos casos quedó el JSON de gasto, comprobado con `cmp`, que se descartó para run. Las dos bases propias persistían con cero conexiones. Tras contrastar cada nombre con los catálogos y comprobar la ausencia de clientes, borré exclusivamente `verif_27990_1797259567169cae6bbeea40d5bcc` y `verif_39366_1797259868046535df48dc63e127d` sin forzar desconexiones. Retiré los directorios generados `sandbox-VDEu6M` y `sandbox-kHRs7P` tras cotejar su origen, fuente de gasto y mutantes de run. Evidencia en `eb-mut-run-1*` y `eb-mut-run-1-391*`.
