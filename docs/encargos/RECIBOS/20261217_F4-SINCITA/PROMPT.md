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

# F4-SINCITA · Elegir el pasaje antes de escribir cada afirmación

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Producto, Claude 17/12 09:16:18. Base 75c99080. Entre las 44 frases retiradas en las 28 abstenciones atribuidas por el lector a auditoría, 21 llevan sin_cita. El total más amplio es 29 de 55 en 33 abstenciones. Lee src/core/citas.ts:33–58 y src/core/audit.ts:103–110. El marcador delimita el grupo y la cita de otra línea no lo cubre. Parte de cf271372 ya integrado. Disjunto de HECHOSE. Solo después del fin de la terna. Lee docs/evidencia/2026-12-16-medicion-diagnostica.md (75c99080, líneas 329–331), docs/superpowers/specs/2026-12-11-chat-juridico-design.md §5.1, docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md (audit.ts), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Solo el cambio de producto indicado. No cambies juez, umbrales, batería, contratos públicos, instrumentación ni evidencias. Sin ensayos reales.

## Lo que hay que hacer

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

1. Cambia solo WRITER_SYSTEM en src/pipeline/prompts.ts. Ya exige una cita literal por línea. Añade una instrucción operativa de selección previa y comprobación final en una única línea entre «Incluye en cada línea…» y «Cada cita, y cada fragmento…». Texto exacto:

```text
Antes de escribir cada afirmación, elige el pasaje que la respalda. En la misma línea escribe la afirmación, luego el pasaje literal entre comillas angulares y al final su marcador. Si basta la cita, omite la paráfrasis. Comprueba línea por línea que ningún marcador quede sin cita propia. No uses la cita de otra línea ni añadas títulos o conclusiones sin cita.
```

2. No cambies ninguna otra línea, en particular SERIES y su prioridad de cita completa sin paráfrasis, ni requisitos de longitud, marcadores, escapes, abstención y corrección de premisas. No introduzcas demostraciones con hechos jurídicos, excepciones por caso, llamadas, reescritura automática, cambios de contexto o límites. Conserva íntegros PLANNER_SYSTEM, mensajes de usuario, src/core/, juez y verificador.

## Comprobación previa

Sobre 305d1f25 con TSX_DISABLE_CACHE=1 node -r tsx/cjs sin red ni BD, exigir la línea propuesta en WRITER_SYSTEM dio rc 1. Medí 1358 bytes actuales y 373 adicionales incluido salto. Con auditDraft al 0.3 y answerFromDraft de eval/judge.ts comprobé los textos sintéticos de abajo. Dos citas íntegras dieron ok y ok, answer y dos citas correctas sin P0 con judge. Quitar solo las comillas de la segunda dejó ok y sin_cita, proporción fallida 0.5 y abstención. Primer grupo sin comillas seguido de segundo correcto en la misma línea y comillas sin cerrar dieron ambos sin_cita. Referencia cruzada dio cita_no_literal y recorte dio cita_corta. No conocemos la forma de los borradores retirados del lote.

## Archivos que puedes tocar

- src/pipeline/prompts.ts
- tests/pipeline/prompts.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Exige la línea exacta una sola vez en la posición indicada y confirma el rojo por ausencia antes de editar el producto. Mantén intactas todas las pruebas existentes, incluida la contigüidad de SERIES. Reutiliza las ayudas del archivo para testigos de formato con el auditor y juez reales. No pruebes la conducta del modelo con un doble que obedezca por construcción.

Usa evidencia de tests/eval/datos.ts con E1 «La solicitud se presenta en el registro municipal.» y E2 «La resolución se notifica a la persona interesada.» Ajusta version.text y block.versions, fecha_referencia de casoMuestra(0) a refDate. Construye dos líneas con cada cita angular seguida por su propio marcador. Prueba también la segunda precedida en su misma línea por «La resolución se notifica.» sin las comillas de esa paráfrasis. Comprueba en ambos casos texto final íntegro, dos citas correctas y cero P0. Repite los cinco negativos de la comprobación previa con su motivo exacto. En el caso de grupos contiguos usa el texto plano de E1 seguido por [E1] y después la cita íntegra de E2 con [E2]. En el cruce usa solo E1 entre comillas con [E2]. En el recorte usa «La solicitud» [E1].

Distingue comprobar el contrato de demostrar una mejora. La comparación posterior queda para Claude. Informar por separado pérdidas, aciertos, P0 y desplazamientos entre motivos sobre el mismo subconjunto atribuido. Sin inferir ganancia por la caída aislada de sin_cita.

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

