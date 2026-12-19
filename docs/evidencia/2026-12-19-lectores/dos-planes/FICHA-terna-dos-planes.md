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
| Cota de gasto (según `eval/cli.ts` y `eval/run.ts`) | `estimarLote` reserva el **tope** de cada llamada, no el gasto: la base dio `costeEstimadoEur` 11,40 € (0,0364 €/caso, saldo 197,5 €). Con `dosPlanes` la parte del planificador se **duplica** (`eval/run.ts:646`, `intentos × 2 × 2 × cota`): la reserva sube por encima de 11,40 € y, como mucho, al orden de 20 a 23 € (cota del planificador ≤ su propia parte, que no se ha aislado). **No es gasto**; cabe en el saldo (197,5 €) y no exige aprobación. `lanzamiento 1: costeEstimadoEur 14,06 € (saldo 196,90 €)` |
| Gasto esperado (estimación, no medido) | base: 0,6393 € por terna (0,2131 € por réplica, 0,002029 €/pregunta). Con +9 % a +32 % (central +20 %): **0,70 a 0,84 €** por lanzamiento; con una repetición, hasta 1,7 €. Tope de la regla: 1,0 € el primer lanzamiento, 2,0 € el total. Gasto acumulado contra el tope D3 vigente: lanzamiento 1: **repetir** («la señal va en el sentido bueno y no llega al umbral»); sin vetos ni decide_propietario |
| Carga antes de lanzar | `19/12 04:13: en curso 0, en cola 0, CPU libre 90,6 %, memoria libre 71 %` |
| Tope de lanzamientos | 2 en total; un lote inválido cuenta. Número de este: `1` y, tras `repetir`, `2` (último) |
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
| Lote y sus tres informes (SHA-256) | lanzamiento 1: `2026-12-19T03-15-30.685Z-c333818a-b3bf-4c94-aba5-016e44b498dc` (8bcf1c5f), sha256 de r1-r3: d4972658cb8b55d3 f81e28db98be8032 228ddec54c03d878 |
| `dos-planes.py --decidir`: veredicto y motivos | lanzamiento 1: **repetir** («la señal va en el sentido bueno y no llega al umbral»); sin vetos ni decide_propietario |
| Aciertos, R, indebidas, abstenciones correctas, citas, P0 por réplica | lanzamiento 1: aciertos 64/60/65 (base 59/64/57), peor 60 frente a 57 (+3); recuperación de la peor 7 frente a 12 (−5); indebidas de la peor 11 = 11; abstenciones correctas 25/24/22 (base 24/24/25); citas 1,0 sin incorrectas; P0 0/1/3 (base 1/1/0), en der-lsc-objeto 2, der-lsc-nueva-empresa 1, der-ley30-objeto 1; P0 nuevo ninguno |
| Vetos y estables perdidos | lanzamiento 1: ninguno; estables perdidos 0 de 38 y 0 nuevos de 50; abstenciones por hecho 1 por réplica, 0 en respondibles |
| Guarda de concurrencia: 429, errores técnicos, `causa` | lanzamiento 1: 0 × 429, 0 errores técnicos, planes caídos 0/0/0; planSecundario en 105/105 por réplica (usado 104/101/101) |
| Coste real y por pregunta (frente a la base) | lanzamiento 1: 0,791 € (base 0,639 €), 0,002511 €/pregunta, ×1,24 |
| Duración real y p95 por caso | lanzamiento 1: unos 4 min 30 s |

## Dónde se lanza

Se lanza desde el worktree `/Users/fonsi/Documents/n8nJuridico-trabajo/dos-planes`, en `8bcf1c5f6fab20b470729a9b5946076697822695` **sin commits encima** (el lector exige ese SHA exacto en `--antes` y `--decidir`; otro commit, aunque toque los mismos 8 archivos, da `no_lanzar`). Esta ficha y la regla viven en la rama `claude/regla-dos-planes`, no en esa; el lector se ejecuta desde la rama de la regla con los informes en `eval/resultados`. Hace falta el `.env.local` de la raíz (no se imprime) en ese worktree.

## sha256

`REGLA-terna-dos-planes.md` `649b614ca5dfd654299eb698e360f58764a4305c60e688d2e317d1a02566788c`. Los de los lectores (`dos-planes.py`, `embudo-replicas-v3.py`, `azar-dos-planes.py`, `prueba_dos_planes.py`) van en la entrega del laboratorio y los comprueba el lector (`SHA_EMBUDO`).

## Lectura antes de integrar (Dirección, 19/12 04:10, antes de datos)

- Hueco declarado (nj-calidad): la regla puede dar `integrar` con hasta 5 abstenciones correctas rotas con P0. Por eso,
  si el veredicto es `integrar` y además la suma de abstenciones correctas de las 3 réplicas es 5 o más por debajo de la
  base, o la suma de P0 es 5 o más por encima, **decide el propietario** (no se integra solo).
- `no_integrar` aparca la idea, no la descarta: la potencia de la regla es del 33 al 44 % con el efecto simulado.
- Lanzamiento 1 (19/12 04:15): la regla dice **repetir** una vez; el lanzamiento 2 es el último. En f66721d4 los valores de
  la tabla de resultados quedaron una fila desplazados y uno cayó en la frase inicial: estaba mal y se corrige aquí.
- Lanzamiento 2 (19/12 04:25): carga en curso 0, CPU libre 89,9 %; `--antes` **lanzable**; worktree en 8bcf1c5f limpio (los
  informes del lote 1 se retiraron tras comprobar con `cmp` que eran idénticos a los de main). Con los dos lotes, integra solo si el 2.º llega al umbral de integrar y no hay veto en ninguno (regla, líneas 54-55).
- **Lanzamiento 2 (19/12 04:26), último:** lote `2026-12-19T03-26-11.667Z-9a6bad49-0d6d-4b0c-9184-88b26b7cd74c` (8bcf1c5f), sha256 r1-r3: b371e4075d9ab561 a84e467bcde2c0f4 33832eb2042c6920. Peor réplica 60 frente a 57
  (+3), recuperación de la peor 8 frente a 12; P0 0/4/1 y abstenciones correctas 25/21/24 (base 24/24/25); 0 × 429,
  0 errores técnicos; coste ×1,27. **Veredicto con los dos lotes: `no_integrar`** («veto en el lanzamiento 2»: P0 4 en
  una réplica, máximo 3, y abstenciones correctas rotas, 21 frente al suelo de 22). DOS_PLANES queda **aparcado**, no
  descartado: sube aciertos y baja fallos de recuperación en los dos lotes, y el veto de la regla se mantiene. Antes
  escribí «la unión rompe abstenciones correctas con P0» y no estaba probado: de los 9 P0 de los dos lotes, 6 son de
  der-lsc-objeto y der-lsc-nueva-empresa, que ya fallaban sin plan B; los 3 restantes son únicos, y el informe no
  guarda de qué plan sale cada bloque, así que no se pueden atribuir a la unión (nj-terna, 19/12 05:11). Queda **sin
  atribuir**: 3 de los 9 caen en casos con 0 P0 en las seis réplicas del mismo código sin plan B, y la media (1,5 por
  réplica) tampoco prueba que sea ruido. Para atribuirlo, el informe debe guardar el plan de
  origen de cada bloque. Siguiente paso posible: que las puertas de abstención miren
  también la evidencia del plan B (decide Dirección con el propietario).
