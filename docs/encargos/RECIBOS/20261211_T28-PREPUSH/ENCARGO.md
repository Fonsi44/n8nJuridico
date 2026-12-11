# T28-PREPUSH · El pre-push no exige un árbol limpio: ya verifica la copia de cada commit enviado

Complejidad: baja (quitar una comprobación redundante y probarlo)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- `herramientas/verificar.mjs`, `verificarPush` (≈ línea 133): rechaza el push si `git status --porcelain` no está
  vacío. Pero justo después verifica una **copia materializada de cada OID enviado** (`verificarCopia(oid)`), que es lo
  que se sube. La primera comprobación es redundante y bloquea siempre: projectmem regenera `.projectmem/summary.md`
  después de cada commit, y con encargos de Codex en curso sus recibos se están escribiendo. Desde T21 no se puede
  hacer push (unos 40 commits solo en local; la CI con Postgres de T26 nunca ha corrido en GitHub).
- T21 introdujo la regla (T16 P2-13: verificar lo que se envía, no el checkout). La verificación de la copia cumple ese
  objetivo por sí sola.

## Lo que hay que hacer

1. Quitar la exigencia de árbol limpio de `verificarPush`; la verificación de la copia de cada OID se mantiene.
2. Test en rojo primero: con cambios sin comitear en el árbol de trabajo (un archivo modificado y otro sin seguimiento),
   `verificarPush` de un OID cuyo contenido está bien **no** falla, y de un OID cuyo contenido falla, **sí** (el fallo
   viene de la copia, no del checkout). Reutiliza los tests de `frontera.test.mjs` y ajusta el que exigía árbol limpio.
3. Actualiza `docs/conocimiento/paginas/ganchos.md` (estado actual, sin tachados).

## Archivos que puedes tocar

`herramientas/verificar.mjs`, `herramientas/lib/frontera.test.mjs`, `docs/conocimiento/paginas/ganchos.md`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Órdenes (todas a 0), con la salida pegada en RESULTADO.md: `node --test herramientas/lib/*.test.mjs`,
  `node herramientas/saber.mjs lint`.
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», resume el cambio y su test. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
