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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# I2-CORREOB — Alinear las guías web con la retirada de la lectura de Gmail

Complejidad: baja (corrección de dos guías cotejada con el comportamiento actual)
Carril: E
Skills: superpowers:verification-before-completion

## Antecedentes

Repara #0199. El texto antiguo llegó en `2e5813b`. I2-CORREO retiró la lectura delegada de Gmail en `9243982` y mantuvo la importación local y Outlook por mensaje. Lee la fase de correo de `docs/superpowers/plans/2026-12-13-integraciones.md` y la revisión de `docs/encargos/RECIBOS/20261213_I2-CORREO/REVISION.md`. El resumen de integraciones, el apartado Gmail y Outlook y la guía de usuario aún describen un camino con bandera para Gmail.

## Lo que hay que hacer

1. Actualiza el resumen y las secciones de correo de `web/INTEGRACIONES.md` y `web/README.md`. La vía disponible para Gmail consiste en descargar su original .eml desde el propio proveedor y seleccionar ese archivo en la importación local, que exige un almacén configurado. El camino de conexión de lectura de Gmail permanece retirado aunque se suministre su antigua variable. Si mencionas que la API de Gmail figuraba habilitada en la consola, identifica ese dato como inventario histórico, independiente del producto. Retira las instrucciones y enlaces que orientan a solicitar `gmail.readonly`.
2. Documenta Outlook por separado como integración de correo apagada de origen. Conserva su requisito de autorización específica, alcance `Mail.Read`, búsqueda de un solo mensaje por Message-ID, .eml local como alternativa y las comprobaciones locales ya descritas. Ajusta las referencias al permiso durante descargas para que nombren los servicios que lo usan actualmente. Conserva los enlaces internos y el procedimiento local ya vigente.
3. Limita la reparación a documentación. Coteja la información con el código que autoriza y presenta opciones y con el test local de conexiones. Usa la configuración de prueba aislada de la suite cuando corresponda. Cualquier consentimiento, cambio de bandera, cuenta, consola, conexión real o prueba con un proveedor queda fuera del encargo.

## Comprobación previa

Sonda Node de solo lectura sobre `integracionActiva`, transpilada en memoria. Ante dos objetos de entorno sintéticos, la antigua bandera de Gmail devolvió falso y la de Outlook devolvió verdadero. El estado descrito en ambas guías diverge de esta comprobación para Gmail.

## Tests

- `pnpm -C web test pruebas/conexiones.test.ts`
- `git diff --check`
- Coteja las secciones intervenidas y los destinos de los enlaces internos. `rg -n 'WEB_GMAIL|gmail\.readonly|Message-ID|WEB_OUTLOOK' web/README.md web/INTEGRACIONES.md`

## Archivos que puedes tocar

- `web/INTEGRACIONES.md`
- `web/README.md`
- `tmp_codex/RESULTADO.md`

## Aceptación

Las dos guías describen el .eml local, la retirada del permiso de Gmail y el estado actual de Outlook sin instruir al lector para que cambie permisos. El resultado cita el cotejo local con el comportamiento existente. Encargo documental sin fuente productiva para medir mutación ni operación nueva que probar en Postgres.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
