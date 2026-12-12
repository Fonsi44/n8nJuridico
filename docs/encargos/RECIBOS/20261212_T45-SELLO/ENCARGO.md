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
