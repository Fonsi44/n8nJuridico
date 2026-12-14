# F2-REFERENCIASB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base 1081819, 169/169 focales, 1830 de producto y una omitida, 346/371 mutantes. Persisten atribuciones falsas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y evidencia

Solicitada F2-REFERENCIASC. Se corrigieron los ejemplos del primer recibo. Una segunda
devolución por el mismo problema exige decidir la extensión de una designación o mención
completa antes de buscar candidatos. El plan 5, fase 2, distingue el número de una ley del
de un artículo y exige conservar el intervalo y el sufijo, como pide el §6 del plan de empresa.

- META indica salida 0, RESULTADO presente y cierre del ejecutor. Solo se añaden
  `src/comprobador/referencias.ts` y `tests/comprobador/referencias.test.ts`. El índice
  de `codex/referencias` y el diff recibido coinciden, SHA-256
  `2cae5e44bbc6b28d6e31495a0690ae72a7cfae3d1f655f4e4c0321368357e93f`.
- Sesiones sin contexto de coordinación. Antes de lanzar, `d32_referencias_b_lanzar`
  sobre el encargo `7414a1d94100de239c99a318ed37c6f9907df87b7499bf2cce04e3b6af89f8a2`.
  Antes del dictamen, `d32_referenciasb_resultado` contrastó la entrega con plan, diseño,
  código y pruebas, verificó 96 controles y reprodujo las variantes. Coincido tras repetir
  la sonda siguiente. Los catálogos y los textos de prueba son sintéticos.

## Fallos reproducidos

1. **P1.** En `referencias.ts:47-54,165-178,211-215` «art. 9 de la Ley 9 / 2020»
   identifica L/a9 por el alias corto Ley. Pasa lo mismo con Ley Orgánica. Al quitar los
   espacios junto a la barra queda sin localizar, como corresponde al catálogo.
   «LO 5/2000» sola identifica M/x en [3,4) y «RDL 43/2026» en [4,6). El plan prohíbe
   convertir la numeración de una norma en artículo. Esas dos grafías figuran en
   `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:67,138`.
2. **P1.** En `referencias.ts:54-90,181-188,225-228`, con «9 º bis», «9 .º bis»,
   «9. undecies» o «9 undecies» tras «art. » y antes de « LAU» se obtiene solo el 9
   en [5,6). Permite elegir L/a9 y devuelve identificada. «arts. 9–12 bis y 10 LAU»
   con U+2013 solo ofrece el 9 en [6,7) y pierde el 10. Con guion ASCII entrega
   [6,14) sin localizar y [17,19) identificado como L/a10. Fallan los puntos 5 y 6.
3. **Riesgo de la gramática.** «art. 9 LECrim» ausente sin nexo permite elegir L/a9.
   Con mayúsculas o «de la» lo impide. B exige conservar las opciones ante «XXnombre»
   sin nexo. La caja de las letras por sí sola no distingue todas las siglas de palabras
   ordinarias. C debe acotar esa ambigüedad y probar los controles, sin adivinar la ley.
   Los dos primeros fallos bastan para devolver el encargo.

## Orden de reproducción en el worktree

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const { detectarReferencias: detectar, elegirReferencia: elegir } = require('./src/comprobador/referencias.ts');
const l = ['9','10'].map(x => ({
  articulo:x, blockId:'a'+x, normaId:'L', alias:['LAU','Ley','Ley 29/1994'],
}));
function probar(texto,catalogo=l) {
  const entrada = {texto,catalogo};
  const filas = detectar(entrada);
  const cortes = filas.map(r=>[r.inicio,r.fin,r.estado,r.blockId]);
  let eleccion = 'sin intento';
  const p = filas[0];
  if (p?.estado === 'requiere_eleccion') {
    try {
      eleccion=elegir(entrada,{inicio:p.inicio,fin:p.fin,normaId:'L',blockId:'a9'}).estado;
    } catch { eleccion='rechazada'; }
  }
  console.log(texto,JSON.stringify(cortes),eleccion);
}
for (const texto of ['art. 9 de la Ley 9 / 2020','art. 9 de la Ley 9/2020',
  'art. 9 de la Ley Orgánica 9 / 2020','art. 9 º bis LAU','art. 9 .º bis LAU',
  'art. 9. undecies LAU','art. 9 undecies LAU','arts. 9–12 bis y 10 LAU',
  'arts. 9-12 bis y 10 LAU','art. 9 LECrim','art. 9 LECRIM','art. 9 de la LECrim',
  'art. 9 XXnombre','art. 9. BIS LAU','art. 9 termina aquí.']) probar(texto);
for (const [sigla,articulo,anio] of [['LO','5','2000'],['RDL','43','2026']]) {
  const nombre = sigla+' '+articulo+'/'+anio;
  probar(nombre,[{normaId:'M',blockId:'x',articulo,alias:[sigla,nombre]}]);
}
NODE
```

## Verificación de coordinación

- La entrega registra rojo y verde, 169/169 focales y 1827 superadas de 1831, con cuatro
  omitidas. Repetí `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts`
  y `pnpm verificar --sin-mutantes`, ambas a cero. Obtuve 169/169 y 1830/1831,
  con una omitida. No deduzco de los totales qué prueba se omitió.
- Repetí `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts`,
  salida 0 en 5 min 23 s. El informe de la entrega y el de coordinación contienen la fuente
  exacta y los mismos estados. Cada uno tiene 346 eliminados, 25 supervivientes, ninguno
  sin cobertura, 6 tiempos agotados y 109 descartados por compilación. Sin tiempos resulta
  346/371 = 93,26 %. Penalizándolos, 346/377 = 91,78 %. Quedan sin demostrar equivalentes,
  entre otros, los de las líneas 47, 54, 70 y 177. La cifra no acredita estos límites.
- Se observó una base temporal nueva durante cada verificación de producto y ninguna
  de las observadas persistió al terminar su fase. Registros locales de coordinación
  en `tmp_codex/salidas/coord-nucleo.ZjfylO` del worktree. Informes SHA-256
  `1063b5392132959e23aa5346b2c1c4a31310075c8bfcfb7dd06733f0cfff85e0` y
  `6a126eb2f51456379d91c05db228f52ab107f69bd911042fd2c6569e444ab7a0`.

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-REFERENCIASB, leer extremos completos y designaciones de normas

Propuesta devuelta por atribuciones falsas. Requiere F2-REFERENCIASC.
