# F4-NUMEROS · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (268 pruebas de las cuatro órdenes con Postgres temporal, repetidas por Claude; tsc 0; Stryker focal 95,41 %)
Revisado por Claude coordinador (D7)

## Evidencia y límites

- Solo cambian los tres archivos permitidos (`git status --short` en el worktree). Diff de 80 líneas.
- Claude repitió en el worktree `node herramientas/verificar.mjs producto pnpm test tests/pipeline/plan.test.ts
  tests/pipeline/run.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts` → 268/268, rc 0, y `tsc --noEmit` → 0.
  Con tsx: «artículo 1902 del Código Civil» → hoy (antes null); «Constitución de 1978» y «en 2015» sin cambios.
- La regla solo filtra el grupo `anio` (año aislado): prefijo de artículo anclado al final del texto anterior, con
  enumeraciones por «,», «y», «e», y sufijo de importe (euros, euro, €, %). Fechas ISO, numéricas y literales intactas.
- Impacto en baterías: 0 de 105 casos cambian en v1.0 y 0 de 105 en v1.1 (`tmp_codex/salidas/impacto-fechas.txt`).
- **Error mío en el ENCARGO:** la columna «hoy en main» de la fila 9 decía `2015-06-30`; en main da `null` porque
  cuenta dos «años», 1902 y 2015. El resultado esperado (`2015-06-30`) era correcto y la rama lo cumple. Lo corrijo en
  el ENCARGO al integrar.
- Mutación: 179 muertos, 29 por tiempo, 31 de compilación, 10 supervivientes, todos en código anterior al encargo:
  `parsePlan` (líneas 41 y 43, vallas de JSON) y la rama de fecha numérica y los valores por defecto de la
  desestructuración (63 y 65). P3: la rama `anioNumerico` sobrevive porque las pruebas usan una propuesta igual a la
  fecha, y una fecha vacía también la acepta (`startsWith('')`). Queda para F4-FECHAS; no bloquea.
- Fuera de alcance, sin cambios: «la Constitución de 1978» sigue dando null (contrato F4-FECHAS).

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-NUMEROS, los números de artículo y los importes no se toman por años

Por qué: #0152, «artículo 1902 del Código Civil» o «multa de 3000 euros» se abstenían con fecha_por_precisar porque
cualquier número aislado de cuatro cifras contaba como año.
Qué: fechasExplicitas descarta el año aislado tras «artículo/art./arts.» (y sus enumeraciones) y antes de euros, € o %.
Prueba: oráculo de 14 filas, 2 de historial, 10 de contexto y propiedad fast-check de 1.000 ejecuciones; runQuestion
busca y responde con la fecha de hoy; 268 pruebas con Postgres; Stryker focal 95,41 %; 0 casos de v1.0 y v1.1 cambian.
