# H16-GANCHOSH — Reforzar las pruebas de comportamiento de normas.mjs
Complejidad: alta (matriz de comportamientos existentes y mutación del archivo completo)
Carril: 0
Skills: superpowers:verification-before-completion

## Antecedentes

Prepara la reparación de #0154. La segunda devolución de H16-GANCHOSF deja tres P2 que se tramitan después en H16-GANCHOSI. Este corte se apoya en main vigente antes de incorporar la reparación de F. Los informes focales de F señalan 578 supervivientes en `herramientas/lib/normas.mjs`, con concentración en las familias de escritura de Bash, alcance del commit, análisis de código y extracción de destinos de sed. En esa pasada no entraron las suites de frontera, advisor y lecciones. Lee `docs/conocimiento/paginas/ganchos.md`, `docs/conocimiento/paginas/ganchos-codex.md` y el resumen de mutación de H16-GANCHOSF en su recibo.

## Lo que hay que hacer

1. Añade pruebas Node del comportamiento vigente de `normas.mjs` en la nueva suite. Empieza por las cuatro familias señaladas, en ese orden de supervivencia, y pasa a las siguientes familias de mayor supervivencia solo si hace falta para alcanzar la puerta. Aprovecha los oráculos y fixtures de `normas.test.mjs`, `advisor.test.mjs` y `frontera.test.mjs` cuando encajen. Usa las entradas públicas, datos ficticios y repositorios descartables cuando haga falta Git. Comprueba resultados y motivos, incluyendo casos positivos, negativos y límites. No cambies código de producción, pruebas existentes, contratos de D18 o D19, configuración de Stryker ni controles.
2. Mantén las pruebas autocontenidas y deterministas. Limita la entrega total a unas 1 000 líneas de diff, contando todos los archivos. Si el objetivo requiere más, divide por familia, deja en este corte el refuerzo que quepa y registra qué familia queda pendiente para otro encargo. Usa el segundo archivo solo si ayuda a separar familias dentro del mismo límite. Los casos tienen que pasar contra el comportamiento vigente respaldado por el contrato. Registra los comportamientos dudosos y los defectos observados por separado, sin convertirlos en expectativas. Demuestra que las pruebas detectan cambios de comportamiento con el informe de mutación, sin cambiar producción para forzar un rojo.
3. Mide `normas.mjs` completo. Usa la configuración versionada sin editarla y el informe JSON con desglose por archivo. Comienza comparando con las suites pertinentes de main para separar cobertura existente y añadida. Registra las suites utilizadas, eliminados, supervivientes, sin cobertura y tiempos agotados. Puntúa sin dar crédito a agotados. Los informes por función pueden orientar casos, pero no sustituyen el informe por archivo. Limita cada orden al tiempo autorizado y, si el informe completo no termina, registra el punto alcanzado y deja la puerta pendiente. No presentes una estimación como aprobación.

## Comprobación previa

La inspección de main localiza las familias del informe en las entradas públicas que ya cubren de forma parcial las suites existentes. En el informe de F, las cuatro familias suman 298 supervivientes. Es una priorización inicial, no una medición de H sobre main. D21 exceptúa archivos terminados en `.test.mjs`. Postgres queda fuera porque las comprobaciones son locales y de Node.

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/normas-cobertura.test.mjs herramientas/lib/normas.test.mjs`
- Si se añade el segundo archivo, ejecutar también `GIT_DIR=/nonexistent node --test herramientas/lib/normas-cobertura-adicional.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- Medición general del archivo completo: `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs`. Informa de su duración, mutantes completados y límites por separado. La repetición general comprobada por coordinación llevaba 26 de 1 894 mutantes de los dos archivos a los tres minutos.
- Medición focal del archivo completo con la cola, adaptada de RESULTADO de F (líneas 45–46). El patrón incluye la suite vigente y todas las nuevas de este corte. Comprueba el 85 % a partir del informe, con agotados separados.

```sh
GIT_DIR=/nonexistent timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e 'import("@stryker-mutator/core").then(({ Stryker }) => new Stryker({ configFile: "stryker.herramientas.json", mutate: ["herramientas/lib/normas.mjs"], thresholds: { break: 85 }, concurrency: Number(process.env.N8N_PESADO_PROCESOS), tempDirName: "tmp_codex/salidas/stryker-h16h-focal", jsonReporter: { fileName: "tmp_codex/salidas/mutacion-h16h-focal.json" }, commandRunner: { command: "node --test --test-isolation=none herramientas/lib/normas*.test.mjs" } }).runMutationTest())'
```
- `node herramientas/saber.mjs lint`

## Archivos que puedes tocar

- `herramientas/lib/normas-cobertura.test.mjs`
- `herramientas/lib/normas-cobertura-adicional.test.mjs`
- `tmp_codex/RESULTADO.md`

## Aceptación

Las pruebas nuevas pasan en main y refuerzan el contrato vigente de las familias priorizadas. Solo se versionan pruebas. El informe de mutación de `normas.mjs` completo acredita al menos el 85 % sin computar los tiempos agotados como eliminados. Deja en el resultado la selección de suites y el desglose reproducible. #0154 sigue abierta hasta H16-GANCHOSI.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
