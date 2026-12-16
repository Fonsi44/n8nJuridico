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

# T49-INTEGRARD — Conservar el índice original del reintento y explicar el doble fallo

Complejidad: alta (estado de Git, reintento y recuperación ante fallos)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

Para la entrada D21 en trampas-encargos.md puedes condensar redacción sin perder fuentes ni casos. Respeta 60 líneas y 6144 bytes.

## Antecedentes

Repara #0165. Lee D21, D24, D27 y los archivos ENCARGO.md, RESULTADO.md y REVISION.md de `docs/encargos/RECIBOS/20261216_T49-INTEGRARC/`. El dictamen es NO por pérdida del índice en reintento y diagnóstico perdido si falla la recuperación. Regla y corpus cotejados por coordinación el 16/12 a las 14:22. Usa solo el árbol nuevo para D y repositorios temporales del fixture para ejercitar el CLI. No uses las ramas, árboles ni recibos de entregas previas como destino.

## Lo que hay que hacer

1. Coteja `shasum -a 256 docs/encargos/RECIBOS/20261216_T49-INTEGRARC/codex.diff` con `8cb48b0138974824aecdb4a2c20f5fb0050b1cfabae8ada31b168ae948764e4e`. Ejecuta `git apply --check docs/encargos/RECIBOS/20261216_T49-INTEGRARC/codex.diff` y luego `git apply docs/encargos/RECIBOS/20261216_T49-INTEGRARC/codex.diff`. Ante discrepancia documenta el bloqueo sin forzar. Entrega el acumulado sobre C, incluidos sus tests.
2. En herramientas/codex.mjs de C, líneas 476–479 y 501–511, decide el reintento comprobando por separado el commit previo con mensaje y autoría, el índice original contra HEAD y los cambios locales, incluidos archivos nuevos. Hazlo antes de escribir en el índice, restaurar copias o preparar rutas. Un cambio preparado no operativo impide el reintento incluso en ruta permitida con árbol igual a HEAD. Mantén la excepción del resumen operativo versionado, el veto de configuración preparada y el diagnóstico de rutas ajenas. No impongas índice limpio al primer commit. Conserva los cotejos tras la preparación y el rebase.
3. En 513–516 preserva el error original si falla la reposición del índice o la retirada del creado al faltar originalmente. Comunica ambas causas distinguibles en la salida del CLI con tarjeta y ruta afectada. Si la recuperación es imposible, indica el estado pendiente sin afirmar que se recuperó. Evita publicación, cierre y retirada del árbol. Mantén el rechazo original cuando la recuperación sí termina.
4. Para D21 añade en `docs/conocimiento/paginas/trampas-encargos.md` una entrada breve con el caso HEAD A, índice B y árbol A, la comprobación previa y el diagnóstico doble. Actualiza fecha y fuentes con la revisión de C y la herramienta. Conserva título, slug y contenido anterior para mantener el índice vigente. No edites otras páginas ni controles de reutilización de ramas, ganchos, auditoría o verificación.

## Comprobación previa

El parche de C aplicó en limpio con git apply --check en 96330474. Coordinación reprodujo en fixture temporal el rojo de REVISION.md pese a 106 pruebas del CLI y 419 de herramientas verdes. Con commit válido y mensaje correcto, preparó otra versión de src/f1.ts y repuso solo la copia local desde HEAD. El diff del árbol contra HEAD quedó vacío y add -A borró la versión preparada. El CLI devolvió 0 y retiró el worktree. El segundo defecto se confirmó por lectura. Una excepción al escribir o retirar el índice se propaga antes de construir el diagnóstico original. Reproduce ambos rojos en C antes de corregir. No interviene Postgres.

## Archivos que puedes tocar

- `herramientas/codex.mjs`
- `herramientas/lib/codex.test.mjs`
- `docs/conocimiento/paginas/trampas-encargos.md`
- `tmp_codex/RESULTADO.md`

## Tests

Amplía el fixture de Git temporal de C, con CLI real contra el repositorio desechable y dobles solo para inyectar fallos u observar operaciones. Incorpora el corpus como pruebas ejecutables.

- Con commit, mensaje y autoría válidos prepara B sobre A en src/f1.ts. Restaura únicamente el archivo local a A. Demuestra que diff HEAD está vacío y diff --cached HEAD conserva B. Exige rechazo previo a add y restore y comprueba el blob B en el índice. Repite con retirada preparada y archivo repuesto, alta preparada sin copia local y ruta ajena visible solo en índice. Distingue rechazo de alcance y reintento con preparación pendiente.
- En cada rechazo compara antes y después HEAD, main, índice completo en bytes o ausencia, entradas y marcas de ls-files -v --stage, copias operativas y archivos locales con sus ausencias, recibo y permanencia del árbol. Exige que no se publique ni se ejecuten puertas posteriores. Evita que la propia observación refresque el índice entre capturas.
- Fuerza un rechazo identificable del primer commit y verifica recuperación normal de preparación parcial. En variantes separadas provoca además un fallo al reponer el índice existente y al retirar el creado desde ausencia inicial. Inyecta el error solo en la recuperación de esa ruta en el proceso de prueba, sin cambiar permisos del sistema ni introducir opciones de prueba en producción. Acredita que se alcanzó la operación exacta. Exige salida fallida con causa original, causa secundaria, tarjeta y ruta, sin publicación y con árbol disponible. Comprueba los demás estados preservables.
- Conserva los controles positivos de primera entrega y reintento limpio, resumen operativo, mensaje incompatible, cambios pendientes, configuración preparada y copias ausentes. Mantén UTF-8 estricto en las tres fases, U+FFFD literal, espacios, renombres, veto conjunto de Stryker y rutas ajenas, rebase y cierre binario Latin-1 de be33d3c.

Ejecuta desde la raíz con cola común en las órdenes pesadas y sus reintentos, cinco minutos como máximo por orden. El ejecutable permanece fuera del patrón de mutación de herramientas.

- `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`

## Aceptación

El reintento con preparación oculta falla sin destruirla. Los casos de recuperación fallida muestran los dos motivos y conservan el árbol para intervención. Mantén los positivos y el corpus de C. Registra base, huella, rojos y verdes por caso, puertas y cualquier limitación del entorno, incluido Seatbelt si reaparece. No alteres controles para obtener un verde.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
