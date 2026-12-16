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

# F4-VERIFPRUEBAS · Fijar instrucciones y límite del verificador

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Pedido 225604 sobre c1f93bee para #0009 y 191330-3. Lee docs/conocimiento/paginas/trampas-encargos.md y docs/encargos/RECIBOS/20261216_F4-VERIFICADORC/REVISION.md. Tras DIAGNOSTICOD continúa la cota anterior de 1656 y siete comprobaciones parciales en tests/pipeline/verificador.test.ts:117,138-144.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En la prueba de petición captura el system real de complete.mock.calls y compara sus nueve líneas enteras, literales y ordenadas, con una expectativa independiente fijada en el test según src/pipeline/verificador.ts:8-16. Incluye «Devuelve solo el JSON del esquema.» y el resto de esa línea. Detecta omisiones, inserciones y contradicciones. Sin trim, coincidencias parciales ni derivar la expectativa del valor importado. Sustituye las siete expresiones parciales del mismo caso conservando sus garantías y los demás casos.

2. En :117 baja la cota a 1570 bytes UTF-8 de JSON.stringify([system, jsonSchema]) con los dos valores de la misma llamada. Conserva el orden y las comprobaciones estructurales. Sustituye la exclusión redundante de :129 por validación efectiva del esquema enviado con z.fromJSONSchema de zod ya instalado. Estrecha el esquema si procede sin any ni aserciones ciegas. Comprueba con safeParse que el histórico de 4096 caracteres falla al generar y pasa al leer. Como controles positivos prueba el mismo objeto cambiando solo motivo por cada uno de total, parcial, corrección, falta hecho y sin apoyo. Conserva el parseo histórico y el camino público.

3. Solo pruebas. Sin modificar instrucciones, esquemas, fuentes, juicio, mediciones, proveedor ni gasto. Sin nuevas dependencias, sin instantáneas externas.

## Comprobación previa

Ejecuté node --import tsx con copias efímeras del system y el esquema de c1f93bee. Original 9 líneas y 1570 bytes. Al quitar la primera frase con su espacio quedan 1535, añadir ! al final da 1571 y sustituir solo por todo mantiene 1570. Las siete expresiones y el límite viejo admiten las tres alteraciones. La igualdad completa rechaza las tres y la cota nueva detecta además el crecimiento. z.fromJSONSchema disponible localmente acepta los cinco motivos y rechaza el histórico, que VerificacionSchema sí acepta.

## Archivos que puedes tocar

- tests/pipeline/verificador.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD con las tres alteraciones en memoria, documenta el rojo frente a cada regresión y el verde del original. No dejes mutaciones ni modifiques producción. Comprueba que ninguna otra diferencia de campos explica el rechazo del histórico.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```


## Aceptación

Focal y verificación verdes. Sin fuente modificada. Incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas en tmp_codex/RESULTADO.md con tiempos, rc, bytes, validación efectiva y contrastes rojo y verde. No pares a preguntar.
