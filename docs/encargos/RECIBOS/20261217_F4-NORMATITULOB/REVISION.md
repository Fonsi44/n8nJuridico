# F4-NORMATITULOB · Revisión de coordinación

integrar la rama: SÍ

Revisado por Claude coordinador el 18/12, con una auditoría independiente de un subagente Sonnet que no leyó el
RESULTADO del autor.

## Evidencia y límites

- El P2 de A queda resuelto. El auditor lo reprodujo con una prueba propia, con dobles y sin red: tras una evidencia
  previa de A, una mixta B vacía y el título [A, C], se hacen tres consultas y entra la evidencia de C
  (`src/pipeline/run.ts:174-190`; decía 193-200, que era incorrecto, según la revisora). Si A viene de la propia mixta, corta por su evidencia, como pide el encargo.
- Una norma ajena no entra por palabras sueltas, parciales ni permutadas. Las pruebas focales dan 187 de 187
  (`tests/pipeline/run.test.ts`).
- Alcance: solo `src/pipeline/run.ts` y su prueba. No toca `src/core/` ni nada que importe `eval/judge.ts`.
- **P3-1:** la contigüidad no exige que las palabras sean distintivas. Con títulos genéricos («Ley Orgánica», «Código
  Civil», «Ley 3») puede entrar como primera una norma ajena. Es lo que pide el encargo, y la terna lo vigila con su
  guarda de normas ajenas.
- **P3-2:** solo se ignoran «de» y «del», y no «los». Es conservador.
- **P3-3:** tras un fallo del complemento no se reintenta, coherente con el encargo.

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-NORMATITULO, anteponer la norma primera por título que pierde la búsqueda mixta

Por qué: en 5 de las 11 pérdidas por norma de la base SERIES (ea1bea78), la búsqueda encontraba la norma como primera
por título y la perdía al exigir frases (la cifra salía de un análisis sin versionar; el lector `norma-casos.py` la reproduce: 5 pérdidas por abstención de los casos nombrados).
Qué: run.ts antepone esa norma con título de dos o más palabras en secuencia contigua, si la mixta trae 1 o 2 ajenas, sin
ampliar el cupo y sin repetir una complementaria ya procesada (corrige el P2 de A).
Prueba: tests/pipeline/run.test.ts 187/187; auditoría independiente que reproduce y cierra el P2 de A; mutación del
autor sobre run.ts.
