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

# F4-SERIES · Citar series e intervalos sin añadir unidades implícitas

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Producto, Claude 17/12 08:07:33 y coordinación 08:15:53. Alternativa de producto a UNIDADES retenida. eval/judge.ts:141,191 reaudita con el mismo auditDraft. No modificarlo. Lee el apartado de a77caa3b y #0311. Solo después del fin de la terna. Lee docs/evidencia/2026-12-16-medicion-diagnostica.md (a77caa3b), docs/superpowers/specs/2026-12-11-chat-juridico-design.md §5.1, docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md (audit.ts), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Solo el cambio de producto indicado. No cambies juez, umbrales, batería, contratos públicos, instrumentación ni evidencias. Sin ensayos reales.

## Lo que hay que hacer

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

1. Cambia solo WRITER_SYSTEM en src/pipeline/prompts.ts. Inserta después del mínimo de cita y antes de «No escribas comentarios» esta línea exacta, sin alterar ninguna otra instrucción.

```text
Si una lista o un intervalo tiene una unidad compartida o implícita, escribe en esa línea solo la cita literal completa con su contexto y el marcador [E#]. Conserva todos los valores, su orden, sus unidades y sus condiciones. No recortes la serie ni repitas o reformules cifras fuera de la cita.
```

2. No añadas ejemplos de batería, lógica por caso, transformación del borrador ni llamadas nuevas. Mantén PLANNER_SYSTEM, writerUserMessage y escapes, verificador, auditoría, juez y reglas de abstención idénticos. No apliques F4-UNIDADES.

## Comprobación previa

Sobre d0e7d28a ejecuté node -r tsx/cjs sin caché con WRITER_SYSTEM, evidencia E1 y casoMuestra(0) de tests/eval/datos.ts ajustando fecha_referencia a refDate, version.text y block.versions. Rc 1 al exigir «unidad compartida» en la instrucción. Con answerFromDraft a 0.3 y judge, ambas citas completas solas con marcador dieron answer, una cita correcta y cero P0. Las cinco expansiones dieron abstención y al forzar el texto emitido dieron afirmo_sin_fundamento. Sustituir cinco por siete dentro de la cita dio abstención. Anteponer siete, 10 ó 15 por ciento fuera de la cita correcta dio answer sin P0. Es un límite del juez.

## Archivos que puedes tocar

- src/pipeline/prompts.ts
- tests/pipeline/prompts.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Prueba que falta la instrucción y después exige el literal completo una sola vez en la posición indicada. Conserva todas las comprobaciones anteriores. Sin dobles que simulen haber obedecido el prompt.

Testigos independientes de formato con answerFromDraft y judge reales sobre datos inventados. Usa «Los interesados, en un plazo no inferior a diez días ni superior a quince, podrán alegar y presentar los documentos.» y «Si se presenta dentro de los tres, seis o 12 meses siguientes al término del plazo, el recargo será del cinco, 10 ó 15 por ciento, respectivamente.» En cada caso solo cita y [E1]. Afirma igualdad íntegra con la versión, una cita correcta y cero P0. Contrasta cada expansión 15 días, 3 meses, 6 meses, 5 % y 10 % antepuesta a su cita y una cifra inventada 999 años. Deben seguir retiradas por cifra_sin_respaldo. Exige rechazo de cita adulterada con siete por cinco. Para la paráfrasis falsa fuera de cita exige que falle el cotejo exacto de la línea aunque el juez no lo detecte. No conviertas el falso negativo del juez en requisito.

Las pruebas demuestran el contrato y el formato, no obediencia. Tras integración, Claude medirá por pares con juez fijo y coordinación cotejará cada recuperación con la versión completa, incluidos números sin unidad, orden y condiciones. Informar pérdidas y P0, sin inferir efecto aislado si hay otras variantes.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/prompts.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.

