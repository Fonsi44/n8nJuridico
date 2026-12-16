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

# H16-GANCHOSM — Reforzar las pruebas de escritura y del índice de Git

Complejidad: baja
Carril: 0

## Antecedentes

Continúa la cobertura de #0154 desde la integración de H16-GANCHOSK en `5e48130`. Este corte cubre #0250, #0251 y la contraprueba de simulación del dictamen de K. Lee `ENCARGO.md`, `RESULTADO.md` y `REVISION.md` del recibo `docs/encargos/RECIBOS/20261215_H16-GANCHOSK/` y las páginas `ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md` en `docs/conocimiento/paginas/`. El SHA256 de `REVISION.md` es `1c4d4fb2f2b2a5d44e9597fff2fe3e745a40bb26bdc9753d6666a506723a5844`. La revisión de K verificó 1044 eliminados reales de 1201 en el archivo completo, con 151 supervivientes y 6 agotados. En la repetición general se alcanzó el límite tras 20 mutantes, sin JSON final.

## Lo que hay que hacer

1. Cierra #0250 en la matriz que invoca `evaluarHerramienta` mediante `Write`, `Edit` y `MultiEdit`. Conserva los casos existentes de detección y de ruta exacta permitida. Añade para ambas vías de edición las contrapruebas de contenido inocuo fuera de la ruta permitida que ahora solo cubre la escritura. Usa las mismas familias de muestras ficticias y variaciones inocuas que ya usa `Write`. El resultado debe cambiar al variar únicamente el contenido nuevo en la misma ruta. En `MultiEdit` incluye una lista de ediciones inocuas y conserva el caso con una edición inocua seguida de la muestra que se detecta. Comprueba en cada llamada la decisión que corresponde al contenido suministrado.
2. Cierra #0251 en el doble de `rutasEnIndice` y `rutasCambiadas`. Coteja su salida con la transformación del adaptador de `herramientas/gancho.mjs`. Distingue la lista de rutas con NUL terminal, la salida vacía en una consulta real del mismo repositorio y el retorno temprano `[]` cuando se comparan repositorios diferentes. Conserva los filtros por ruta y por archivos rastreados, y el directorio desde el que resuelve cada consulta. Representa el orden de forma coherente con la fuente que lo produce. Las aserciones de pertenencia deben tolerar el orden propio de cada consulta. Conserva los recuentos y argumentos exactos cuando acrediten una llamada o un límite del contrato. Usa estados sintéticos con rutas protegidas, ajenas y vecinas para que un doble constante falle.
3. Añade la contraprueba de `REVISION.md` para cada una de las cinco variantes válidas de `git add` en modo simulación que ya aparecen en la matriz. Conserva los casos de índice inocuo. En cada caso con una ruta protegida ya preparada, el `commit` posterior debe activar el advisor y registrar exactamente una consulta al índice en el directorio esperado, sin consulta de cambios anticipados. Comprueba la traza exacta de llamadas. Separa estos casos de las órdenes sin `commit` para que una lista de consultas vacía jamás acredite la lectura del índice posterior a una simulación.
4. Mantén las pruebas autocontenidas y deterministas con los puntos de entrada públicos y datos ficticios. Conserva producción, formatos, configuración de mutación y controles. Los hallazgos #0229 y #0237 y la reparación de producción de #0154 se tramitan por separado. Deja en el resultado la correspondencia entre cada hallazgo, la contraprueba y lo comprobado.

## Comprobación previa

Verifica que `5e48130` es ancestro de la base del worktree y que `normas-cobertura.test.mjs` contiene la matriz y los dobles revisados por K. Registra el commit de base y las diferencias que afecten a estos casos. No pares a preguntar. Si la comprobación descubre que una reparación ya está presente o que la base no contiene el antecedente, deja constancia antes de cambiar la prueba correspondiente.

## Archivos que puedes tocar

- `herramientas/lib/normas-cobertura.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/normas*.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- Medición general de `normas.mjs` completo con la cola y el mismo límite de K. `GIT_DIR=/nonexistent timeout -k 4 284 pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs`
- Medición focal del mismo archivo completo mediante la cola y las suites `normas*.test.mjs`, con nombres de informes de M.

```sh
GIT_DIR=/nonexistent timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e 'import("@stryker-mutator/core").then(({ Stryker }) => new Stryker({ configFile: "stryker.herramientas.json", mutate: ["herramientas/lib/normas.mjs"], thresholds: { break: 85 }, concurrency: Number(process.env.N8N_PESADO_PROCESOS), tempDirName: "tmp_codex/salidas/stryker-h16m-focal", jsonReporter: { fileName: "tmp_codex/salidas/mutacion-h16m-focal.json" }, commandRunner: { command: "node --test --test-isolation=none herramientas/lib/normas*.test.mjs" } }).runMutationTest())'
```

Registra suites, duración, eliminados, supervivientes, casos sin cobertura y agotados. Computa los agotados en el denominador, incluidos los que Stryker marque como Killed por agotamiento del ejecutor de pruebas. Coteja con K y registra diferencias de base o inventario. Si la general alcanza el límite sin JSON final, registra la salida y el último progreso y deja esa medición pendiente. Si context-mode devuelve EPERM al ejecutar una orden autorizada, usa la terminal ordinaria con la cola y sus permisos intactos.

## Aceptación

Los casos de #0250 distinguen contenido inocuo y detectado en cada vía de escritura. El doble de #0251 representa las salidas alcanzables del adaptador y permite comprobar las consultas. Las cinco simulaciones conservan el índice y el `commit` posterior detecta la ruta protegida con una sola consulta al índice. El único cambio versionable es `herramientas/lib/normas-cobertura.test.mjs`. La focal acredita al menos un 85 % de eliminados reales. La general queda acreditada con su informe o pendiente con evidencia del límite alcanzado. #0154 sigue abierta hasta H16-GANCHOSI.
