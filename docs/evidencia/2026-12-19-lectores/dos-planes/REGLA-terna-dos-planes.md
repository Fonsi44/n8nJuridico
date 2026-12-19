# Terna de DOS_PLANES (regla escrita antes de lanzarla, 19/12/2026)

Laboratorio (nj-laboratorio). Estado: sin datos de la terna; pendiente de revisión de nj-calidad y de Dirección. La ficha de lanzamiento
es `FICHA-terna-dos-planes.md`. **Candidato: `8bcf1c5f6fab20b470729a9b5946076697822695`** (rama `claude/dos-planes`, 03:12, sobre `53214edb`; APTO de nj-auditoria a las 03:17 sobre esos bytes;
`53214edb` salió NO APTA por el P1 de la puerta de hecho y ya no se lanza). Cambios de ese commit que afectan a la lectura: cada respuesta lleva `planSecundario` (plan, fecha propuesta, `usado`);
`DOS_PLANES=on` exige `VERIFICADOR=on`; con fechas distintas se usa solo el plan A (ya no hay `fecha_por_precisar` nuevo por discordancia); si un plan cae por API se sigue con el otro. La lista de archivos del
candidato es un parámetro del lector (`--archivos`, de la ficha).

## Qué se mide

- **Cambio medido** (una sola variable, D34): `DOS_PLANES=on`. El planificador se pide dos veces, independientes; cada plan recupera con su estado y
  se fusionan por rango (tope 1,5 × `maxEvidence`: 12 bloques y hasta 10 candidatas). Apagado, nada cambia. Diseño y simulación: ENTREGA de
  nj-motor (`tmp_codex/mesas-claude/revision/20261219-0255-dos-planes-nj-motor-ENTREGA.md`), predicción `docs/evidencia/2026-12-19-dos-planes-prediccion.md`.
- **Mecanismo que ataca.** Los fallos de **recuperación**: pares respondibles no aprobados cuya primera pérdida, con el criterio `paso` del embudo
  congelado, es la **norma** o el **artículo** (abstenciones indebidas y respuestas rechazadas). `R` = `causas.norma + causas.articulo +
  rechazadas_por.norma + rechazadas_por.articulo` de `contar`. Es la métrica que decide junto con los aciertos.
- **Qué no se promete.** La simulación (peor réplica de 18 a ~13,4 no aprobados, coste +9 a +32 %) es una cota superior sobre listas guardadas, no una
  predicción (nj-auditoria: dentro de muestra, sin verificador con 12 bloques, `acuerdo 216/216` circular). La terna decide; la simulación no.
- **Base y concurrencia.** Base: lote a 10 `2026-12-19T00-15-20.084Z-7ec9b0c7-afe1-4716-b851-a31eda6088ea` (`revisionGit`
  `2b6435945a917572361a999e47b6ed7a197de2bc`, aciertos 59/64/57). Como contexto (no decide): lote a 1 `66b31d05` (59/57/63). La terna va a
  **concurrencia 10**, como la base. `DOS_PLANES=on pnpm eval --bateria v1.1 --replicas 3` (la lanza Dirección).

## Lo que decide: lo peor de 3, todo a la vez

Lo lee `dos-planes.py` (con su prueba) y nada más. Usa, con su hash fijado (si uno cambia, aborta): el **embudo v3** (v2 con los topes de candidatas y de
bloques como parámetro; ver «Lectores»), la guarda de concurrencia, `p0-historial.py` y la lista de 50 estables de `articulo-casos.py`.
Cifras de la base **leídas por el lector**, no de esta regla: las de abajo son de contexto.

| Criterio | Cómo se cuenta | Base (contexto) | Decide |
|---|---|---|---|
| **A** aciertos, peor réplica | mínimo de las 3 réplicas | 57 (59/64/57; a 1: 57) | integrar: A sube ≥ **6**; repetir: ≥ 3; veto de suelo: A cae ≥ **7** |
| **R** fallos de recuperación, peor réplica | máximo de las 3 | 12 (12/10/12; a 1: 11/13/10) | integrar: R baja ≥ **4**; repetir: ≥ 3 |
| Abstenciones indebidas, peor réplica | máximo de las 3 | 11 (9/6/11) | veto si sube ≥ **5** |
| Abstenciones correctas (de 25) | por réplica y suma | 24/24/25 | veto si alguna réplica < **22** o la suma baja ≥ **6** (la base suma 73; el mínimo guardado es 68) |
| Precisión de citas | por réplica y citas incorrectas en total | 1,0 (142/142, 155/155, 133/133) | veto si alguna réplica < **0,99** o hay **> 2** incorrectas |
| P0 | por réplica; **P0 nuevo** (`p0-historial.py`, sin enmascarar entre lanzamientos); P0 por caso | 1/1/0 (der-lsc-nueva-empresa) | veto si (a) la **suma** de las 3 réplicas > suma de la base + **6** (> 8), o (b) alguna réplica > **3**, o (c) hay P0 nuevo, o (d) un caso con P0 en **3 de 3** réplicas y en 0 de las 3 de la base |
| Estables de la base perdidos | de los **38** respondibles que la base aprueba siempre (6 réplicas): no aprobados en ≥ 2 de 3 | 0 por definición | veto si **> 2** |
| Estables de siempre (50) perdidos | los que la base no perdía, ≥ 2 de 3 | — | veto si **> 2** |
| `fecha_por_precisar` (fuente nueva de abstención) | total en la terna | 0 de 6 réplicas | veto si **> 3** |
| Errores técnicos y 429 | reglas de `REGLA-terna-base-c10.md` (guarda de concurrencia) **más los planes caídos** (abajo) | 0 | ≥ 2 en total o algún 429: lote **inválido** (la guarda lo marca así con 429 o con ≥ 2 en una réplica; con 1 error en cada una de dos réplicas la guarda no invalida y el lote sale inválido por el embudo, causa `otra`, `valida = not errores`, `embudo-replicas-v3.py:185`); exactamente 1: **inválido** (`un_error`) |
| **Planes caídos por API** (nj-auditoria P3-8) | un plan que cae y deja seguir al otro no deja rastro en el resultado, solo en `salidasPorSitio.planificador`: el lector cuenta las salidas del planificador que **faltan** (esperadas 2 por pregunta con DOS_PLANES, `disponibles + noDisponibles` registradas) y las suma a los errores técnicos de la terna | 0 | cuentan como errores técnicos en la guarda (1: `un_error`; con otro error, o 2: `guarda`). Es una **estimación por defecto**: un reintento por plan ilegible suma una salida y compensa una caída |
| **Abstenciones por hecho** (puerta de hecho sobre los dos planes; nj-auditoria P3) | abstenciones con el texto de `NO_ACREDITA` («La pregunta pide un hecho de su caso…»), **aparte** de las indebidas: en total y en casos respondibles | 1 por réplica, siempre `sin-lsc-firma` (abstención esperada, aprobada): 0 en respondibles | veto si alguna cae en un caso que la base aprueba en las 3 réplicas, o si hay **> 3** en respondibles en total |
| Coste por pregunta | `costeEur` ÷ respuestas, terna ÷ base | 0,002029 € | **> 1,35** veces: no es un veto, sale `decide_propietario` |

- **Veredictos** (un lote válido sin vetos):
  - `integrar`: A ≥ +6 **y** R ≥ −4 en la peor réplica.
  - `repetir`: no integrar, pero A ≥ +3 **y** R ≥ −3 (la señal va en el sentido bueno y no llega).
  - `no_integrar`: cualquier veto, o ni A ni R llegan a la zona de repetición.
  - `decide_propietario`: la terna llegaría a `integrar` sin vetos, pero el coste por pregunta pasa de 1,35 veces el de la base; no se integra sin el propietario (código de salida distinto de 0).
  - `no_lanzar`: precondición (`--antes`), antes de gastar.
- **Tope de lanzamientos: 2 en total, y un lote inválido cuenta** (como `REGLA-terna-base-c10.md`; **distinto** de `REGLA-terna-norma-titulo.md`,
  donde el inválido no contaba: aquí cada lote cuesta ~0,8 € y un inválido a 10 puede ser efecto de la opción, por ejemplo un verificador
  desbordado). Lote inválido → `repetir` una vez; segundo inválido → `no_integrar` («no se mide a concurrencia 10»; lo que siga lo decide el propietario).
- **La repetición solo puede integrar si el primer lote válido estaba en zona de repetición y el segundo llega al umbral de integrar, sin vetos en ninguno.**
  Un veto en cualquiera de los dos lotes válidos es `no_integrar` (lo peor de los dos). Si el primero fue inválido, el segundo se juzga como primero.
- **Un coste mayor que 1,35 veces** no integra solo: el lector emite `decide_propietario` y lo decide el propietario. 1,32 es el máximo predicho; 1,35 deja 3 puntos de ruido del
  coste entre réplicas (±3 % en la base). A 1,35 el coste sube a 0,0027 €/pregunta (+0,0007 €): se acepta, porque el chat no compite por coste con esto.

## Por qué estos umbrales (con su probabilidad de salir por azar)

`azar-dos-planes.py` (semilla 3, 100 000 simulaciones por celda): remuestreo de los residuos por réplica dentro de cada uno de los **11 lotes** guardados
(10 a 1 y la base a 10), con correlación aciertos-R de −0,79, σ de aciertos 3,67, de R 2,46, de indebidas 2,67. Es la σ **prudente**: incluye código
inestable de los primeros lotes. Con la σ de los 4 últimos lotes (aciertos 2,53; R 1,26; subestima las colas con solo 12 residuos) las falsas alarmas son menores.

| Efecto desplazado (A sube, R baja) | integrar al 1.º | repetir | integra tras repetir | total integra |
|---|---|---|---|---|
| 0 (nada) | 0,058 | 0,066 | 0,004 | **0,062** |
| 3 | 0,203 | 0,239 | 0,049 | 0,252 |
| 4,5 (≈ lo simulado: 18 a 13,4) | 0,334 | 0,305 | 0,102 | **0,436** |
| 6 | 0,545 | 0,252 | 0,138 | 0,683 |

- **Falsa alarma ≈ 6 %** con la σ prudente (≈ 0,1 % con la del código actual). Se eligió (6, 4) frente a (5, 4), que dio 7,4 % de integrar con efecto 0 (7,8 % en total).
- **Potencia: si la simulación es exacta, la terna integra a la primera ≈ una de cada tres veces y, con una repetición, ≈ 44 %.** Es poco y es lo que hay: con 3 réplicas
  y σ de aciertos 3,7 no hay umbral que distinga +4,5 del azar con más del 5 % de riesgo. Una terna que no integra con efecto real vuelve a `repetir` o a `no_integrar`
  sin dañar nada; una que integra sin efecto es lo que se evita. La zona de repetición (A ≥ +3 y R ≥ −3, ≈ 31 % con +4,5) existe para no perder lo que sí va.
- **Por qué R y A a la vez.** R es el mecanismo (σ menor) y A lo que ve el usuario; las dos deben moverse. Con correlación −0,79 el requisito doble apenas cuesta potencia
  y evita integrar por un A que subió por otra etapa o un R que bajó sin aprobados.
- **Rango de ruido entre réplicas del mismo código:** aciertos 7 en la base a 10 (59/64/57), hasta 13 a concurrencia 1 (`ea1bea78`: 58/49/45, código anterior); R 3 en la base
  (10 a 12) y 8 en `ea1bea78` (11 a 19). El umbral A de +6 está por debajo de ese 7: **no se pretende que una diferencia de 6 aciertos no pueda ser ruido**, sino que
  sea rara (≈ 6 %) bajo el modelo y que R baje a la vez (R tiene menos ruido).
- **Vetos, con su falsa alarma sin efecto (σ prudente):** suelo (A cae ≥ 7) 4,5 %; indebidas (+5 en la peor) 3,2 %. Abstenciones correctas: en 33 réplicas guardadas el mínimo es 22 (nunca ≤ 21);
  suma de las 3: 68 a 73 (por eso el veto es una bajada de 6 o más: 67 o menos no se ha visto). P0: máximo 3 por réplica en los 11 lotes (el tope de 3 por réplica dejó de regir, antes de datos: ahora manda la base). Citas: 1,0 en las 33 réplicas.
- **Estables:** de los 38, los perdidos en ≥ 2 de 3 réplicas en lotes anteriores fueron 0 (`9822d9af`), 1 (`07cd1ca1`) y 3 (`eb1d8e3f`, código anterior). Veto con > 2:
  el 3 es el máximo histórico (código inestable) y en el código actual se esperan 0 o 1. **Sesgo declarado:** los 38 se eligieron *por* aprobar en las 6 réplicas de la base, así que
  regresan a la media; la terna no sabe cuántos perdería la propia base en réplicas nuevas, y el tope de 2 absorbe eso.
- **Abstenciones correctas (los 30 casos de abstención esperada, 25 ordinarios).** nj-auditoria estima 27 de 685 parejas con bloques que podrían romperlas: es el riesgo de la unión
  (evidencia añadida donde hoy se abstiene bien). Lo cubren cuatro guardas independientes: abstenciones correctas (arriba), P0 y P0 nuevo, los 50 estables (que incluyen `sin-*`) y A.
- **Verificador con 12 bloques (tope de entrada de 95 000 tokens).** No hay cifra previa. Si el verificador se desborda dará errores técnicos (`verificador_invalido`, tasa base 3 de 3675 pares):
  1 error técnico invalida el lote (`un_error`, repetir), 2 o más lo invalidan (`guarda`), y un segundo inválido es `no_integrar`.

## Lectores y sus límites (qué leen un lote encendido y cuáles no)

- **Embudo v2 y el congelado no leen un lote encendido:** `paso` exige `len(candidatas) <= 5` y `contar` `len(prev) <= 8`; con la unión (hasta 10 y 12) abortan con «bloques de candidatas»,
  y cada terna saldría inválida. Probado con un lote sintético de la forma de DOS_PLANES (10 candidatas, 12 bloques): v2 y v3 con los topes de la base abortan (`ValueError`); el v3 con
  `contar(r, 10, 12)` lo lee con las mismas causas que la base. **Embudo v3** (`embudo-replicas-v3.py`): `paso`, `contar` y `detalle` reciben los topes (5 y 8 por defecto) y `--dos-planes`
  los sube a 10 y 12; el resto es texto idéntico al v2 (`diff`). Probado en los **11 lotes guardados**: `contar` y `detalle` idénticos al v2 cifra a cifra; con los topes de DOS_PLANES, `causas` idénticas
  (solo cambia la subclasificación `perdidas_articulo`, que ninguna regla usa).
- **No adaptados, y la terna no los usa:** `eval/clasificar-retiradas.ts:98` (`reconstruirFuentes` devuelve `undefined` con más de 8 previas) y `eval/par-articulo.ts` (`.max(5)`) siguen rotos con un lote
  encendido; son de nj-motor y viven en `eval/`. No deben usarse para diagnosticar este lote hasta que se adapten y se prueben con un sintético de 12 bloques. `embudo-replicas.py` (congelado)
  y `embudo-replicas-v2.py` no se tocan (sellados): este lote se lee con el v3.
- **El plan B consta ahora en el informe** (`planSecundario`: `usado`, fecha propuesta). El lector lo cuenta (`plan_secundario`, descriptivo; no decide); la atribución por etapa sigue midiendo el efecto de la unión, no el bloque concreto.
- **Fechas.** Con fechas distintas se usa solo el plan A: ya no hay abstención nueva por discordancia. El criterio `fecha_total` se mantiene (base 0) por si otra vía de `fecha_por_precisar` crece.
- **Verificador.** `DOS_PLANES=on` exige `VERIFICADOR=on` (el lector comprueba `verificador` igual que la base).
- **Planes caídos y abstenciones por hecho:** ver la tabla; nj-auditoria los declaró P3 del arreglo `8bcf1c5f`.
- **Concurrencia 10 ya probada como instrumento** (`REGLA-terna-base-c10.md`, base `usable`). La terna lleva la guarda de concurrencia entera.

## Guarda del código (la lista del candidato la fija la ficha)

- `git diff --name-only <revisionGit de la base> <commit a lanzar> -- src tests eval ':(exclude)eval/resultados' package.json pnpm-lock.yaml` debe dar **solo** los archivos de `--archivos`, todos ellos
  (ni uno más ni uno menos) e incluyendo `src/pipeline/run.ts`. **Nunca** `eval/judge.ts`, `eval/cases/`, `eval/PRERREGISTRO.md` ni `src/core/`, aunque estén en la lista (el lector los rechaza).
- **Comprobado hoy sobre `8bcf1c5f6fab20b470729a9b5946076697822695` (candidato; los mismos 8 archivos que `53214edb`):** entre `2b643594` (la base) y ese commit difieren exactamente 8 archivos
  (`eval/cli.ts`, `eval/run.ts`, `src/pipeline/run.ts`, `src/server/deps.ts`, `tests/eval/cli.test.ts`, `tests/eval/run.test.ts`, `tests/pipeline/dos-planes.test.ts`,
  `tests/server/deps.test.ts`; `git diff --name-only 53214edb 8bcf1c5f`: los mismos 8). **`main` no tiene más cambios de `src/`, `tests/` ni `eval/` desde la base** (`git diff --name-only 2b643594 main -- src tests eval ...`: vacío; solo cambian
  3 informes de `eval/resultados`), así que el candidato nuevo se aísla como «base + sus archivos». Si `main` cambia código antes del lanzamiento, la guarda lo detecta (archivo fuera de lista) y hay que
  lanzar desde una rama que sea la base más el candidato, o cambiar la base.
- Los informes exigen árbol limpio y `revisionGit` igual al commit lanzado (`validar` del embudo). La ficha fija desde qué árbol se lanza y su commit.

## Orden de lectura

1. Antes de lanzar: `python3 -IB dos-planes.py --antes <lote base> <revisionGit base> <commit a lanzar> --archivos <lista>` → `lanzable`.
2. Tras el lote: `python3 -IB dos-planes.py --decidir <lote base> <revisionGit base> <lote1> <commit lanzado> [<lote2> <commit>] --archivos <lista>`.
   El código de salida es 0 solo con `integrar`. Los informes del lote deben estar en `eval/resultados` (la guarda y `p0-historial.py` los leen desde allí).
3. Prueba y ensayo: `python3 -IB prueba_dos_planes.py`; `--decidir --ensayo <base> <base>` (base contra base) debe dar `no_integrar`, nivel `no` y sin vetos (ensayado, ver la ficha).
4. Nada de lo que sale del lector se reinterpreta: si el veredicto es `repetir` se hace lo que dice la regla, y no se altera ningún umbral tras ver datos.

## Límites

- Con 3 réplicas la terna detecta efectos de unos 6 aciertos y 4 de R; el efecto simulado (≈ 4,5) cae por debajo: una terna sin `integrar` **no** prueba que la unión no sirva.
- `dosPlanes` ausente significa apagado (no se escribe `false`); nj-auditoria P3-6.
- La terna usa el verificador activo (configuración de la base, comprobada por el lector con `CLAVES_IGUALES`); `DOS_PLANES=on` con `VERIFICADOR=off` ya no arranca.
- Nada de esto autoriza integrar: `integrar` es una recomendación para la coordinadora; la integración la decide Dirección tras revisión.

## Corrección antes de datos (19/12, 03:55; revisión de nj-calidad P1 y P2; no hay datos de la terna)

Se cambia la regla y el lector antes de lanzar nada, y se dice aquí para que no parezca un ajuste tras ver resultados. Cambios:
1. **El candidato se fija en el lector** (`CANDIDATO = 8bcf1c5f6fab20b470729a9b5946076697822695`): `--antes` da `no_lanzar` con otro commit a lanzar y `--decidir` da `no_lanzar` si el `revisionGit` del lote es otro (contraejemplo: `53214edb`, que toca los mismos 8 archivos). Además, cada réplica de la terna debe tener `con_plan > 0` (alguna respuesta con `planSecundario`); si no, el lote es inválido.
2. **P0.** La primera corrección (03:40, decisión de Dirección: veto si la suma o la peor réplica superaban a la base) estaba mal, y el error fue de Dirección: con las 30 réplicas guardadas a concurrencia 1 (P0 por réplica: 1 en 6, 2 en 14, 3 en 10) vetaba el 100 % de las ternas sin cambio, y 10 de 10 lotes. Queda, decidido a las 03:51 y también antes de datos: veto si (a) suma de las 3 réplicas > suma de la base + 6, (b) alguna réplica > 3, (c) P0 nuevo, o (d) un caso con P0 en 3 de 3 réplicas y en 0 de las 3 de la base. La (d) se midió con 2 de 3 (cubre el contraejemplo `sin-lsc-firma`) y daba una falsa alarma del 99 % (remuestreo de las 30 réplicas contra la base; 10 de 10 lotes); pasaba del 10 %, así que se subió a 3 de 3 (61 %; 9 de 10 lotes; casi todo `sin-lsc-firma`, el defecto conocido de los lotes viejos, sin P0 en la base). Esa cifra está sesgada por código viejo (`sin-lsc-firma` y `der-lsc-objeto` eran defectos que el código actual ya no tiene). Contra el único lote del mismo código que la base, `66b31d05` (c1, mismo `src`) frente a `7ec9b0c7`: **(d) con 3 de 3 no lo veta** (casos con P0 en 3 de 3 y 0 en la base: ninguno) y **(d) con 2 de 3 sí lo vetaría** (`der-lsc-objeto`); se deja 3 de 3. No hay una terna repetida del mismo código a concurrencia 10 con la que medir la tasa real. (a) vetaría el 3,7 % de las ternas remuestreadas y (b) el 0 %. Límite conocido: 5 abstenciones correctas rotas con P0 por réplica [3,3,1] (suma 7, máximo 3, casos distintos) **no** vetan por P0 ni por abstenciones (22,22,24 no baja de 22 ni la suma baja 6). Veto (e) propuesto por Dirección, **fuera**: suma de P0 en casos de abstención esperada (los 30) en las 3 réplicas > la de la base (2) + k. En los lotes guardados todos los P0 caen en esos casos, así que (e) es la misma medida que (a). Para vetar el contraejemplo [3,3,1] (suma 7) haría falta k ≤ 4; para una falsa alarma ≤ 10 % en el remuestreo hace falta k ≥ 6 (k = 5: 19 %; k = 4: 48 %); `66b31d05` frente a la base (suma 5) exige k ≥ 3. No existe k que cumpla las dos cosas (vetar [3,3,1] y ≤ 10 %), y (a) con k = 6 es la que queda. Las probabilidades de `integrar` de esta regla son cotas superiores.
3. **Coste**: pasa de veto a `decide_propietario`. Se retira el `errores >= 2` propio de `evaluar_lote`: la guarda **no** invalidó un lote con 1 error en cada una de dos réplicas (observado); lo invalida el embudo (`valida = not errores`, `embudo-replicas-v3.py:185`), con causa `otra` en vez de `guarda`; el desenlace es el mismo (`repetir`, o `no_integrar` si es el segundo).
4. La prueba incluye ahora el contraejemplo `53214edb`, el lote sin `planSecundario`, el P0 nuevo (mata el mutante `if False:`) y la suma y la peor réplica de P0.
