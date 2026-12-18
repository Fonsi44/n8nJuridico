# Ficha de lanzamiento de la terna de norma-titulo (plantilla vacía, 19/12/2026)

Regla: `docs/evidencia/2026-12-19-lectores/norma-titulo/REGLA-terna-norma-titulo.md` (sha256 en el commit que la lanza). La rellena
Dirección y se comitea antes de lanzar; no se toca después de ver datos. Todo valor `<pendiente>` es un hueco, no un dato.

| Campo | Valor |
|---|---|
| SHA medido | `<pendiente: main sin o con fecha-marco, según la base, más el diff de 02594aa5>` |
| `revisionGit` esperado de los informes | `<pendiente: el commit de esta ficha, que solo añade este archivo>` |
| Base (lote y código) | `<pendiente: por defecto 66b31d05 (revisionGit f4f768cc, terna 3 de fecha-marco integrada); 9822d9af (c1e77182) solo si fecha-marco se revierte>` |
| Guarda del diff | `<pendiente: salida de git diff --name-only <revisionGit de la base> <SHA> -- src/ tests/ eval/ ':(exclude)eval/resultados'; debe ser src/pipeline/run.ts y tests/pipeline/run.test.ts, nada más>` |
| Cifras base leídas | `<pendiente: N por réplica y N_peor, aciertos, estables ya perdidos y coste, con la orden de «Cifras base»; N_peor de la base debe ser menor que 2>` |
| Ensayo en seco del lector | `<pendiente: norma-titulo.py --decidir <base> <base> sobre la base elegida, con y sin --reproduccion>` |
| Comprobación de sellos | `<pendiente: los sha256 de la regla, 0 distintos>` |
| Concurrencia | `<pendiente: 1 (rama b) o 10 (rama a)>` |
| Embudo v2 (solo rama a) | `<pendiente: sha256 del resellado de nj-terna (sin articulo_en_ambas a concurrencia distinta de 1), de su prueba y ensayo con 68040639 a 10 y con 66b31d05 a 1>` |
| Suite sobre el SHA | `<pendiente: pesado.mjs ejecutar -- pnpm verificar --sin-mutantes, rc y recuentos>` |
| Reproducción: ruta de las órdenes | `<pendiente: dónde se guardan base.json y variante.json de la reproducción, y la máquina con Postgres local>` |
| Gasto | `<pendiente: estimación 0,64 € (tope 0,80 €); gasto acumulado contra el tope D3 vigente (165 € provisional; 200 $ hasta el 10/01/2027); reservas retenidas>` |
| Carga antes de lanzar | `<pendiente: pesado.mjs estado: en curso, en cola, CPU y memoria libres>` |

- Tope de la regla: 2 ternas. `<pendiente: número de esta (1 o 2)>`.
- Si no gana, no se integra el cambio; el SHA se descarta.
