# Auditoría Sonnet de c4bcbf1

fix(boe): F4-RANGOS, ordenar la Ley Orgánica junto a la Ley antes de limitar resultados

La entrega cumple el encargo. No encuentro P1 ni P2, solo dos P3. No ejecuté tests, así que no he comprobado que pasen.

**Alcance.** El commit `c4bcbf1` toca solo 3 ficheros: `src/sources/boe/parse.ts`, `tests/sources/boe/parse.test.ts` y `tests/sources/local.db.test.ts`. No hay migraciones, SQL, conector ni pipeline modificados. No hay secretos ni datos de clientes. La autorización por recurso (404 a lo ajeno) no aplica, porque el cambio no añade ni toca endpoints.

**Cumplimiento del encargo**
- `src/sources/boe/parse.ts:185` añade solo `['Ley Orgánica', 3]`, con la etiqueta exacta, sin subcadenas ni casos por norma.
- `rankNormas` (`parse.ts:189-195`) conserva la firma, el orden estatal → no agotada → rango, y la estabilidad. `toSorted` no muta la entrada.
- `local.ts:60` sigue llamando a `rankNormas` antes de `.slice(0, limit)`, como pedía el encargo. El comentario de `local.ts:46` sigue siendo cierto.
- `RESULTADO.md` separa el defecto del mapa, el contraste sintético y el caso histórico de T66. No afirma una causa única ni una recuperación lograda, y mantiene #0016 abierto con las comprobaciones futuras.

**Tests de comportamiento**
- `parse.test.ts:146-155` parte de la ficha real (`lopdgdd-metadatos.json`) y comprueba el orden y que no se muta la entrada.
- `parse.test.ts:157-189` usa datos inventados en cuatro bolsas permutadas. Cubre ámbito autonómico, vigencia agotada, `Ley Orgánica Municipal` (etiqueta no exacta, que queda en clase 0) y estabilidad. Calculé a mano las salidas esperadas de los casos 3 y 4 y coinciden con el comparador. Sin la entrada del mapa, `lo` caería a la clase 0, así que los tests fallarían.
- `local.db.test.ts:17-31` inserta en orden inverso (Z, C, B, A) con títulos idénticos y comprueba el orden a través del conector real con Postgres. Con límite 2 espera `['B','Z']`. Sin el cambio saldría `['B','C']`, así que el test prueba que la clasificación actúa antes del corte. También verifica que el espía de `fetch` no se llama.

**Hallazgos**
- **P3** `tests/sources/local.db.test.ts:17`: usa `test.skipIf(!process.env.DATABASE_URL)`. Sin esa variable el test se salta en silencio y no ejercita el corte. Es la convención del fichero (`:32` hace lo mismo), pero la prueba del orden antes del límite solo existe con Postgres. Debería exigirse en la puerta de CI.
- **P3** `local.db.test.ts:28`: la aserción con límite 4 devuelve las 4 filas, así que no distingue el corte. Solo la de límite 2 (`:29`) lo prueba. Es redundante, no incorrecto.

**Lo que no pude comprobar**
- No ejecuté los tests ni la mutación focal. Lo que `RESULTADO.md` afirma sobre ellos (rojo/verde, Stryker, limpieza de Postgres) queda sin verificar.
- Leí el `ENCARGO.md` hasta la línea 40 y solo parte de `RESULTADO.md`. No vi la aceptación completa ni el final de la sección «Encontrado».
- No verifiqué las cifras de los informes históricos (`busqueda-r{1,2,3}.json`).
- No abrí `REVISION.md`, como pedías, ni ningún `.env`.

VEREDICTO: P1=0 P2=0 P3=2
