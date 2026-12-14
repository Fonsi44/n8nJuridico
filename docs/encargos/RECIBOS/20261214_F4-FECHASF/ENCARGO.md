# F4-FECHASF · Resolver el alcance de la fecha en la pregunta completa
Complejidad: muy alta (rediseño del análisis temporal y preservación de la selección de vigencia)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

Continúa F4-FECHASE y el contrato de `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:159-163`. Conserva el acumulado de fechas-consulta-e sobre `c807b5d`: SHA-256 del diff indexado `b49c7a7cc3f19a9d03577f4248abf8c79a0342f8bff298f331a327bd1714e53f`. Lee ENCARGO, RESULTADO y REVISION de `docs/encargos/RECIBOS/20261214_F4-FECHASE/` y el contraste de coordinación registrado a las 17:29:59. El dictamen devuelve #0127, #0128 y #0129. La revisión independiente está en `tmp_codex/salidas/fechase-independiente.md` del principal.

## Lo que hay que hacer

1. TDD. `src/pipeline/plan.ts:139-175` combina una acción y un argumento aprobados por separado. Su cruce permite fechar el hecho de evaluar bienes o garantías, certificar entregas o liquidar descuentos. Sustituye esa decisión por un análisis de las funciones de la fecha en la pregunta completa. Identifica el predicado normativo, el predicado que describe el hecho o procedimiento y los complementos que puede modificar el día. Acredita la consulta si el día tiene una sola función demostrable y esa función fija la vigencia. Si la expresión queda indeterminada o tiene una segunda lectura como momento del hecho, estado, cálculo o extremo de intervalo, pide precisión antes de buscar.
2. Usa el mismo análisis de función para la forma breve, la rúbrica y los distintos órdenes. Define razones comprobables para aceptar los casos de vigencia, por ejemplo una referencia explícita a la versión vigente en la fecha. Evita ampliar inventarios de palabras, autorizar por pares de nombres o resolver por el título, la fecha de ejemplo, un año incidental o el reloj. Antes de editar, comprueba los positivos heredados de inscripción y renovación y crea variantes con un anclaje inequívoco de vigencia y con un anclaje inequívoco al hecho. Si el diseño no puede distinguir de forma justificada un positivo heredado de una lectura competidora, reproduce el par mínimo, conserva ambos oráculos y eleva el choque a coordinación.
3. #0128. Identificar la disposición y decidir a qué se refiere la fecha son pasos distintos. En «¿Qué pagos exige el artículo a 2028-07-14?» y sus variantes con «el artículo 7», «la ley» y sin signo inicial, conserva la petición de precisión y cero búsquedas. Prueba los mismos cambios en un positivo anclado a la versión vigente. #0129. En «¿Qué plazo de X establecía la norma a 2028-07-14?», conserva el día para apelación, desistimiento, caducidad y preaviso cuando el día refiere a la vigencia. Recupera el análisis del especificador por su función en el sintagma. Prueba nombres fuera de los ejemplos y conserva la precisión ante opacos o adverbios.
4. Conserva #0102 y #0107, los límites del historial, la linealidad y la decisión Unicode de E. Añade negativos y controles con verbos y objetos distintos de los del contraste, con los dos órdenes, cierres «a» y «a fecha de», propuestas de día y año y un día repetido en el historial. No amplíes alcance a otras manifestaciones de fecha.
5. Prueba el flujo ordinario `runQuestion` con tres versiones ficticias distinguibles. Cuando la lectura es normativa inequívoca, una búsqueda con el día acreditado y solo el pasaje de la versión aplicable al redactor. Ante ambigüedad, `fecha_por_precisar`, cero búsquedas y ningún pasaje. Nuevas pruebas solo en los dos ficheros de pipeline, con datos sintéticos. Se conserva `tests/eval/bateria.test.ts` por el acumulado. Las regresiones automáticas existentes conservan su ejecución normal. Sin lectura manual de baterías, red o gasto.

## Comprobación previa

Repetida sobre `c807b5d` con `plan.ts` SHA-256 `bf6d50290e887773c524549d151d90ee7b94bdbb7f3fa46389b111e23442fe77`. Rc 0 y 112/112 para el independiente de D, rc 0 y 512/512 para el relevo de D, rc 1 con 32 búsquedas indebidas y cero omisiones de 128 para el relevo de E. El conector del nuevo contraste está vacío y devuelve `sin_evidencia` después de la búsqueda indebida. Para #0128, la revisión independiente observó además el pasaje intermedio `serie-1` al redactor. Repetí con `validarFechaDelPlan('2028-07-14','2026-12-14',[pregunta])`: E conserva el día para los pagos con «el artículo 7» y «la ley» y devuelve `null` con «el artículo». Para #0129, E conserva el día con apelación y devuelve `null` con desistimiento, caducidad y preaviso. Los cuatro plazos conservaban el día en D. El dictamen independiente registra 8 discrepancias de 28 variantes adicionales, en muestra separada.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas
shasum -a 256 "$d/contraste-relevo-e.sh"
/bin/zsh -e "$d/contraste-d-independiente.sh"
/bin/zsh -e "$d/contraste-relevo-d.sh"
/bin/zsh -e "$d/contraste-relevo-e.sh"
```

Huella del nuevo guion `7f4690f931506dd6109078b9ebb8d58967cad782cca9afd73162d21066642053`. Conserva los demás contrastes sintéticos de E, incluido el caso de control Unicode.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`
- `tests/pipeline/run.test.ts`
- `tests/eval/bateria.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Máximo cinco minutos por orden con cola incluida. Sin instalaciones ni archivos de entorno en raíz o web. Para producto, Postgres Docker local con la guarda y temporal propia `verif_*` del envoltorio.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
timeout -k 8 280 pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

## Aceptación

- Rojo previo y verde posterior. Cero discrepancias en 112, 512 y 128 recorridos, más los pares de #0128 y #0129 y los nuevos controles de función y versión. Las preguntas ambiguas se detienen antes del conector. Los positivos normativos conservan su fecha y su versión.
- Mutación de la fuente completa ≥85 % con las pruebas finales. Si se divide por funciones, coteja claves y mutantes multilínea contra la instrumentación completa. Registra Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas en `tmp_codex/RESULTADO.md`, con rc, duración, recuentos, omisiones y cualquier conflicto de contrato pendiente.

No hagas commit. No pares a preguntar. Si hay choque de contrato, registra el par mínimo y prosigue con los controles independientes.
