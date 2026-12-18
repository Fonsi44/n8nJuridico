# Ficha de lanzamiento de la terna 3 (fecha-marco), 18/12/2026, antes de lanzar

Regla: `docs/evidencia/2026-12-18-lectores/fecha-marco/REGLA-terna-fecha-marco.md` (v2, con la corrección de nj-auditoria de las 23:03, el orden de los hechos unificado y la concurrencia 1 de las 23:20; sha256 en el commit que la lanza), con su
conjunto sellado `marco-sintetico.json` `08e6d4ed…`. Rellena Dirección; no se toca después de ver datos.

| Campo | Valor |
|---|---|
| SHA medido | `0b70e596` (main con el diff de `claude/fecha-marco-p2c` `84159323`: P2B y P2-C, sin N305). El `revisionGit` de los informes será el commit de esta ficha, que solo añade este archivo: mismo árbol en `src/`, `tests/` y `eval/` |
| Base | lote `9822d9af` (terna 1), código `c1e77182`: fila «se quedan, y su lote es el `9822d9af`» de «Qué base es» (terna 2 no medida ni integrada: cita-corta da `no_lanzar`) |
| Archivos sobre la base | `git diff --name-only c1e77182 0b70e596 -- src/ tests/ eval/ ':(exclude)eval/resultados'`: `src/pipeline/plan.ts`, `tests/eval/bateria.test.ts`, `tests/pipeline/plan.test.ts` (la lista máxima, nada más) |
| Comprobación previa sintética | `tsx …/marco-sintetico.ts . <git archive c1e77182>` sobre `0b70e596`: **`apta` true**, `motivos` [], `exigidos_fallan` [], informativos que fallan: `N206 N207` (recall) y `N305 N501 N502 N503 N504` (fecha futura única, límite pendiente del propietario); regresión: 338 sondas, distintos solo los dos objetivos |
| Cifras base leídas | `fecha-marco.py` sobre `9822d9af`: F 2, 2 y 2 (peor 2: se cumple la precondición); fuera 0; vigencia falsa 0; `refDate` en 73, 71 y 69 casos por réplica; estables ya perdidos (1 o menos de 3): ninguno (`articulo-casos.py`: seis no aprobados en una sola réplica cada uno) |
| Ensayo en seco del lector | `fecha-marco.py --decidir 9822d9af 9822d9af` sobre la base: `no_integrar` (F 2, 2, 2 y `refDate` de los objetivos no observable), `ref_distintas` [], `ref_nuevas_sin_base` [], `estables_perdidos` []: el lector no aborta con esta base |
| Suite sobre `0b70e596` | `pesado.mjs ejecutar -- pnpm verificar --sin-mutantes`: rc 0; 102 archivos, 4562 pruebas pasan, 1 omitida; typecheck, lint, cobertura y duplicados |
| Sellos de los lectores | los 11 sha256 de la regla, comprobados: 0 distintos |
| Concurrencia | **1** (corrección de la regla, 23:20: el embudo congelado aborta con un lote a 10, comprobado con `68040639`); la guarda de concurrencia no aplica |
| Gasto | estimación 0,58 € (tope de la regla 0,70 €); van 13,795 € de 50 € (D3); reservas retenidas: 9, la base de la guarda |
| Carga antes de lanzar | `pesado.mjs estado`: 0 en curso, 0 en cola, CPU libre 81 %, memoria libre 80 %; `uptime` 23:09, carga 2,22 |

- Tope de la regla: 2 ternas. Esta es la primera. Si no gana, `0b70e596` se revierte.
- **Límite, escrito antes de los datos:** el informe no guarda la fecha que propone el planificador cuando el caso se abstiene
  (`planEfectivo` ausente en los dos objetivos de `9822d9af`), así que no se sabe de antemano si Haiku propone 2012-02-01 y 2017-03-02.
- La terna no ve la fecha futura única ni otras vigencias falsas por marco que la batería no tiene: se anuncia como límite.
