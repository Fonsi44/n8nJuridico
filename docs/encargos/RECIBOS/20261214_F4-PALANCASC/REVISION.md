# F4-PALANCASC · Comparación del orden de artículos

integrar la rama: NO
verificado: SÍ (281/281 focales, 1.918 de producto y una omitida, dos P1 reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver las siete rutas a F4-PALANCASD en el mismo árbol. Una permutación sobre una
copia fija debe conservar la cantidad de evidencias que cada candidata aporta al
recorrido común. La ficha y las rúbricas que recibe el modelo deben ser las mismas.
Bloquean #0090 y #0091. La entrega permanece apagada y fuera de main. Sin gasto,
medición, sello, afirmación de cobertura ni adopción.

`d32_palc_encargo` revisó antes de lanzar. `d32_palc_resultado` revisó el
resultado, detectó #0090 y comprobó el efecto con el conector local y un objeto
que simula en memoria las respuestas de PostgreSQL. Coordinación repitió el caso, probó los cambios de contenido
y contrastó las pruebas y los datos de mutación.

- Base `f64c0a5112a3fd7ad88b071a49cbabf0327ec238`. Encargo
  `7e502c0c0ac90eaf3c63b3fa05b183f1079d332a2afdbc908d97baced20475a7`.
- META rc 0, 1.476 s, sin vencimiento, ejecutor cerrado. Resultado presente y
  cotejado byte a byte con `palanca-articulo`. Las 1.222 líneas de `codex.diff`
  coinciden con `git diff HEAD --binary`. SHA-256
  `601c807b00f13b752acd05d78948f916c21612aedddd96508ee5ab208a22c4a6`.
- `git diff HEAD --check` da 2 por una línea vacía al final de
  `tests/eval/par-articulo.test.ts:420`. Retirarla en D. El recibo C queda intacto.

## P1 #0090 · El comparador admite un cambio de elegibilidad

En `eval/par-articulo.ts:16-24,125-137,160-170`, el contador queda fuera de lo
común y solo se comprueba por separado contra un máximo. `src/pipeline/run.ts:208-211`
y `eval/articulo.ts:15-18` omiten la anulación y la fecha de derogación que
`src/core/vigencia.ts:27-38` aplica antes de elegir una versión.

Con las dos versiones de la sonda de ENCARGO, tope dos, consulta sin preferencias y
`crearBrazoArticulo` con `limitarModeloEval`, fijar en la ficha solo
`anulada: true` o `fechaDerogacion: refDate` para la variante. Se acepta el par
con dos evidencias en el control y ninguna en la variante. En el cribado se acepta
incluso el corte intencional de uno frente a la abstención normal del otro. Con dos
trazas de la misma ficha también se admite rebajar solo `seleccionadas` de 2 a 1.

Repetir con dos candidatas. La primera solo contiene el primer bloque y la segunda
contiene los dos. Solo se anula la primera ficha de la variante. En ambas etapas
se obtienen estas selecciones, sin ninguna preferencia y con el mismo total.

```text
control   [BOE-A-2000-1#primero, otra#primero]
articulo  [otra#primero, otra#a1-2]
dos candidatas ACEPTA
```

Por tanto, comparar solo el total sería insuficiente. Registrar elegibilidad por
bloque a partir de la misma resolución de vigencia y el texto no vacío, y exigir
que los eventos seleccionados sean exactamente el prefijo admisible de cada orden
hasta el tope global. Comprobar conteos por norma, total y corte de búsqueda. Un
cambio de respuesta posterior al orden sigue siendo posible en la etapa completa.

## P1 #0091 · Otro texto de entrada sin cambiar el orden

En la misma bolsa, cambiar por separado `norma.titulo`, `norma.url` o
`block.titulo` de una de las copias. `src/pipeline/prompts.ts:33-40` incorpora
los tres en el mensaje, también para el verificador. Los tres pares se admiten con
selección idéntica en ambas etapas. En la completa, sin verificador en esta sonda,
cambió el mensaje observado por el redactor de prueba. En el primer contraste el
id aleatorio cambiaba incluso entre controles iguales. Se repitió normalizando
exclusivamente las dos apariciones de ese atributo. El control de igualdad pasó
y se confirmaron los tres cambios. No se modificó el generador del producto.

Fijar y comparar huellas por campos con orden estable de la ficha y las rúbricas
que intervienen en vigencia y en los mensajes. Conservar la atribución por norma,
bloque y versión y la ausencia de texto en las trazas. Una huella corta del índice
no acredita la identidad del texto completo o la congelación de la copia.

## Reproducción sintética

Desde `palanca-articulo`, con el diff de C aplicado, las siguientes órdenes leen
la pregunta de muestra, sin modelo real, HTTP ni PostgreSQL. Los dos archivos de
coordinación se conservan en el principal para el rojo y el verde del siguiente encargo.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo
/bin/zsh "$d/par-fijo.sh"
/bin/zsh "$d/dos-candidatas.sh"
```

- `par-fijo.sh` SHA-256 `ce14f1e8226b031e6458a189aab2786ce7deaa1da9ea679a7c39ca5e956c6603`,
  rc 1 con `{ rojos: 12, otros: 0 }`. Los pares iguales se aceptan y cambiar la
  huella de entrada se rechaza en las dos etapas.
- `dos-candidatas.sh` SHA-256 `d2dda10b3cc392e73e3b7daaf50cc3c87032d8e496041567cb7bbc2e38ac4448`,
  rc 1 con dos aceptaciones erróneas. Son casos sintéticos. No se afirma que la
  copia real tenga fichas contradictorias.

## P2 #0092 · El observador cambia el conector

D32 y coordinación comprobamos que `eval/par-articulo.ts:53-64,99` clona el conector por extensión
del objeto. Con `withCache` se pierde la identidad en el WeakMap de
`src/cache/cached-connector.ts:8-15,72-80`. Un control pasó de dos evidencias a
ninguna. Con una clase se pierden métodos del prototipo. El conector local actual
es un objeto literal sin esa caché. Preservar el objeto original al observar las
búsquedas fallidas y mantener las pruebas de fallo parcial y de concurrencia.
La sonda adicional `/bin/zsh "$d/identidad.sh"` devolvió 1. Huella SHA-256
`71a2ed51d6c23aa555cf77b54db76db7db6b9ff60f851c15080003c989b60959`.
Con caché se llamó a `getMetadata, putNorma, getFullText` en los dos brazos en
lugar de `getCopiaNorma`. Con una clase se produjo `TypeError` en ambos. El
control adicional con el objeto literal devolvió las dos evidencias en las tres
rutas. Sin otros P2 ni P3 confirmados.

## Puertas repetidas

- Sonda original, rc 0. En ambas etapas, control `primero` sin invocar el orden,
  variante `a1-2` con una llamada y la misma candidata. Es una preferencia forzada.
- Repetí desde la raíz la primera orden de ENCARGO, ocho archivos con la base
  temporal de producto y GIT_DIR aislado. Rc 0, 281/281 en 23 s, incluidas las dos
  de BD de artículo y las seis del proveedor.
- `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, rc 0 en 18 s, 86 archivos,
  1.918 de 1.919 pruebas y una omitida. El autor informó cuatro omitidas dentro
  de su entorno. Censos temporales propios antes y después iguales.
- En los tres JSON del intento 2 comprobé fuente exacta y posición, mutador y
  sustitución sin duplicados. `eval/articulo.ts` 93/95, `eval/par-articulo.ts`
  196/202 y `src/pipeline/run.ts` 235/248, o 235/250 penalizando dos agotados.
  Errores de compilación 42, 114 y 182 respectivamente. Ningún agotado se cuenta
  como eliminación. No repetí Stryker.

Aprendido: nada nuevo

## Commit

feat(eval): F4-PALANCASC, comparar el orden de artículos con la misma recuperación

Propuesta retenida hasta fijar la identidad de la entrada y el conjunto elegible del par.
