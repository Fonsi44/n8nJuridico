# F2-CATALOGOB · Unicidad, límites tipográficos y destino efectivo

integrar la rama: NO
verificado: SÍ (52/52 focales, producto con 1.893 aprobadas y una omitida, dos sondas adicionales en rojo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver el acumulado a F2-CATALOGOC. Dos P1 (#0078 y #0079) y dos P2 (#0080 y #0081). Sin P3 adicionales.
`d32_catb_encargo` comprobó el encargo y `d32_catb_resultado` revisó la entrega en lectura,
propuso contraejemplos y contrastó los registros de coordinación, incluido el suplemento del Penal.
Coincidimos en el NO. Las atribuciones erróneas se reprodujeron con fichas sintéticas.

- META da rc 0, 1.173 s, resultado presente y ejecutor cerrado. Base
  `e3c616c470cf84ca6148493a9591073a40834d25`. Encargo
  `89a99f8384912061378660cd47838a51e1308adcd90393ae172fa818fa8b70f0`.
- Cotejé RESULTADO, las seis altas y el diff binario de HEAD en el worktree con el recibo
  `a0df5b6c6928041e74f98a789673cee7b7229a6f6ef4e220eca435b90bc66198`.
  La sonda de A se repitió sobre B en un directorio nuevo. Rc 0, de 59 a cero discrepancias.
  Siguen funcionando las tres vías editoriales con controles, el veto por ámbito externo,
  las seis sangrías y el rechazo de los destinos defectuosos de A.
- No se ha generado ni aprobado un catálogo real. Consulté solo metadatos frescos de la
  copia local del BOE mediante SQL de lectura repetible con reversión. De 12.504 fichas, una
  sola coincidió con la designación del Penal, estatal. Cuatro coincidieron con Ley 1/2000 y
  una con el prefijo del 7 de enero. El contraste usa espacios uniformes y los delimitadores
  de la designación. No estima la frecuencia de los fallos en los bloques de texto.

## Fallos reproducidos

1. **P1. Prefijo oficial duplicado visible en el propio documento.** En
   `src/comprobador/catalogo.ts:101-112,144-159,183-194` la validación compara cada ficha
   por separado. Una segunda ficha de prueba tiene la misma designación y el mismo prefijo
   fechado que la LEC, pero lleva `formaOficialLarga:null`. La LEC lo conserva no nulo.
   Creación y carga aceptan la contradicción. La corta resulta ambigua y la larga resuelve
   a `BOE-A-2000-323` como única. Lo confirman las grafías literal, mayúsculas con espacio
   tras la barra y espacio duro, seis atribuciones. Otra fecha es control.
   Contar los prefijos identificables en todos los títulos de entrada, incluso los de forma
   nula, antes de validar una clave oficial fechada. Rechazar el documento contradictorio
   en ambas vías. Una coincidencia editorial válida entre dos ids sigue siendo ambigua.
2. **P1. La selección borra un segundo destino estatal del Penal.** En
   `src/comprobador/contar-citas.ts:61-68,85-89,107-111` el contador registra correctamente
   la aparición ambigua. El otro id se pierde por frecuencia cero y el Penal permanece por
   ser obligatorio. `resolverForma` vuelve a dar una sola candidata para la designación
   desnuda. Con PostgreSQL del verificador, el control dio
   `0 100 1 false unica con fecha unica`. Tras insertar una segunda ficha estatal con otra
   fecha dio `1 100 0 false unica con fecha unica` (ambiguas, tamaño, frecuencia del Penal,
   marca externa, resolución corta y larga). Quedaron cero esquemas de la sonda.
   Fallar antes de seleccionar si una designación obligatoria tiene dos destinos estatales,
   incluso sin apariciones. Conservar el recuento de ambiguas ordinarias y el veto externo.
   No etiquetar otro destino estatal como externo. Comprobar también los títulos literales
   iniciales de las tres obligatorias sin número por si tienen duplicados con otro id.
3. **P2. El guion deja pasar la cola de un rango.** En `catalogo.ts:25-43`,
   `Decreto`, `Real Decreto` y `anti` unidos a `ley 1/2000` por U+2010, U+2011 o U+00AD
   suman `LEY 1/2000` en los nueve casos. El guion ASCII da los tres resultados correctos.
   Usar una frontera compartida que impida contar la cola pegada, también si el guion
   tipográfico termina la línea. No inventar rangos ni convertir grafías en alias.
4. **P2. El modo de conexión todavía se hereda.** En `catalogo-cli.ts:40-43,51`, con
   un destino completo y las cuatro variables sintéticas de la sonda, el cliente construido
   en memoria recibe réplica, aplicación, TLS y negociación directa. Se contrastó con
   `pg/lib/connection-parameters.js:9-22,85,104,114-119` y `pg/lib/client.js:543-557`.
   Las cuatro banderas observadas son verdaderas. La de TLS solo acredita activación.
   Rechazar el entorno conflictivo antes del Pool sin desactivar TLS, consultar secretos,
   modificar el entorno global ni perder la prioridad de las opciones explícitas.
   En estas sondas de configuración el constructor se intercepta antes de conectar.

## Reproducción y puertas

En la raíz de `catalogo-boe`, con las sondas conservadas fuera de los seis archivos de producto.
El primer caso devolvió rc 1 con diez desviaciones agrupadas (seis, tres familias y un entorno).
El segundo dio rc 1 en una base efímera `verif_*` y un esquema propio `t61_*`.
La sonda del Penal presupone la entrega B. Al impedir la generación, verificar el rechazo
específico con pruebas de C y conservar el control positivo.

```sh
f=tmp_codex/salidas/coord-catb-1
d=$(mktemp -d "$PWD/$f/contraste.XXXXXXXX") || exit 1
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent \
  PGREPLICATION=true PGAPPNAME=sintetica PGSSLMODE=require PGSSLNEGOTIATION=direct \
  node --import tsx "$f/contraste2.mts" "$d"
env TSX_DISABLE_CACHE=1 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent \
  node --import tsx "$f/contraste-cp.mts"
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test \
  tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts \
  tests/comprobador/catalogo-cli.test.ts
env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
```

Las dos últimas órdenes terminaron con rc 0 en 4 y 13 s. Focal de coordinación 52/52,
producto 1.893 aprobadas y una omitida de 1.894. Los registros del ejecutor dan 52/52,
1.890 aprobadas y cuatro omitidas. No se computan las omitidas como aprobadas.
Cotejé los cinco JSON finales del ejecutor con los bytes de las tres fuentes y las identidades
de los mutantes. Los tramos 1–75 (segunda ejecución), 76–118 y 119–196 cubren el módulo
sin solapes. Se excluye el intento completo agotado a los 285 s. No repetí Stryker.

| Fuente | Eliminados | Vivos | Sin cobertura | Agotados | Error en ejecución | Error al compilar | Ordinario | Con agotados y errores en ejecución |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| catalogo.ts | 257 | 14 | 1 | 0 | 6 | 75 | 257/272 | 257/278 |
| contar-citas.ts | 67 | 4 | 0 | 3 | 0 | 36 | 67/71 | 67/74 |
| catalogo-cli.ts | 85 | 6 | 2 | 0 | 0 | 34 | 85/93 | 85/93 |

Los seis errores de ejecución son expresiones regulares inválidas tras mutar. Los tres
agotados del contador coinciden con A. Las seis posiciones agotadas en el primer tramo
inicial sobrevivieron en su repetición. Ningún agotado se cuenta como eliminación.

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-CATALOGOB, restringir las formas editoriales y el destino del recuento

Propuesta retenida hasta corregir las cuatro causas y volver a verificar el acumulado.
