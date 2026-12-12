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

# T45-SELLO · El arnés de contradicciones comprueba las huellas selladas antes de medir

Complejidad: baja (una comprobación más antes de gastar)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Auditoría A03, P2: `eval/medir-contradicciones.ts:47-55,174-185` y `eval/contradicciones.ts:193-209` comprueban los ids
y su validez, pero no comparan los SHA-256 de los archivos con los sellados en `eval/PRERREGISTRO.md` («Sellado de la
batería de contradicciones»). Una lista reordenada conserva los 66 ids, cambia la huella y el arnés mide igual.

## Lo que hay que hacer

Antes de cualquier llamada al proveedor, el arnés calcula el SHA-256 de `eval/cases/contradicciones-v1.jsonl`,
`contradicciones-v1.validas-ajuste.txt` y `contradicciones-v1.validas-final.txt` y se niega a medir (error claro, sin
gastar) si alguno difiere de estas huellas, fijadas como constantes en el código:

- batería `833f25f2ec650b5a72ee3dd8f3da4d5492ba97f14efbd81bc42c08d6af20ebe7`;
- ajuste `656c0530c0cd7a37ec93584fdb58017bcc98db26fd5da299efc507c6384352eb`;
- final `951de193754cefd7a249024558ac71f61cb1394752c30c9e0961fe1dcc3b3b44`.

## Archivos que puedes tocar

`eval/medir-contradicciones.ts`, `eval/contradicciones.ts`, `tests/eval/contradicciones-*.test.ts`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Un test comprueba que cada huella constante aparece en `eval/PRERREGISTRO.md`.
- Primero en rojo: una lista final reordenada (mismos 66 ids) hace que el arnés se niegue sin llamar al proveedor; los
  tres archivos reales pasan.
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada: los tests del área,
  `pnpm typecheck`, `pnpm lint`, Stryker de los dos archivos (≥ 85 %; hoy 86,67 % y 85,93 %: cubre las ramas nuevas) y `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
