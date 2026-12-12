# Etapas de búsqueda base y T44 (enmienda 3), 2026-12-12

Regla: enmienda 3 de la regla de T44 en `eval/PRERREGISTRO.md`. La etapa de búsqueda **solo puede parar**: si el peor
alcance de T44 no supera al mejor de la base, T44 no pasa a brazos de pago. Nunca adopta.

## Condiciones

| | Base | T44 |
|---|---|---|
| Revisión | `83e1bc4` (`main`) | `412e61e` (`codex/busqueda`, solo sus 4 archivos sobre `83e1bc4`) |
| Copia del BOE | sincronizada, 0 normas actualizadas, marca 06:18:30 UTC | sincronizada, 0 normas actualizadas, marca 06:48:23 UTC |
| `search_cache` vaciada | 1.415 filas | 856 filas |
| Registro de gasto al empezar | 2,03491 € / 3.624 cargos | 2,09837 € / 3.939 cargos |
| Inicio | 06:22:06 UTC | 06:48:23 UTC |
| Informes | `eval/resultados/…179965c3…-busqueda-r{1,2,3}.json` (commit `f146758`) | `…0d6d6035…-busqueda-r{1,2,3}.json` (commit `06fd621`) |

- La configuración de los informes coincide salvo revisión, fecha, lote, archivo y la huella que los incluye.
  `rechazados` y `deriva` vacíos en las seis réplicas.
- `sha256CambiosGit` es una constante (`eval/run.ts:557`, hash de la cadena vacía): no prueba un árbol limpio. Lo
  prueban los `git status` del coordinador antes de cada lanzamiento (árbol limpio en `main`; worktree de T44 con solo su
  commit).
- `main` difiere de `83e1bc4` solo en `docs/` y `eval/resultados/` (`git diff --name-only 83e1bc4 HEAD`).

## Validez y gasto

- `docs/evidencia/2026-12-12-validez.py`: código de salida 0 en las seis réplicas; 0/105 abstenciones técnicas y 0
  respuestas en todas.
- Cortes previstos (tokens contados > 95.000): base 1, 1 y 0; T44 0, 0 y 0. Ninguna réplica pasa de 2: no se paran los
  brazos de pago por este motivo.
- D3: base 0,06346 € en 315 cargos; T44 0,06958 € en 316 cargos. En ambas, igual a la suma de `costeEur` de sus tres
  informes, con 0 reservas abiertas.

## Resultado

Alcance de `docs/evidencia/2026-12-12-alcance.py` (80 casos respondibles de la batería de desarrollo v1.1):

| Réplica | Base | T44 |
|---|---|---|
| r1 | 39 (48,8 %) | 64 (80,0 %) |
| r2 | 41 (51,2 %) | 66 (82,5 %) |
| r3 | 39 (48,8 %) | 61 (76,2 %) |

**Peor de T44 (61) > mejor de la base (41): T44 pasa a los brazos de pago.** No se adopta nada: lo decide el brazo
completo de respuesta. Ningún caso que la base alcance en sus tres réplicas lo pierde T44 en las tres; T44 alcanza en sus
tres réplicas 14 casos que la base no alcanza en ninguna.

Solo informativo (`docs/evidencia/2026-12-12-bloques.py`): artículo esperado entre los bloques previos al verificador,
base 33, 31 y 31; T44 53, 57 y 49.

Límites: alcance por norma, sobre el conjunto de desarrollo y por un camino parcial (sin verificador ni redactor). T44
se diseñó tras una réplica en vivo de esta misma batería: la cifra es optimista. Las réplicas de T44 se separan 5 casos.

## Desviaciones de procedimiento

1. `alcance.py` de la base se ejecutó **antes** de que entrara el commit de sus informes (commitlint rechazó el primer
   intento). Los informes no cambiaron: sus sha256 están en el mensaje de `f146758`.
2. `bloques.py` se probó una vez sobre la réplica r1 de la base antes de comitearlo (cifra vista: 33). No se cambió
   después y lo dice su docstring. No afecta a la regla, que lee solo `alcance.py`.

## Lo que corrió a la vez

- Durante la base: tests y mutantes de T44 sobre la misma base de datos. Solo tocan filas propias
  (`tests/integration/repo.db.test.ts`, `docId` de prueba borrado al final) y los tests de gasto usan tablas temporales o
  esquemas propios: sin efecto en la caché ni en el registro de la etapa.
- Durante T44: Codex con T57 (embeddings: sus tests no llaman al BOE ni escriben en `llm_spend`) y lotes de prueba de
  OpenAI (permitidos por la enmienda).
- Después de T44 (no durante): las grabaciones para la web añadieron **8 cargos (0,00606 €)**, ids 4256-4263, de 07:23:03
  a 07:23:41 UTC. *Corrección:* la primera versión de esta nota decía 5 cargos (0,00302 €) y estaba mal: no contaba la
  tercera grabación (ids 4261-4263). Con ella, el registro cuadra: 4.263 cargos y 2,17401 €, sin ningún cargo de tests.
