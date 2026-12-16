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

# P3-CONFIANZAB — Indicar la página actual con precisión en la navegación pública

Complejidad: media (semántica de navegación compartida y comprobación en sus dos presentaciones)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0083, pendiente recogido en el primer corte P3-CONFIANZA de `48b0b91` y en `docs/encargos/RECIBOS/20261214_P3-CONFIANZA/REVISION.md`. El marcado por prefijo nació en `d9a3be6`. Lee el Plan 8, fase 3, y el resultado del contraste de accesibilidad del recibo. La navegación pública contiene un menú amplio y otro compacto. El mismo predicado marca hoy con `aria-current="page"` los enlaces que apuntan a la sección que contiene la página.

## Lo que hay que hacer

1. Empieza por una prueba roja del enlace «Cómo verificamos» en `/metodo/confianza`. Confirma en el recorrido de navegador que se presenta como página actual en el menú amplio y al abrir el compacto. Conserva el subrayado de la sección en esas páginas. Usa una condición de ruta exacta para `aria-current="page"` y una marca de presentación para el estilo de sección. Aplica la misma decisión en ambas variantes compartidas y comprueba que la propia ruta `/metodo` mantiene la marca semántica. Conserva destinos, orden, condición del enlace Precios, ancla de Expedientes y comportamiento al abrir o cerrar el diálogo.
2. Prueba coincidencia exacta, subruta, prefijo parecido que no es subruta y enlace a ancla. Comprueba otras secciones de la navegación compartida como Normas y Precios en la prueba de componente con sus rutas sintéticas. En el recorrido, comprueba los enlaces visibles, la marca de sección y la semántica en `/metodo` y `/metodo/confianza` a los dos anchos. Usa las utilidades existentes del recorrido de confianza. Si la pasada local del navegador exige un proceso reservado por la otra mesa, registra el punto para la comprobación en serie por coordinación. Deja constancia de si se pudo usar lector de pantalla en el contraste. La verificación de este atributo por sí sola corresponde a esta incidencia.
3. Limita la reparación al menú público y su selector de estilo. Conserva el menú legal y la ficha de confianza. La revisión de otros textos #0084, la conformidad general y las decisiones de publicación se tramitan por separado.

## Comprobación previa

Sonda Node de solo lectura con el componente real transpilado, React instalado, ruta inyectada y dobles de Link y del contenedor de diálogo. Ambos enlaces recibieron `aria-current="page"` con `/metodo` y `/metodo/confianza`. En `/normas/B1` ocurrió lo mismo con el enlace a Normas. La regla de CSS de la navegación compartida usa ahora ese atributo para subrayar la sección.

## Tests

- `pnpm -C web test pruebas/publica-metodo.test.tsx`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e confianza.spec.ts` en la ventana de navegador coordinada
- `pnpm -C web lint`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/Navegacion.tsx`

## Archivos que puedes tocar

- `web/componentes/Navegacion.tsx`
- `web/app/publica.css`
- `web/pruebas/publica-metodo.test.tsx`
- `web/recorridos/confianza.spec.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

Ambas presentaciones marcan como página actual el enlace a la ruta exacta y conservan la indicación visual de sección en las subrutas. Se conservan el foco y el cierre del menú compacto. Registra el rojo, el verde, el resultado del recorrido y al menos el 85 % de mutación en la fuente que puntúa. La decisión de marcado depende del pathname, sin nueva operación de base de datos.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
