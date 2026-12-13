# T57B · Liquidación de embeddings

Base comprobada `f8cd396`. Sin commit, sin acceso a los lotes pagados y sin llamadas reales a OpenAI ni Anthropic.

## Skills usadas

- `superpowers:using-superpowers` para identificar las prácticas aplicables y `encargo-codex` para revisar el alcance de la entrega. La preparación e integración quedan en coordinación.
- `superpowers:test-driven-development` para reproducir el exceso con el doble y comprobar el verde tras implementar.
- `superpowers:verification-before-completion` para contrastar resultados, códigos y archivos.

## Bloqueado

G-SALIDA impide el verde global. Tanto la orden literal de tests como la verificación fallaron solo en `tests/salida/arquitectura.test.ts`, caso «clientes, endpoints y constructor solo en las rutas autorizadas». Recibió `['src/indice/embeber.ts']` y esperaba `[]`. La excepción queda para el coordinador. La verificación se detuvo antes de duplicados.

## Cambiado

- `src/indice/embeber.ts` suma los usos registrados por intento, comprueba la liquidación al reanudar, tras guardar cada intento terminal y al cerrar, y mantiene la reserva para admitir envíos.
- `src/indice/embeber-cli.ts` imprime nombre, estado, tokens reales acumulados y coste acumulado al liquidar cada lote o reintento.
- `tests/indice/embeber.test.ts` cubre exceso por un token, igualdad, aviso, silencio, persistencia, reintento y reanudación.
- `tests/indice/embeber-cli.test.ts` comprueba el progreso y el código 1 con el desglose.
- `tmp_codex/RESULTADO.md` recoge decisiones y evidencia.

## Encontrado

- En rojo, el lote de 1200 tokens con presupuesto para 1199 resolvió con `undefined`. Ahora falla después de guardar el uso, antes de continuar. El control detecta gasto ya incurrido y no cancela lotes ya enviados.
- Uso como referencia la estimación original de toda la selección, sumada una sola vez por lote. Los reintentos añaden solo su uso real. El tope se compara sin redondear a céntimos. La igualdad está permitida.
- El aviso sale por stderr una vez por acumulado excedido en cada ejecución. Al reanudar se vuelve a evaluar el saldo sin emitir progreso por lotes ya liquidados.
- Con pnpm 12.8.1 el separador adicional `--` llegó a Vitest y seleccionó los 60 archivos. Sin ese separador se ejecutaron exactamente los dos pedidos.
- La verificación usó el mecanismo local de `herramientas/lib/postgres.mjs` para crear una base temporal `verif_*` en Docker, 127.0.0.1:5433.

## Órdenes ejecutadas

Temporales y cola en `TMPDIR="$PWD/tmp_codex"` y `N8N_PESADO_DIR="$TMPDIR/pesado"`, con `N8N_LIVE=0` y límite de 285 s por prueba. Registros en `tmp_codex/salidas/`.

| Orden o comprobación | rc | Salida resumida |
|---|---:|---|
| `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD` | 0 | Inicio limpio, f8cd396 |
| Lectura CLI con `cat`, `rg`, `grep`, `sed`, `head`, `tail`, `wc`, `find`, `ls` y `which` | 0 | AGENTS, mapa, revisión T57, skills, guía Vitest, fuentes, fixtures, scripts y configuración |
| Desde el principal, `pjm brief`, `pjm search T57`, `pjm precheck src/indice/embeber.ts` | 0 cada una | Sin alertas de archivo. Primer intento con argumentos agrupados por zsh dio 2 en search y precheck, repetidos por separado |
| `node -v`, `pnpm -v`, cálculo de estimación con Node | 0 | v24.22.2, 12.8.1, 110 + 782 + 134 = 1026 |
| Edición inicial con `sed -i` y `cat >>` | 1 en ambos sed, 0 en cat | Sintaxis de sed incompatible. Primer rojo con la orden literal rc 1, descartado por import incompleto. Corrección con `perl -pi` rc 0 |
| `pnpm test tests/indice/embeber.test.ts tests/indice/embeber-cli.test.ts` | 1 | rojo2.txt, 7 fallos y 59 pases. `promise resolved "undefined" instead of rejecting` y progreso ausente |
| Edición de las dos fuentes con `python3` | 0 | Liquidación y progreso |
| `pnpm test tests/indice/embeber.test.ts tests/indice/embeber-cli.test.ts` | 0 | verde.txt, 66/66 |
| `GIT_DIR=/nonexistent pnpm test tests/indice/embeber.test.ts tests/indice/embeber-cli.test.ts` | 0 | singit.txt, 66/66 |
| `pnpm test -- tests/indice/embeber.test.ts tests/indice/embeber-cli.test.ts` | 1 | literal.txt, 1103 pasan, 36 omitidas y solo falla arquitectura |
| `pnpm verificar --sin-mutantes` | 1 | verificar.txt, typecheck y lint pasan, 1139 pasan y solo falla arquitectura |
| `pnpm exec vitest run tests/indice/embeber.test.ts tests/indice/embeber-cli.test.ts tests/indice/embeber-limites.test.ts --coverage --coverage.include=src/indice/embeber.ts --coverage.include=src/indice/embeber-cli.ts --coverage.reportsDirectory=tmp_codex/cobertura` | 0 | cobertura.txt, 67/67, líneas 100 %, ramas 97,43 % |
| `node_modules/.bin/stryker run --help` | 0 | Consulta de opciones. No había README del runner en la ruta consultada |
| `pnpm mutar --mutate src/indice/embeber.ts,src/indice/embeber-cli.ts` | 0 | mutar.txt, embeber.ts 91,71 %, embeber-cli.ts 89,47 %, conjunto 91,61 %. 386 eliminados, 18 agotaron tiempo, 35 sobrevivieron, 2 sin cobertura y 189 errores. Duración 2 min 59 s |
| `node --import tsx --input-type=module` con la CLI y fetch sustituido en memoria | 1, 1, 0 | Dos lotes sintéticos, reanudación con igual tope y reanudación al coste exacto |
| `git diff --stat`, `git diff --check`, `git status --short` | 0 | Solo los cuatro archivos autorizados versionados. Recibo y registros locales ignorados |

Salida de la sonda de CLI con los tres trozos del fixture repartidos en dos lotes, 400 tokens por fila y clave ficticia. La segunda ejecución reprodujo el error sin duplicar gasto ni imprimir progreso. La tercera usó tope 0.000078 USD.

```text
lote-1: completed, 400 tokens reales acumulados, 0.000026 USD acumulados
lote-2: completed, 1200 tokens reales acumulados, 0.000078 USD acumulados
Error: Coste real 0.000078 USD supera el tope de 0.00007 USD (1200 tokens reales, 1026 estimados)
Error: Coste real 0.000078 USD supera el tope de 0.00007 USD (1200 tokens reales, 1026 estimados)
Aviso: 1200 tokens reales superan los 1026 estimados
```

Siguiente paso: el coordinador debe aplicar la excepción prevista de G-SALIDA y repetir la verificación antes de integrar.
