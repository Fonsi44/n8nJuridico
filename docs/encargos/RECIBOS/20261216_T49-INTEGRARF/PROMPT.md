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

# T49-INTEGRARF — Conservar los cambios ocultos en primera entrega y reintento

Complejidad: alta (índice Git, conversión de salida y conservación del trabajo local)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara #0165 tras dos P2 de D32. Desde la primera orden usa `export pnpm_config_offline=true`, solo el almacén local acreditado del repositorio principal, sin copiar cachés de árboles hermanos, y lock congelado. Si falta caché, deja constancia en Bloqueado sin intentar descargas. Mantén la cola común en todos los reintentos. Lee D21, D24, D27 y ENCARGO.md, RESULTADO.md y REVISION.md de docs/encargos/RECIBOS/20261216_T49-INTEGRARE/. Solo el fixture sintético desechable puede simular operaciones de integración o variar configuración local de Git. No cambies controles, ganchos, configuración real ni reglas de reutilización.

## Lo que hay que hacer

1. Crea tmp_codex/RESULTADO.md con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas y actualiza cada puerta. En tu árbol nuevo comprueba `shasum -a 256 docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff` igual a a8c53a7eb0dd1bdf51a3928c9bee82ec9a48216ba52177e828a4463187b4fd80. Ejecuta `git apply --check --numstat docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff` y exige solo CLI (+126 −20) y prueba (+445 −15). Aplica una vez `git apply docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff`. Ante discrepancia documenta el bloqueo. No apliques D. Mantén el diff acumulado por debajo de mil líneas reutilizando los casos de E.
2. Primero reproduce ambos rojos. En herramientas/codex.mjs:441–455 y 513–535 comprueba las rutas marcadas no operativas en primera entrega y reintento antes de restore, add o publicación. Rechaza una divergencia oculta aun en una ruta autorizada. En primera entrega coteja la representación de la entrada del índice original de etapa cero, permitiendo preparación autorizada. No impongas limpieza global ni uses HEAD como única referencia. En reintento conserva además limpieza de índice y árbol, mensaje y autoría.
3. Comprueba los bytes esperados de salida según atributos y conversiones de Git, sin recortar ni decodificar el contenido ni fiarte de la normalización de entrada. No ejecutes filtros externos nuevos. Si usas cat-file --filters comprueba antes que la ruta no activa un controlador externo. Ante representación indeterminada o fallo de lectura rechaza sin publicar. Conserva detección de bajas, tipo, modo, rutas literales, NUL y UTF-8 estricto en nombres. No sigas destinos de enlaces ni refresques o desmarques el índice original. Conserva copias operativas legítimas, resumen versionado y vetos de configuración de E.
4. Deja en Encontrado la propuesta D21 acumulada de E y F lista para incorporar a trampas-encargos.md, con ubicación, fuentes y fecha, los dos casos de F y las comprobaciones preventivas. Coordinación la incorporará por separado. No edites documentación.

## Comprobación previa

Parche comprobado sobre 9fbfed34. En las dos sondas de coordinación el CLI devolvió 0, avanzó main sintética y retiró el árbol. En la segunda se había ampliado un positivo, de ahí que su prueba figure verde. En memoria verifiqué con herramientas/codex.mjs que una copia CRLF da la misma huella de entrada con core.autocrlf=input y true mientras la salida esperada es LF y CRLF respectivamente. Reproduce desde el fixture de E sin depender de salidas externas.

## Archivos que puedes tocar

- `herramientas/codex.mjs`
- `herramientas/lib/codex.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- Amplía el reintento de E:308–381 con commit válido de src/f1.ts en LF, core.autocrlf=input, assume-unchanged y solo CRLF en disco. Prueba que coincide la huella de entrada pero se rechaza antes de preparar. Positivos LF limpio y CRLF legítimo con conversión de salida true o eol=crlf. Conserva la matriz de marcas simples y combinadas, bajas y modificación de tamaño y fecha iguales.
- Primera entrega de E:435–451 con cambio permitido visible, copia operativa legítima e informeDe() en informe.json. Añade otra.md versionada antes de crear el árbol, marca assume-unchanged y cambia su contenido local. Crea un negativo separado del positivo original. Incluye ruta ajena y autorizada, skip-worktree, baja y cambio solo CRLF. Para ruta marcada permitida con HEAD A e índice B comprueba éxito con disco B y rechazo con disco A o C oculto.
- En rechazos previos exige salida fallida por el motivo correcto con tarjeta y ruta, sin restore, add, publicación ni retirada. Compara antes y después bytes o ausencia de índice, entradas y marcas, disco, ausencias, HEAD, rama, main y recibo sin refrescar el índice. Mantén el corpus de E incluido doble fallo, configuración preparada incluso listada, rebase y cierre Latin-1.

Desde la raíz, cinco minutos como máximo por orden y cola común en las pesadas.

- `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `git diff --check`

## Aceptación

Ambos rojos observados y corregidos sin pérdida de contenido, controles de preparación y conversión legítimas verdes y corpus completo de E conservado. El ejecutable permanece fuera del patrón de mutación de herramientas. Registra base, huella, evidencia por caso, puertas y cualquier limitación del entorno. D21 solo en RESULTADO.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
