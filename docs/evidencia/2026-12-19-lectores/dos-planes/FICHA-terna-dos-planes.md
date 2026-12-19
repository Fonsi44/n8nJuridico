# Ficha de lanzamiento de la terna de DOS_PLANES (19/12/2026)

Regla: `docs/evidencia/2026-12-19-lectores/dos-planes/REGLA-terna-dos-planes.md` (sha256 al pie). Se rellena y se comitea **antes de lanzar**, junto con la regla; no se toca
después de ver datos. Una ficha con un campo `<pendiente>` no autoriza el lanzamiento. El candidato es `8bcf1c5f6fab20b470729a9b5946076697822695` (APTO de nj-auditoria, 03:17); `53214edb` salió NO APTA y no se lanza.

## Antes del lanzamiento

| Campo | Valor |
|---|---|
| Base (lote y código) | `2026-12-19T00-15-20.084Z-7ec9b0c7-afe1-4716-b851-a31eda6088ea`, `revisionGit` `2b6435945a917572361a999e47b6ed7a197de2bc`, concurrencia 10, aciertos 59/64/57 (contexto: `66b31d05` a 1, 59/57/63) |
| Candidato: commit a lanzar y árbol | `8bcf1c5f6fab20b470729a9b5946076697822695` (rama `claude/dos-planes`, sobre `53214edb`). Se lanza desde el worktree `/Users/fonsi/Documents/n8nJuridico-trabajo/dos-planes` con el árbol limpio: **`revisionGit` esperado de los informes = este commit**. `confirmado el 19/12 04:14: HEAD 8bcf1c5f6fab20b470729a9b5946076697822695, `git status` vacío, `.env.local` enlazado al de main` |
| Lista de archivos del candidato (`--archivos`) | `eval/cli.ts,eval/run.ts,src/pipeline/run.ts,src/server/deps.ts,tests/eval/cli.test.ts,tests/eval/run.test.ts,tests/pipeline/dos-planes.test.ts,tests/server/deps.test.ts` (salida de `git diff --name-only 2b6435945a917572361a999e47b6ed7a197de2bc 8bcf1c5f6fab20b470729a9b5946076697822695 -- src tests eval ':(exclude)eval/resultados' package.json pnpm-lock.yaml`, comprobada el 19/12) |
| `main` frente a la base | sin cambios de `src/`, `tests/` ni `eval/` (comprobado sobre `cdd5cb52`: `git diff --name-only 2b643594 main -- src tests eval ':(exclude)eval/resultados' package.json pnpm-lock.yaml` vacío). `repetido por Dirección el 19/12 04:14 desde main: `--antes` **lanzable**, con `--archivos eval/cli.ts,eval/run.ts,src/pipeline/run.ts,src/server/deps.ts,tests/eval/cli.test.ts,tests/eval/run.test.ts,tests/pipeline/dos-planes.test.ts,tests/server/deps.test.ts`` |
| `--antes` | **lanzable** el 19/12 con la orden de abajo (`repetido por Dirección el 19/12 04:14 desde main: `--antes` **lanzable**, con `--archivos eval/cli.ts,eval/run.ts,src/pipeline/run.ts,src/server/deps.ts,tests/eval/cli.test.ts,tests/eval/run.test.ts,tests/pipeline/dos-planes.test.ts,tests/server/deps.test.ts``) |
| Ensayo de la cadena en seco (base contra base) | ensayado el 19/12 con `8bcf1c5f` y sus 8 archivos: `--antes` **lanzable**; `--antes` con `main` como commit a lanzar: **no_lanzar** (el árbol no cambia `src/pipeline/run.ts`); `--antes` con `53214edb`: **no_lanzar** (candidato: debe ser `8bcf1c5f`; repetido el 19/12 tras la corrección de nj-calidad); `--decidir --ensayo <base> <base>`: **no_integrar**, nivel `no`, diferencias 0 y 0, 0 vetos, estables perdidos [] y P0 nuevo [], abstenciones correctas [24,24,25] en los dos lados, coste 1,0. |
| Prueba del lector | `python3 -IB docs/evidencia/2026-12-19-lectores/dos-planes/prueba_dos_planes.py` → `prueba_dos_planes: ok` (incluye el embudo v3 contra el v2 en 11 lotes y un lote sintético de 12 bloques y 10 candidatas). `repetido por Dirección el 19/12 04:14 desde main: `--antes` **lanzable**, con `--archivos eval/cli.ts,eval/run.ts,src/pipeline/run.ts,src/server/deps.ts,tests/eval/cli.test.ts,tests/eval/run.test.ts,tests/pipeline/dos-planes.test.ts,tests/server/deps.test.ts`` |
| Orden exacta del lanzamiento | `DOS_PLANES=on VERIFICADOR=on pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10` desde el worktree del candidato (`DOS_PLANES=on` exige `VERIFICADOR=on`), con el árbol limpio y el mismo `--umbral`, modelo, esfuerzo, verificador y fuente que la base (el lector compara `CLAVES_IGUALES`). `confirmado por Dirección con el informe de la base: fuente boe-vivo, umbral 0,3, modelo claude-haiku-5-5, esfuerzo del redactor medium, verificador on, implicación off, concurrencia 10; orden completa: `GITHUB_ACTIONS=false DOS_PLANES=on VERIFICADOR=on nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10` (el lote se escribe en `eval/resultados` del worktree y se copia a main tal cual para leerlo; `.env.local` es un enlace al de main)` |
| Concurrencia | 10 (la base y la terna) |
| Cota de gasto (según `eval/cli.ts` y `eval/run.ts`) | `estimarLote` reserva el **tope** de cada llamada, no el gasto: la base dio `costeEstimadoEur` 11,40 € (0,0364 €/caso, saldo 197,5 €). Con `dosPlanes` la parte del planificador se **duplica** (`eval/run.ts:646`, `intentos × 2 × 2 × cota`): la reserva sube por encima de 11,40 € y, como mucho, al orden de 20 a 23 € (cota del planificador ≤ su propia parte, que no se ha aislado). **No es gasto**; cabe en el saldo (197,5 €) y no exige aprobación. `<pendiente: anotar costeEstimadoEur del informe>` |
| Gasto esperado (estimación, no medido) | base: 0,6393 € por terna (0,2131 € por réplica, 0,002029 €/pregunta). Con +9 % a +32 % (central +20 %): **0,70 a 0,84 €** por lanzamiento; con una repetición, hasta 1,7 €. Tope de la regla: 1,0 € el primer lanzamiento, 2,0 € el total. Gasto acumulado contra el tope D3 vigente: `<pendiente>` |
| Carga antes de lanzar | `19/12 04:13: en curso 0, en cola 0, CPU libre 90,6 %, memoria libre 71 %` |
| Tope de lanzamientos | 2 en total; un lote inválido cuenta. Número de este: `1` |
| Si no integra | el commit se descarta; ningún umbral se cambia tras ver datos. |

### Órdenes (desde la raíz del repo que contiene `docs/evidencia/` y los informes)

```text
# antes de lanzar
python3 -IB docs/evidencia/2026-12-19-lectores/dos-planes/dos-planes.py --antes \
  2026-12-19T00-15-20.084Z-7ec9b0c7-afe1-4716-b851-a31eda6088ea 2b6435945a917572361a999e47b6ed7a197de2bc <commit a lanzar> \
  --archivos <lista separada por comas de la ficha>
# tras el lote
python3 -IB docs/evidencia/2026-12-19-lectores/dos-planes/dos-planes.py --decidir \
  2026-12-19T00-15-20.084Z-7ec9b0c7-afe1-4716-b851-a31eda6088ea 2b6435945a917572361a999e47b6ed7a197de2bc <lote> <commit lanzado> \
  [<segundo lote> <commit>] --archivos <lista>
# ensayo en seco (base contra base; no autoriza nada)
python3 -IB docs/evidencia/2026-12-19-lectores/dos-planes/dos-planes.py --decidir --ensayo <lote base> <rev base> <lote base> <rev base> --archivos <lista>
```

## Después del lanzamiento (se rellena al leer; no se edita lo de arriba)

| Campo | Valor |
|---|---|
| Lote y sus tres informes (SHA-256) | `<pendiente>` |
| `dos-planes.py --decidir`: veredicto y motivos | `<pendiente>` |
| Aciertos, R, indebidas, abstenciones correctas, citas, P0 por réplica | `<pendiente>` |
| Vetos y estables perdidos | `<pendiente>` |
| Guarda de concurrencia: 429, errores técnicos, `causa` | `<pendiente>` |
| Coste real y por pregunta (frente a la base) | `<pendiente>` |
| Duración real y p95 por caso | `<pendiente>` |

## Dónde se lanza

Se lanza desde el worktree `/Users/fonsi/Documents/n8nJuridico-trabajo/dos-planes`, en `8bcf1c5f6fab20b470729a9b5946076697822695` **sin commits encima** (el lector exige ese SHA exacto en `--antes` y `--decidir`; otro commit, aunque toque los mismos 8 archivos, da `no_lanzar`). Esta ficha y la regla viven en la rama `claude/regla-dos-planes`, no en esa; el lector se ejecuta desde la rama de la regla con los informes en `eval/resultados`. Hace falta el `.env.local` de la raíz (no se imprime) en ese worktree.

## sha256

`REGLA-terna-dos-planes.md` `649b614ca5dfd654299eb698e360f58764a4305c60e688d2e317d1a02566788c`. Los de los lectores (`dos-planes.py`, `embudo-replicas-v3.py`, `azar-dos-planes.py`, `prueba_dos_planes.py`) van en la entrega del laboratorio y los comprueba el lector (`SHA_EMBUDO`).

## Lectura antes de integrar (Dirección, 19/12 04:10, antes de datos)

- Hueco declarado (nj-calidad): la regla puede dar `integrar` con hasta 5 abstenciones correctas rotas con P0. Por eso,
  si el veredicto es `integrar` y además la suma de abstenciones correctas de las 3 réplicas es 5 o más por debajo de la
  base, o la suma de P0 es 5 o más por encima, **decide el propietario** (no se integra solo).
- `no_integrar` aparca la idea, no la descarta: la potencia de la regla es del 33 al 44 % con el efecto simulado.
