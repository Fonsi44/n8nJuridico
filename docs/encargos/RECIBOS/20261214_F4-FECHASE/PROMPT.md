# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F4-FECHASE · Acreditar la función de la fecha antes de buscar
Complejidad: muy alta (contrato lingüístico común y selección de vigencia de extremo a extremo)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

Coordinación trasladó el acumulado sin cambios al nuevo worktree fechas-consulta-e en c807b5d. Trabaja solo en el nuevo árbol. Las bases antiguas identifican el origen del parche. El dictamen de D y los guiones están en el principal /Users/fonsi/Documents/n8nJuridico/. De los trece guiones ejecuta solo los sintéticos sin baterías. Excluye del repaso manual los tres históricos nombrados abajo. Context-mode obligatorio para salidas de más de 20 líneas, imprime solo conclusiones.

Continúa F4-FECHAS en `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:159-163`. Conserva el acumulado de `codex/fechas-consulta`, base `e46a692`, diff SHA-256 `9c38507731184733ae3f3059c5b21792b52e6f217c5771127744dbf388b4e388`. El dictamen de `docs/encargos/RECIBOS/20261214_F4-FECHASD/REVISION.md` devuelve #0101, #0102 y #0107. Lee ese dictamen, el encargo de D y AGENTS.md.

## Lo que hay que hacer

1. TDD. En `src/pipeline/plan.ts:92-168`, comparte el análisis de función del objeto y del complemento entre marcos cortos y largos y posiciones de la fecha. Conserva la firma y el contrato de `validarFechaDelPlan` y la selección por el flujo ordinario de `runQuestion`. Una fecha puede gobernar la versión cuando cada lectura admisible de la consulta la sitúa en esa función. Si puede fechar el hecho, el estado, la magnitud o el extremo de un intervalo, pide precisión antes de buscar, incluso con año incidental, historial que repita el día o reloj coincidente.
2. #0101 y #0102. Prueba certificación de existencias, liquidación de intereses y atrasos, evaluación de activos y pérdidas, saldos y pagos, contratación de Reyes y de Navidades. Incluye contextos breves y largos, cierres con y sin «fecha de», propuestas de día y año y controles de deícticos. Sustituye la aceptación por sufijo y los vetos por ejemplos por un criterio positivo de función. Evita excepciones ligadas al título, materia, par de palabras o fecha del fixture. Mantén las cotas y la linealidad de D.
3. #0107. Acredita el núcleo nominal y conserva su función al añadir especificación y rúbrica. «Tipos de permisos» con «el artículo de inscripción de licencias» y «plazos de recurso» con «el artículo de renovación de autorizaciones» conservan la lectura normativa de las formas simples. Las preguntas con «plazo de anteriormente» y «tipo de posteriormente» piden precisión. Añade pares sintéticos con contexto adicional y otro orden. Mantén las fronteras Unicode y eleva cualquier incompatibilidad de los controles existentes a coordinación antes de cambiarlos.
4. En `runQuestion`, usa tres versiones sintéticas con textos distintos. Las lecturas inequívocas consultan una vez con el día acreditado y entregan solo la versión correspondiente al redactor. Las ambiguas devuelven `fecha_por_precisar` con cero búsquedas y ningún pasaje de versión. Conserva las regresiones automáticas de D y los controles sintéticos de neutralidad. Los nuevos casos van en las pruebas de pipeline y usan datos sintéticos. Sin red, gasto ni lectura manual de baterías.

## Comprobación previa

Repetido sobre `e46a692` con `plan.ts` SHA-256 `e16378ad3c3b6bd2c14689f5714f2bd49f34a764a2ebcecf85f17a2983f4cc33`. Los contrastes usan proveedor y conector sintéticos. El primero pasó los 112 recorridos con rc 0. El segundo dio rc 1 con 136 búsquedas indebidas y 16 omisiones de 512. La entrega de un pasaje intermedio se reprodujo en el contraste independiente de D32 documentado en el dictamen, con conector de tres versiones.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas
shasum -a 256 "$d/contraste-d-independiente.sh" "$d/contraste-relevo-d.sh"
/bin/zsh -e "$d/contraste-d-independiente.sh"
/bin/zsh -e "$d/contraste-relevo-d.sh"
```

Huellas respectivas `c740de8e084f608294d21a669a973eb76224ae7b3a787cbbbb3b8799edfe8ab3` y `d07d48fb6e0ff165310bfc313c7ef6683523a2e58bb73ad2091d95f0d049eb56`. Repite también los trece guiones sintéticos y los dos bloques en memoria del encargo D. En los guiones históricos `contraste-105`, `neutral` y `sonda-fechas` el oráculo usa v1.1 de desarrollo. Para E se conservan las regresiones automáticas existentes y el contraste manual de neutralidad usa un caso sintético.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`
- `tests/pipeline/run.test.ts`
- `tests/eval/bateria.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Máximo cinco minutos por orden, sin instalaciones, sin archivos de entorno en raíz ni web y con Postgres Docker local y temporal propia `verif_*` para las verificaciones de producto.

```sh
GITHUB_ACTIONS=false DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
GITHUB_ACTIONS=false N8N_LIVE=0 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline tests/eval
GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
GITHUB_ACTIONS=false N8N_LIVE=0 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

## Aceptación

- Rojo previo y verde posterior de los nuevos controles, cero discrepancias de 112 y de 512 y regresiones de D conservadas. Demuestra los tres caminos por `runQuestion`: versión correcta, precisión por lectura competidora y precisión por núcleo ausente.
- Mutación de `src/pipeline/plan.ts` ≥85 % sobre la fuente completa. Si necesitas tramos por el límite de tiempo, comprueba los tramos contra el conjunto instrumentado de claves, incluidos los mutantes multilínea, con informes nuevos. Una ejecución cortada deja la puerta pendiente.
- En `tmp_codex/RESULTADO.md` indica Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, con rc, duración, recuentos, omisiones y pruebas pendientes.

## Criterio confirmado por coordinación

El registro de las 16:57:01 autoriza cambiar la expectativa de D en `tests/pipeline/plan.test.ts:601-610`. Conserva la frontera léxica Unicode 48/49 separada de la decisión semántica. En «¿Qué plazo de <X> establecía el texto aprobado en 2015 a 2028-07-14?» ambas cadenas opacas de aes piden precisión. Conserva «ñu» con el tipo explícito, excluye los adverbios y prueba nombres inequívocos en ambos órdenes. Documenta el cambio de expectativa en el resultado.

No hagas commit. No toques archivos fuera de la lista. Entrega el resultado en `tmp_codex/RESULTADO.md`.
No pares a preguntar. Si aparece un choque de contrato, registra el par mínimo, continúa con los controles independientes y deja pendiente cualquier cambio del oráculo.
