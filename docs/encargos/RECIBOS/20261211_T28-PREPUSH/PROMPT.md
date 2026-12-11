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
