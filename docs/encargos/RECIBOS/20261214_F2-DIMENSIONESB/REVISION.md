# F2-DIMENSIONESB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base be4ae55, 110/110 focales, 1768 de producto y una omitida, 269/278 en mutación. Persiste una atribución falsa con sufijo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y alcance

Solicitada F2-DIMENSIONESC. F2-LITERALIDAD sigue a la espera. La segunda entrega corrige los
ejemplos de la primera revisión y deja abierta la misma clase de error con otras designaciones.

- META indica salida 0, RESULTADO presente y cierre del ejecutor. Solo se añaden
  `src/comprobador/dimensiones.ts` y `tests/comprobador/dimensiones.test.ts`.
  El índice de `codex/dimensiones` y el diff recibido coinciden, SHA-256
  `2e628f867c40351ccc325b53a4c45d237adf3aaac39f630c2191edc3b59830b2`.
- Sesiones sin contexto de coordinación. Antes de lanzar, `d32_dimensiones_b_lanzar`
  sobre el encargo `73099fc834231014cf14b29cf31eeab35cccdbdf80c177e783d06b209dea237a`.
  Antes del dictamen, `d32_dimensionesb_resultado` revisó la entrega contra el Plan 5, el diseño
  del chat, la normalización, el contrato de salida, la resolución temporal y la primera revisión.
  La identificación debe corresponder al bloque que aporta el pasaje.

## Hallazgos

1. **P1.** En `dimensiones.ts:159-181,192,249-257` el resultado nulo de `sufijoInicial`
   significa a la vez que no hay sufijo y que no se admite el encontrado. Tras el punto,
   `finDeDesignacion` considera entonces el resto como rúbrica. Ante «Artículo 9. undecies.
   Objeto», el resultado para el 9 es `disponible identificada a9-2 redaccion_encontrada`
   tanto con el id exacto como sin él. Igual para «9. duodecies», «9. quáter» y «9.ª bis».
   «9.º bis. undecies. Objeto» se asigna a 9 bis. Se debe descartar el bloque dudoso sin
   adjudicarle el entero ni un prefijo. Si no queda otra opción, la identificación ha de ser
   `no_localizada`, sin versión, ids ni tiempo. El revisor y coordinación reprodujeron el fallo.
2. **P2 de validación externa.** En `dimensiones.ts:100-103,117-121`, la salida pública
   `derogado_en_esa_fecha` admite una consulta anterior a la fecha de derogación. El cálculo
   ordinario del ejemplo devuelve correctamente el 01/01/2015. Alterado solo el fin al
   01/01/2039 para la consulta del 02/01/2015, el esquema lo acepta. La entrega B se centró
   en `redaccion_encontrada`. Cubrir ahora ambos motivos de derogación, incluido el día exacto.

Cambiar el reconocimiento para distinguir designación válida, continuación dudosa y rúbrica.
Mantener sin cambios el conjunto de claves aceptadas por el normalizador. Conservar «9. Rúbrica»,
«9. Ámbito de 2026», «9. De la propiedad» y «9. Bisagra». Probar combinaciones de ordinales,
sufijos no admitidos y sufijos encadenados, con y sin los identificadores, con el bloque real y
un señuelo en ambos órdenes. Las reproducciones son sintéticas. La lectura agregada de la copia
del 14/12 halló formas como `undecies` y `quáter` separadas del número por espacio, sin el punto
del caso reproducido. No se afirma que un usuario haya recibido un pasaje equivocado.

## Reproducción en el árbol entregado

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const { comprobarDimensiones: comprobar, resultadoDimension: esquema } = require('./src/comprobador/dimensiones.ts');
const ref = {inicio:0,fin:7,articulo:'9',apartado:null,normaId:'N',blockId:null,fecha:'2015-01-02',cita:null};
const norma = {source:'boe',id:'N',titulo:'Ley',rango:'Ley',ambito:'Estatal',fechaVigencia:null,vigenciaAgotada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:'r1',url:'',urlEli:null};
const v = {idNorma:'R',fechaVigencia:'2015-01-01',fechaPublicacion:'2014-12-31',text:'Artículo 9. Derechos.'};
const u = {...v,text:'Artículo 9. (Derogado)'};
function probar(titulo,versions,articulo='9',blockId=null) {
 const bloque = {source:'boe',normaId:'N',blockId:'a9-2',titulo,versions};
 const r = comprobar({...ref,articulo,blockId},{estado:'copia',sincronizadaEn:null,candidatos:[{norma,bloque,marcaCopia:'r1'}]});
 console.log(titulo,articulo,versions.length,r.alcance.estado,r.identificacion.estado,r.identificacion.blockId,r.tiempo.estado);
 return r;
}
for(const t of ['Artículo 9. undecies. Objeto','Artículo 9. duodecies. Objeto','Artículo 9. quáter. Objeto','Artículo 9.º bis. undecies. Objeto','Artículo 9.ª bis. Objeto','Artículo 9.2','Artículo 9. Rúbrica','Artículo 9. De la propiedad','Artículo 9. Bisagra','Artículo 9. bis. Objeto']) {
  for(const id of [null,'a9-2']) probar(t,[v],t.includes('º bis')?'9 bis':'9',id)
}
const der=probar("Artículo 9",[u]);
for(const h of ['2015-01-01','2015-01-02','2015-01-03','2039-01-01']) console.log(der.tiempo.estado,'fin alterado desde fuera', h,esquema.safeParse({...der,tiempo:{...der.tiempo,vigenteHasta:h}}).success);
NODE
```

## Verificación y mutación

- El rojo del ejecutor registró 28 fallos y 82 éxitos. Repetí la sonda de la primera revisión.
  Los sufijos admitidos ya no se atribuyen al entero en esos ejemplos, los dos órdenes del
  texto contradictorio devuelven `error_de_lectura`, la repetición idéntica sigue admitida
  y el esquema rechaza las tres alteraciones de fecha en una redacción identificada.
- La revisión independiente comprobó en memoria 576 identificaciones, 6.336 negativas,
  288 elecciones, 144 contradicciones y 216 combinaciones temporales. En el fixture LAU a9
  comprobó los intervalos de las reformas de 2013 y 2019. Estas cifras son controles generados,
  sin estimación de cobertura del corpus.
- Repetidas las tres órdenes del encargo en `tmp_codex/salidas/coord-nucleo.EzdI3W`.
  Focales 110/110. Verificación de producto 81 archivos, 1.768 pasadas y 1 omitida de 1.769,
  con salida 0. La entrega informó 1.765 y 4 omitidas. En mi repetición se observó una base
  temporal nueva por verificación y otra por mutación, ausentes al terminar cada una.
  Los dos intentos interrumpidos de mutación del ejecutor no se cuentan.
- Fuente idéntica en ambos informes de Stryker. 269 eliminados de 278 computables (96,76 %),
  9 supervivientes, cero sin cobertura y cero esperas agotadas, incluidas las de Vitest.
  Se excluyeron 141 errores de compilación y 10 de ejecución. SHA-256 de la entrega
  `989987e930473be6467f4ed63c27b3ca64fd132a06a54314e46dbe574dacd880` y de la repetición
  `84834cf159c6b66af82d4defce177cbc5385e97a5e90f7182e888db195c1ecd9`.
- Los supervivientes señalan pruebas que faltan en las líneas 160–179. Los 224, 257, 265 y 278
  alteran el anclaje de palabra, rúbrica, designación y ordinal. Los 235, 262, 267, 280 y 286
  alteran el recorte o los espacios. No se declaran equivalentes.

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-DIMENSIONESB, cotejar versiones y comprobar el intervalo de redacción

Contrastar textos de la misma versión y validar los límites de la consulta.
Retenido por la atribución de sufijos dudosos y el contrato externo de derogación.
La siguiente entrega debe distinguir la continuación del número de la rúbrica.
