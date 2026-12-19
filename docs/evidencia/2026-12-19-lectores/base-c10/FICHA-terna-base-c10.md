## Ficha de lanzamiento de la terna base a concurrencia 10 (rellena por Dirección, 19/12)

Se rellena y se comitea **antes de lanzar**, junto con `REGLA-terna-base-c10.md` (su hash va en la ficha). No se toca después de ver datos.
Una ficha con un campo vacío no autoriza el lanzamiento.

| Campo | Valor |
|---|---|
| Fecha y hora de la ficha (Europe/Madrid) | 19/12/2026 01:15 |
| SHA a lanzar (`main` tal cual; árbol limpio; **40 hex**; será el `revisionGit` del lote) | código `b8ad9f4f763aceccbc1b179a182d0618e034baf8`; el `revisionGit` será el commit de esta ficha, que solo la añade (mismo árbol en las rutas de `mismo_codigo`); ese es el que va a `--decidir` |
| Hash SHA-256 de `REGLA-terna-base-c10.md` | `142430ebbf37e4b67822b0bb04bc6b2129bb6a18a96fa3f11d27815b8f215475` |
| Lote base a concurrencia 1 y su `revisionGit` | `2026-12-18T22-25-03.845Z-66b31d05-01c8-4186-bf54-b9eb7f80d4ab` y `f4f768ccb9f59b6b84ceed98e3167b793c9b16a8` (confirmado) |
| `base-c10.py --antes` (veredicto y cifras base leídas) | `lanzable`, `motivos` []; aciertos de la base 59, 57 y 63; peor F [2]; base válida (salida completa en `tmp_codex/salidas/terna1b/base-c10-antes.json`) |
| `git diff --quiet --end-of-options <revisionGit base> <SHA a lanzar> -- ':(top)src' ':(top)tests' ':(top)eval' ':(top,exclude)eval/resultados' ':(top)package.json' ':(top)pnpm-lock.yaml'` | exit 0 |
| Embudo v2 (comiteado en `31a736a5`): SHA-256 y `SHA_EMBUDO_V2` de `base-c10.py` | `17fbea524aec4e88…` en los dos (coinciden) |
| Pruebas: `prueba_base_c10: ok`, y la prueba del embudo v2 | `prueba_base_c10: ok`; `prueba_embudo_v2: ok (6 pruebas)` |
| Entorno: ninguna variable cambia respecto a la terna 3 | **Una sí:** `ANTHROPIC_BUDGET_EUR` pasó de 50 a 212 (tope D3, decisión del propietario); no entra en la configuración que compara `base-c10.py` (sus campos: juez, batería, modelo, verificador, implicación, precios…), ni en la huella. Ninguna otra |
| Estimación del evaluador (`costeEstimadoEur`) y saldo del tope | ≈ 11,40 € (cota previa); saldo 212 − 14,44 = 197,56 € |
| Estimación de la regla / tope de autorización | 0,65 € / 0,80 € (1,6 € con repetición) |
| Cola de `pesado.mjs` vacía | se comprueba y se anota en la carga justo antes de lanzar |
| Comando de lanzamiento | `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10` |
| Número de lanzamiento (1 o 2, tope 2; todo lanzamiento inválido o `no_usable` cuenta) y motivo si es el 2 | 1 |

- **Tasa base de errores técnicos a concurrencia 1** (para no atribuir a la concurrencia un error sin base): 3 en 3675 pares
  (0,08 %) en todos los lotes v1.1 con juez v3 a 1, los tres `verificador_invalido/salida_invalida`; los errores ya vistos a 10 y a 25
  (`68040639`, `1c6e3cf3`) son de la misma clase, no del BOE ni 429.

### Después del lanzamiento (se rellena al leer; no se edita lo de arriba)

| Campo | Valor |
|---|---|
| Lote de la terna a 10 y sus tres informes (SHA-256) | `2026-12-19T00-15-20.084Z-7ec9b0c7-afe1-4716-b851-a31eda6088ea` (`revisionGit` `2b643594`); `00772fdf…`, `26cc2e4c…`, `0a2f2f6c…`; informes en `d92ad817` |
| `base-c10.py --decidir`: veredicto y motivos | **`usable`**, `motivos` [] |
| Aciertos por réplica: base a 1 / terna a 10, rango conjunto y diferencia de medias | 59, 57, 63 / 59, 64, 57; rango 7 (≤ 13); medias 59,67 y 60,0 (diferencia 0,33 ≤ 6) |
| Guarda de concurrencia: 429, errores técnicos por réplica y en total, y `causa_invalidez` | 0 respuestas 429; 0 errores técnicos (0, 0, 0; total 0); no salta; embudo v2 `lote_valido` true |
| Duración real de la terna y p95 por caso (reloj de Dirección) | de 01:15:18 a 01:19:16, unos 4 minutos (a 1, unos 38); p95 por caso 12,2, 11,7 y 11,1 s (`duracion_estimada_s` 9470 es una estimación, no la real) |
| Descriptivos (cobertura, indebidas, citas, P0, etapas) | contrastes entre réplicas de 7/7, 9/2 y 8/14 pares ganados/perdidos; salidas en `tmp_codex/salidas/base-c10/lectura/` |
| Qué se decide según la tabla de la regla | la concurrencia 10 es **usable** dentro de lo que la regla detecta (unos 6 aciertos de media, 10 de rango); `7ec9b0c7` es la base de las variantes a 10. Gasto 0,6393 €; reservas 9. Carga: durante la terna arrancaron tres agentes (uno con `pnpm install`); 0 errores |
