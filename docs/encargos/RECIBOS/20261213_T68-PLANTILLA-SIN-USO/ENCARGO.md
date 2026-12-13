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
