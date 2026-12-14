# F2-DIMENSIONES · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base 76d9e67, índice reproducido, 68/68 focales y dos identificaciones erróneas reproducidas con datos sintéticos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Contraste independiente y alcance

- Antes de lanzar, la sesión nueva `d32_dimensiones_lanzar` contrastó el encargo de huella
  `3d5a1a91e512cc7667917649d6657f099a673b24fb6aad7934a570bb95ddf8fb` con el plan 5, diseño y código.
  Antes de decidir, `d32_dimensiones_resultado`, también sin contexto, recomendó no integrar.
  Concuerdo tras repetir las pruebas y los ejemplos. META indica resultado presente, bróker cerrado y salida 0.
- Solo `src/comprobador/dimensiones.ts` y `tests/comprobador/dimensiones.test.ts`, sin editar el
  resolutor ni el comparador. El índice y el recibo coinciden. SHA-256 de `codex.diff`
  `6193a6203a1784ffd38de4243db3392f878144da4edfc40acd3ecae212642208`.

## Hallazgos

1. **P1. Se atribuye al artículo 9 la redacción de otro artículo.** En `dimensiones.ts:151-153,210-218`
   partir la rúbrica en el primer punto hace perder el sufijo en «Artículo 9.º bis. Contenido»,
   «Artículo 9. BIS. Objeto» y «Artículo 9.° ter». Para 9 se obtiene `identificada` con bloque
   `a9-2` y `redaccion_encontrada`. Para 9 bis o 9 ter, `no_localizada`. En el control «Artículo
   9 bis. Objeto» los resultados son los correctos. Conservar el sufijo inequívoco y abstenerse
   ante la duda. Nunca inferir el número del id del bloque.
2. **P1. Una misma versión identifica textos contradictorios.** En `dimensiones.ts:122-140,171,187-198`
   se revisan bloques repetidos pero caben dos textos distintos para la misma terna dentro de uno.
   Invertirlos produce en ambos órdenes `disponible`, `identificada`, `redaccion_encontrada`, incluso
   con una redacción derogada. El desempate textual de `src/core/vigencia.ts:20-22` no permite
   reconstruir la redacción desde la terna devuelta. Exigir `error_de_lectura` antes de seleccionar.
   Mantener los duplicados idénticos y los empates con ternas distintas. No modificar el resolutor.
   El revisor no encontró este conflicto en la muestra local de 58 XML, 146 bloques y 397 versiones
   con fechas. La reproducción es sintética.
3. **P2. El esquema público admite tiempos incompatibles.** En `dimensiones.ts:104-118` una fecha
   anterior al inicio, un fin exclusivo igual al inicio o una reforma posterior igual al inicio
   pasan por separado la validación. Confirmado al alterar externamente una salida correcta.
   No observé que el cálculo ordinario generase esos tres resultados. Validar el intervalo y el orden.

## Reproducción en el worktree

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
for(const t of ['Artículo 9.º bis. Contenido','Artículo 9. BIS. Objeto','Artículo 9.° ter','Artículo 9 bis. Objeto']) {
 probar(t,[v]); probar(t,[v],t.includes('ter')?'9 ter':'9 bis')
}
for(const w of [[v,u],[u,v],[v,v]]) probar('Artículo 9',w)
const r=probar('Artículo 9',[v])
for (const [k,d] of [['fecha','2014-01-01'],['vigenteHasta',v.fechaVigencia],['reformaPosterior',v.fechaVigencia]]) {
 console.log(k,d,esquema.safeParse({...r,tiempo:{...r.tiempo,[k]:d}}).success)
}
NODE
```

Las tres últimas líneas dan `true`, cuando deberían dar `false`. Los duplicados idénticos y los
títulos convencionales sirven de controles positivos.

## Pruebas y mutación

- La entrega informa de 68/68 focales y 1723 superadas, cuatro omitidas. Repetí focal, verificación
  de producto y mutación con las órdenes de Tests en `tmp_codex/salidas/coord-nucleo.XA2krN`.
  Salidas 0, 0, 0. Pasaron 68/68 en tres archivos y 1726 de 1727 en 81 archivos, una omitida.
  Las temporales nuevas observadas durante las dos verificaciones ya no figuraban en el catálogo al terminar.
- Ambas mutaciones dieron 193/193 eliminados en la única fuente, sin supervivientes, tiempos
  agotados ni casos sin cobertura. 111 errores de compilación y 10 de ejecución excluidos.
  SHA-256 del informe entregado `5f5d023944fc695ba6a0246e5b1882b54b7c194ffa45643278011967e26759fc`
  y de la repetición `c4950e85911896a2060c12563d2e1138e6562355f1758d4cba3cba65ceec0042`.
  Falta cubrir los casos anteriores. Se conserva la rama para F2-DIMENSIONESB.

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-DIMENSIONES, separar identificación, fecha y alcance de la copia

Propuesta retenida hasta corregir las rúbricas y las versiones contradictorias.
No se integra este parche. Se conserva como punto de partida de la reparación.
