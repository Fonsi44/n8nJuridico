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

# F0-LECTORD · Validar mapas de hechos sin entrar en trampas Proxy

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Dictamen 065955 y auxiliares en tmp_codex/mesa/coordinador. Las notas de diseño que se citen se encuentran en tmp_codex/mesa/encargos.

Lee en tmp_codex/mesa/coordinador F0-LECTORC.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de LECTORC. Cierra **#0239 y #0240, ambos P2**. Aplica también el ajuste de prueba de **#0246 P3** del dictamen 065955. Lee `F0-LECTORC.d32.md` y la ampliación D de `regla-hechos.md` y su oráculo. La sesión C salió con 143 durante mutación y quedó sin RESULTADO. Coordinación repitió 104 focales y 2352 generales con una omitida.

## Lo que hay que hacer

1. Rechaza un Proxy en el registro o en cualquier nivel de su cadena antes de consultarlo o ascender por él. Exige cero trampas, incluidas las heredadas. Conserva el rechazo de accesorios propios y de `__proto__`, el diagnóstico seguro, las claves propias de texto ordinarias y el cotejo con la instantánea de descriptores de B. El recorrido debe terminar también si la trampa regeneraría la cadena, construiría un ciclo o lanzaría. Ajusta la prueba de C que espera dos consultas para que exija cero.
2. Mantén el descarte de tipos nativos por marca. Exige clonabilidad como datos simples, incluso cuando se quite el prototipo, solo tras descartar proxies y accesores y confirmar los datos propios enumerables de texto. Usa la instantánea de descriptores como única fuente de valores para el cotejo. Conserva los registros ordinarios del contexto local y de `node:vm`, con herencia admitida y con prototipo nulo. Documenta el límite para clases arbitrarias cuyo estado privado sea indistinguible mediante estas operaciones.
3. Lleva al validador real los casos de `regla-hechos.cjs`. Incluye los cuatro D32 con prototipo eliminado: `URLSearchParams` con contenido, `WeakRef`, `Intl.Collator` e iterador de array. Prueba cadena Proxy regenerada con corte defensivo, cíclica y con excepción, todas con contadores a cero. Cruza referencia, regla y ambas, por llamada individual y lote, con control de hechos vacíos válidos, datos heredados y sintéticos entre contextos. En rechazo afirma motivo fijo y cero lecturas. En el test `víspera y frontera inclusiva independientes del buscador`, elimina la lambda `buscar` y su aserción. Renombra a `aplica la redacción de la víspera y la del día del cambio` y conserva los dos controles de vigencia y la llamada al lector. La prueba de grado nDCG corresponde a UNICODE.

## Comprobación previa

Ejecuté el validador de C con los cuatro objetos inventados sin prototipo. Los cuatro se aceptaron con regla vacía. Un Proxy heredado que regenera su cadena ejecutó cinco trampas hasta el corte artificial. El oráculo ejecutó 32 escenarios de forma, 12 instancias sin datos propios y 3 cadenas con cero trampas. Reproduce los rojos en las pruebas focales.

## Archivos que puedes tocar

- eval/referencias.ts
- tests/eval/referencias.test.ts

## Tests

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para examinarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y seis tramos completos desde el inicio. Ajusta 1–82, 83–162, 163–191, 192–244, 245–300 y 301–364 a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Los nativos de D32 se rechazan y las cadenas Proxy ejecutan cero trampas. Los registros válidos de C y B se conservan. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con evidencia parcial si se agota la sesión. Cambios en los dos archivos permitidos. Cero material privado, red, actos y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
