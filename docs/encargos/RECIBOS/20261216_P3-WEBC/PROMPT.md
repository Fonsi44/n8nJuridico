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

# P3-WEBC — Describir el alcance de la copia en el buscador público de normas

Complejidad: baja (texto de alcance y comprobación del buscador público)
Carril: A
Skills: superpowers:verification-before-completion

## Antecedentes

Avance parcial de #0084 en la superficie pública de búsqueda de normas que menciona la incidencia. Nació en `d9a3be6`. P3-WEB, `28a784a`, ya corrigió portada y metadatos. La portada dice que la copia incluye normas estatales y autonómicas y su cobertura es parcial. El buscador público aún describe la búsqueda solo como estatal. Lee el Plan 8, fase 3, y el alcance del primer corte en `docs/encargos/RECIBOS/20261214_P3-WEB/REVISION.md`. El mapa asigna la ruta web de normas al carril A. Este encargo usa solo ese punto público y su recorrido.

## Lo que hay que hacer

1. Empieza por una aserción roja en el recorrido de navegador de Normas. Entra por `/normas` y exige que el texto junto al título reconozca la cobertura parcial de normas estatales y autonómicas. Actualiza el párrafo para indicar que la búsqueda por título se hace en la copia de legislación consolidada del BOE y que incluye normas estatales y autonómicas con cobertura parcial. El texto se refiere a lo descrito por la portada para la misma copia.
2. Mantén controles, destino, campos y resultados del buscador. Usa la copia de Postgres del entorno aislado que utiliza el recorrido y comprueba que al buscar por título una norma conocida en sus datos locales se entrega el enlace a su ficha. Limita la pasada a este recorrido y coordina la reserva de navegador. El dato de prueba debe venir de la copia local de pruebas.
3. Deja abierto el resto de #0084. La redacción de la consulta del chat queda en su mesa y la de los borradores legales en P4-LEGAL. Mantén los textos de titularidad y publicación para el propietario. No introduzcas promesas de cobertura exhaustiva.

## Comprobación previa

La lectura directa de las dos rutas confirma que la portada ya ofrece el alcance parcial y que el buscador mantiene la descripción de legislación estatal consolidada. `git blame` atribuye la línea del buscador a `d9a3be6`. El alcance de los textos legales y del chat sigue pendiente en las superficies citadas por la incidencia.

## Tests

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e normas.spec.ts -g 'alcance de la copia'` con la copia de Postgres aislada y reserva de navegador
- `pnpm -C web lint`
- `git diff --check`

## Archivos que puedes tocar

- `web/app/normas/page.tsx`
- `web/recorridos/normas.spec.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

El buscador público declara el mismo alcance de la copia que la portada. El recorrido comprueba el texto y una búsqueda por título con la copia local, sin cambiar la lógica del buscador. Registra el rojo y el verde. Si la puerta vigente incluye la fuente, recalcula el archivo sin rebajar el umbral.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
