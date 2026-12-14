# F2-REFERENCIAS · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base 76d9e67, 121/121 focales y cinco casos de atribución o rango reproducidos en el worktree)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance e independencia

- Antes de lanzar, revisión sin contexto `d32_referencias_lanzar` sobre el encargo de SHA-256
  `36d79c46d8f40f0b6c21774975a25d789806377aba0b3e02ad85a5bb4f7cab13`.
  La sesión nueva `d32_referencias_resultado` revisó la entrega contra el plan 5, diseño, encargo,
  fuentes, pruebas y mutación. Dictamen NO. Reproduje sus cuatro casos y un truncamiento adicional.
- META con salida 0, resultado presente y bróker cerrado. Índice idéntico a `codex.diff`, SHA-256
  `9f24c5fef494becd72097374086026c4b8b85d79089a2ef68e8e6f8c83266b7d`.
  Solo `src/comprobador/referencias.ts` y `tests/comprobador/referencias.test.ts`.

## Hallazgos sobre referencias.ts

1. **P1. Se inventa un artículo a partir del número de una ley.** Líneas 47–48 y 154–170. Con el alias
   corto «Ley» válido en las pruebas 123–129 y 292–303, «art. 9 LEY 9/2020» produce correctamente
   `no_localizada` para [5,6), pero vuelve a capturar [11,12) y lo identifica como artículo 9 de L.
   Incluso «LEY 9/2020» sin indicador inventa un artículo. Una designación legal no es una sigla
   antepuesta y su numeración no se relee como artículo.
2. **P1. Se permite elegir una norma ajena a una designación explícita.** Líneas 106, 124–145, 154–156
   y 175–183. «art. 9 de la LECrim» permite identificar L/a9. La sesión independiente lo reprodujo con
   BOE-A-1994-26003/a9 de la LAU. «LECRIM» sí se rechaza. La grafía mixta se usa en
   `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:58,67,242`. Con «LECrim» en el catálogo, el
   orden inverso «LECrim 9» devuelve una lista vacía. Conservar «LEC 135.5», los límites Unicode,
   el alias más largo y el negativo «XXnombre» sin nexo de las pruebas 370–374.
3. **P2. Se pierde un artículo seguido de una palabra que comienza por un sufijo.** Líneas 48–63.
   «art. 9 termina aquí.» da una lista vacía. Consume «ter» y descarta «mina». «art. 9 tiene efectos.»
   conserva la mención. Exigir un límite del sufijo sin aceptar «9a» ni «9bisx».
4. **P2. Se corta un intervalo y se pierde la mención siguiente.** Líneas 48, 57–58 y 66–78.
   «arts. 9 a 12 bis y 10 LAU» devuelve solo [6,12) «9 a 12». El extremo incluye «bis» y el
   10 debe conservarse, como sucede sin ese sufijo. Los intervalos completos quedan sin localizar.
5. **P1. Se ofrece el artículo simple al recortar un ordinal con sufijo.** Líneas 48–63 y 168–170.
   Tanto «art. 9.º bis LAU» como «art. 9. BIS LAU» ofrecen elegir L/a9 en [5,6). Aunque los ordinales
   se declararon fuera de gramática, el paso 3 prohíbe devolver un artículo parcial. Preservar el
   sufijo inequívoco o dejar la expresión completa sin localizar. Un punto final normal sigue siendo válido.

## Reproducción sintética

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const {detectarReferencias:d,elegirReferencia:e}=require('./src/comprobador/referencias.ts');
const catalogo = ['9','10'].map(x=>({articulo:x,blockId:'a'+x,normaId:'L',alias:['LAU','Ley','Ley 29/1994']}));
for (const texto of ['art. 9 de la LECrim','art. 9 de la LECRIM','art. 9 LEY 9/2020','LEY 9/2020','art. 9 termina aquí.','art. 9 tiene efectos.','arts. 9 a 12 bis y 10 LAU','arts. 9 a 12 y 10 LAU','art. 9-12bis y 10 LAU','art. 9.º bis LAU','art. 9. BIS LAU','art. 9 bis LAU','art. 9 ter LAU','art. 9.0','art. 9a','art. 9.1.2','art. 9 de la LAU y 100 euros.']) {
  console.log(texto,JSON.stringify(d({texto,catalogo}).map(r=>[r.inicio,r.fin,texto.slice(r.inicio,r.fin),r.estado,r.candidatas.length,r.blockId])));
}
try {console.log(e({texto:'art. 9 de la LECrim',catalogo},{inicio:5,fin:6,normaId:'L',blockId:'a9'}).estado)}
catch(err){console.log(err.message)}
for (const texto of ['LECrim 9','LECRIM 9','art. 9 LECrim']) {
  console.log(texto,d({texto,catalogo:[{articulo:'9',blockId:'b',normaId:'M',alias:['LECrim']}]}).map(r=>r.estado));
}
NODE
```

## Verificación de coordinación

- La entrega informa de 121/121 y 1779 de 1783, cuatro omitidas. En la repetición de las órdenes de
  Tests, `tmp_codex/salidas/coord-nucleo.ZMNHsa`, pasaron 121 en tres archivos y 1782 en 81 archivos,
  una omitida. Salidas de focal, verificación de producto y mutación a cero. Las dos temporales nuevas
  observadas durante las verificaciones ya no figuraban en el catálogo al terminar.
- La fuente del informe corresponde a la entregada. En ambos informes, 341 eliminados, 18 supervivientes,
  un tiempo agotado, cero sin cobertura y 82 descartados por compilación. Sin tiempos, 341/359.
  Incluso manteniéndolo en el denominador, 341/360 (94,72 %). Ningún eliminado por espera de Vitest.
  SHA-256 de la entrega `db29172620d5bab48914478020d4999e0bde06a558d4a96155003f7d28e7d7c4`.
  Repetición `aee397de0233fe76e86a462afc1f9f419dbc260a93be02e9f6e3df6f3171b9f5`.
  El porcentaje no cubre los fallos anteriores ni acredita detección sobre el banco ciego.
  Se conserva la rama para F2-REFERENCIASB.

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-REFERENCIAS, conservar las menciones y sus candidatas por rango

Se retiene el parche para corregir las designaciones, los sufijos y los intervalos.
No se integra esta entrega.
