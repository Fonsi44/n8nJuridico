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
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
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

# F4-FECHAPRECISAR · Separar la fecha de consulta del año que sitúa la norma o el ejercicio
Complejidad: alta (alcance temporal, hechos y conflicto entre referencias jurídicas)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Asignación de Claude del 17/12 a las 08:09:15 y criterio acordado a las 08:10:48. Producto, Fase 2. Se parte de main y se conserva la protección de F0-ANIOSD y sus ajustes posteriores. Lee docs/encargos/RECIBOS/20261214_F4-FECHASG/REVISION.md y docs/conocimiento/paginas/trampas-encargos.md. La búsqueda de fecha_por_precisar y validarFechaDelPlan en documentación y pjm señala conflicto por año contextual. pjm precheck de plan.ts y su prueba recoge las devoluciones de FECHAS y #0228. No uses las ramas devueltas. No leas evaluaciones, preguntas reales ni soluciones de batería. No introduzcas identificadores, literales de evaluación ni excepciones por objeto, año, materia o número.

## Lo que hay que hacer

1. Lee la regla previa y la matriz independiente en /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/fecha/ (regla.md y contrastes.ts). Solo lectura. SHA-256 respectivos 7e329d63780d01072adac31b77267de0ff35a310a85caa9d070b355d853f3bef y e1f6512f81b111de7695f24f3a45b6a42f61accf864ee0b45a3bc9329917d6b8. Escribe pruebas propias primero, comprueba los rojos y registra el motivo antes de tocar producto.
2. En validarFechaDelPlan distingue el papel de cada mención en el turno del usuario antes de cotejar la propuesta. Limita la recuperación de fechas antes rechazadas al par formado por un día o mes que rige la consulta normativa y un año inequívocamente contextual que identifica la aprobación de la disposición o el cierre del ejercicio. Dos menciones en el mismo turno. Conserva el día propuesto si concuerda a la granularidad observada. No infieras una fecha por ser más precisa o por coincidir con el reloj. Si faltan indicios conserva la duda.
3. No uses la fecha de pago o firma como fecha normativa (#0148), ni elijas entre hoy y una vigencia distinta al comparar (#0149). Cubre la función sintáctica, incluida negación, puntuación, cambio de sujeto y fecha de vencimiento intercalada. Una fecha asociada al hecho dentro de una pregunta sobre la ley sigue siendo del hecho. No cambies el contrato de consulta sin pista temporal, los casos de importes o artículos, la validación del historial ni las fechas ordinarias inequívocas. El historial con otra fecha incompatible impide recuperar. No modifiques los límites del conector, los prompts ni el juez.
4. Prueba que se conserva la decisión al sustituir materias y especificadores (incluido #0150), con y sin mención de versión vigente (#0151). Incluye variaciones de posición y concordancia, días distintos del primero, fechas inválidas, Unicode, importes ambiguos, un ancla en cada turno, año de reforma, intervalos y propuestas incidentales. Usa matrices deterministas o propiedades con semilla fija. Mantén todas las pruebas existentes, incluidas las negativas.

## Comprobación previa

En src/pipeline/run.ts:96–100 la función recibe la propuesta y los mensajes originales. En src/pipeline/plan.ts:90–95 un conjunto de dos fechas distintas devuelve null sin examinar su relación. Las dos familias afectadas se pueden probar sin modelo. Guion sintético independiente, 216 contrastes (dos pares de años, tres materias por par, 33 pruebas por materia y nueve controles por par). Rojo observado por coordinación en d0e7d28a con node --import tsx tmp_codex/mesa-resto/fecha/contrastes.ts, rc 1. Fallan 58 de 216, las 24 referencias, sus 24 variantes Unicode, ocho hechos y dos comparaciones con hoy. Los otros 158 controles pasan. Versiones del repositorio tsx 4.23.15 y Vitest 5.1.2. No hay API ni dependencia nueva. La matriz contrasta la función y las pruebas de run verifican el corte previo al conector.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Máximo cinco minutos por orden con espera incluida. Sin red, proveedor, costes, lectura de secretos ni medición real. Solo Postgres local desechable del verificador cuando corresponda. En la primera pasada ejecuta las pruebas de plan y la matriz por separado, luego repite en verde con las restantes.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_offline=true
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/fecha/contrastes.ts
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Sin regresión temporal en plan y run. Matriz independiente completa sin fallos y propiedades propias que varíen el contexto y demuestren los límites de la recuperación. No aceptar una fecha falsa para evitar la abstención. No debilitar verificaciones existentes. Mutación real del archivo completo ≥85 % sin contar agotados como muertos.
- Registra en tmp_codex/RESULTADO.md Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con tiempos, códigos, recuentos y residuos. Informa toda ambigüedad y discrepancia. Solo Claude medirá el efecto con control y variante. No atribuyas aciertos jurídicos a la mera desaparición de una abstención.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y sigue con las comprobaciones independientes.
