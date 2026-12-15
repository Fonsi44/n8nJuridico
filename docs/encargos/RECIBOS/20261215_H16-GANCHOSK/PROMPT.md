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

# H16-GANCHOSK — Corregir los oráculos de las pruebas de normas.mjs

## Antecedentes

Continúa la reparación de #0154 tras la devolución de H en `tmp_codex/salidas/resto-h-revision.md`, SHA256 `8bb8933117698c9dec3a53995035e6c4975eef0a52257d9669df11eccc269712`. Lee `ENCARGO.md` y `RESULTADO.md` del recibo `docs/encargos/RECIBOS/20261215_H16-GANCHOSH/` y las páginas `ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md` de `docs/conocimiento/paginas/`.

Usa como punto de partida el `codex.diff` del recibo de H, SHA256 `bd887eb20d378471092881760823697638bb3fb0f60cc023beb8e9ac869757bd`. Comprueba la huella y aplica el diff en el worktree propio de K. Si la base cambia, adapta allí las rutas autorizadas y deja constancia. Conserva el recibo, la rama y el worktree de H. El cambio es solo de pruebas. D21 exceptúa las rutas terminadas en `.test.mjs`.

## Lo que hay que hacer

1. Corrige los tres oráculos del dictamen. Coordinación comprobó mediante un archivo local que la forma combinada de curl del caso de la línea 387 contiene un destino explícito. Retira la expectativa de denegación y deja la discrepancia del analizador con el contrato en el resultado. Coordinación también comprobó en un repositorio descartable que la combinación de `git commit` de la línea 178 sale con código 128. Retira la expectativa positiva y conserva el caso válido de cambios rastreados y las pruebas independientes de alcance. En los casos de `rutasCambiadas` de la línea 151, el doble debe reproducir el filtrado por rutas del adaptador de `gancho.mjs`, incluida la raíz desde la que se resuelven. Comprueba argumentos y resultados alcanzables con rutas afectadas, externas y vecinas de nombre parecido.
2. Revisa todas las matrices añadidas por H, incluidas las familias de escritura de Bash y de código, alcance del índice, destinos de sed, claves de fallo, selección de herramientas, avisos y consultas. Para cada expectativa que dependa de la interpretación de una orden, exige una entrada válida con semántica determinada y una decisión respaldada por el contrato vigente. Consulta primero las suites y páginas del proyecto. Si falta evidencia, usa una referencia local o una reproducción mínima con datos sintéticos cuando esté autorizada. Mantén las cadenas de las pruebas como datos inertes. Una orden inválida o dudosa queda fuera de las expectativas de decisión. Revisa las expectativas positivas y negativas que hereden la misma suposición aunque no estén señaladas en el dictamen.
3. Coteja los dobles con los contratos observables de sus adaptadores. Devuelve estados coherentes con los argumentos y el estado de cada caso. Añade contrapruebas donde un doble constante podría ocultar el error. Conserva entradas públicas de `normas.mjs`, pruebas autocontenidas y deterministas y rutas ficticias. En `tmp_codex/RESULTADO.md` registra por familia qué oráculos se conservaron, corrigieron o retiraron y con qué evidencia. Anota por separado los posibles defectos del contrato o del analizador, con referencia y observación, para que coordinación decida su tramitación.
4. Mantén el límite de unas 1 000 líneas de diff para la entrega total y las dos rutas de prueba autorizadas en H. Conserva las pruebas existentes, la producción, los contratos de D18 y D19, los controles y la configuración versionada de mutación.
5. Repite la medición general y la focal de `normas.mjs` completo con la cola y la configuración vigentes. La focal reúne las suites `normas*.test.mjs` con el mismo método de H y acredita un mínimo de 85 % de eliminados reales. En ambas registra suites, duración y recuentos de eliminados, supervivientes, sin cobertura y agotados. Los tiempos agotados permanecen en el denominador, incluidos los resultados clasificados como Killed por Stryker cuyo único fallo sea timeout del ejecutor de pruebas. Coteja el resultado con H e indica las diferencias de base o de inventario. Si la medición general alcanza el tiempo autorizado sin informe final, registra el punto alcanzado y deja esa puerta pendiente. Si context-mode devuelve EPERM al ejecutar una orden autorizada, usa la terminal ordinaria con la cola y sus permisos intactos.

## Comprobación previa

Cotejé la huella y `git apply --check` del parche de H en `0497659`. El parche añade únicamente `normas-cobertura.test.mjs`. H informó 1070 eliminados sobre 1201 en la focal (89,09 %) y 16 mutantes completados en la general antes de agotar 284 s. Estos datos sirven para comparar. K debe producir su propia evidencia. Postgres queda fuera porque se prueban las entradas públicas de Node y sus dobles.

Complejidad: alta (cotejo de oráculos y mutación del archivo completo)
Carril: 0
Skills: superpowers:verification-before-completion

## Archivos que puedes tocar

- `herramientas/lib/normas-cobertura.test.mjs`
- `herramientas/lib/normas-cobertura-adicional.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/normas*.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- Medición general del archivo completo con el límite de H. `GIT_DIR=/nonexistent timeout -k 4 284 pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs`
- Medición focal del archivo completo con la cola. Usa los nombres de informes de K para preservar los de H.

```sh
GIT_DIR=/nonexistent timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e 'import("@stryker-mutator/core").then(({ Stryker }) => new Stryker({ configFile: "stryker.herramientas.json", mutate: ["herramientas/lib/normas.mjs"], thresholds: { break: 85 }, concurrency: Number(process.env.N8N_PESADO_PROCESOS), tempDirName: "tmp_codex/salidas/stryker-h16k-focal", jsonReporter: { fileName: "tmp_codex/salidas/mutacion-h16k-focal.json" }, commandRunner: { command: "node --test --test-isolation=none herramientas/lib/normas*.test.mjs" } }).runMutationTest())'
```

## Aceptación

Los tres oráculos objetados quedan corregidos y la revisión por familias acredita que las expectativas restantes corresponden al contrato y a entradas determinadas. Los dobles permiten verificar efectos alcanzables. Los defectos observados quedan registrados aparte. Solo se versionan pruebas. La medición focal del archivo completo acredita al menos un 85 % sin computar agotados como eliminados. La medición general queda acreditada con su informe o pendiente con evidencia del límite alcanzado. #0154 sigue abierta hasta H16-GANCHOSI.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
