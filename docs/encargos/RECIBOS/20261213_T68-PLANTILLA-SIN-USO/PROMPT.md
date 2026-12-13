# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola. Stryker de la web con su configuración cuando exista (H05-STRYKER-WEB).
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

# T68-PLANTILLA-SIN-USO · Retirar el tipo exportado `Plantilla` que nadie usa en la web

Complejidad: baja (un tipo exportado sin consumidor; primera tarjeta real del modo web por carriles)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- El barrido A10-AUDITORIA-WEB (P3 2) encontró cuatro tipos exportados sin consumidor visible; uno es `Plantilla` en
  `web/lib/redaccion/escrito.ts:37` (`export type Plantilla = keyof typeof plantillas;`). `rg -n "Plantilla\b" web`
  solo devuelve esa definición, una etiqueta de texto en `web/componentes/redaccion/Redactor.tsx:32` y otra en un
  recorrido de Playwright; ninguno usa el tipo.
- Es la tarjeta con la que el coordinador prueba de verdad el modo web de H04 (`comprobar`, `lanzar` e `integrar`).

## Lo que hay que hacer

1. Confirmar con `rg` que el tipo `Plantilla` no se importa ni se usa en `web/`.
2. Si no se usa, retirarlo (o dejar de exportarlo si lo usa el propio archivo). Si sí se usa, no tocar nada y explicarlo.

## Comprobación previa

- Rojo: no aplica un test nuevo (retirar un tipo no cambia el comportamiento); la comprobación es `pnpm -C web typecheck`
  y `pnpm -C web lint` a 0 antes y después.
- Fuente: `rg -n "Plantilla\b" web` sobre `main` el 13/12/2026.

## Archivos que puedes tocar

`web/lib/redaccion/escrito.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Órdenes, a 0 y pegadas: `pnpm -C web typecheck`, `pnpm -C web lint` y
  `node herramientas/pesado.mjs ejecutar -- pnpm -C web test`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambia el archivo permitido. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
