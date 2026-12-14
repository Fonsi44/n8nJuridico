# F0-ERRORES · Distinguir el fallo interno de la indisponibilidad del modelo
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0166. eval/run.ts:581-584 registra el mensaje de la excepción como incidencia. src/server/chat.ts:94-95 devuelve un error genérico.

## Lo que hay que hacer

1. En abstainOnError conservar ErrorOrdenArticulo y las ramas de errores conocidos. Tras registrar el inesperado, lanzar un Error nuevo con mensaje fijo «Error interno del pipeline», sin causa ni datos de entrada. Nunca propagar el objeto original. No cambiar el tratamiento de salidas inválidas del verificador.
2. En tests/pipeline/run.test.ts:743-755,778-784,819-825,1005-1015 comprobar el rechazo de runQuestion y createRunQuestion ante error ordinario del modelo, conector y valor lanzado ajeno a Error. Verificar una sola traza saneada de runQuestion. Inyectar marcas privadas en mensaje, propiedades y pregunta. Asegurar que ni traza ni error de salida las contienen. Mantener pruebas de caída conocida con causa, presupuesto, rechazo y orden de artículo.

Probar también error.name con identificador privado sintácticamente válido. Solo nombres de clase de lista cerrada o valor fijo. No cambiar parsePlan ni su reintento (#0180).

## Comprobación previa

Comprobé con Node que src/pipeline/run.ts:342-343 registra y luego devuelve llm_no_disponible con mensaje genérico. Los tests citados fijan esa salida. Comprobación estática. Base 257045e. Ejecuta primero las pruebas nuevas en rojo y registra el motivo antes de corregir.

## Archivos que puedes tocar

- `src/pipeline/run.ts`
- `tests/pipeline/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos incluida la cola. Pruebas focales en rojo y verde. Solo Postgres efímero del envoltorio cuando corresponda. Sin mediciones, red externa, API real ni datos privados. Da tiempo propio a las pruebas pesadas.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

El evaluador puede contar una incidencia sin respuesta con motivo constante. Una caída real del modelo sigue siendo abstención técnica. Mutación ≥ 85 % por fuente sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con rc, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
