# F2-CATALOGOC · El origen del recuento y los conflictos de una forma oficial

integrar la rama: NO
verificado: SÍ (69/69 focales, 1.916 aprobadas y una omitida en producto, dos P1 reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver el acumulado a F2-CATALOGOD. El contador no admite la copia local (#0085) y todavía
puede atribuir una forma fechada a una única norma cuando hay dos (#0086). Sin P2 o P3
adicionales. No se generó el catálogo editorial. Se mantienen pendientes el script común y la
propuesta provisional de coordinación, la auditoría de Claude y la revisión del propietario antes de medir.

- `d32_catc_encargo` revisó el encargo. `d32_catc_resultado` revisó en lectura el acumulado,
  las pruebas y los informes. Reprodujo #0086 en memoria y recomendó NO. Coordinación
  reprodujo además #0085 en la copia pública y #0086 con PostgreSQL desechable.
- META da rc 0, 2.037 s, resultado presente, sin vencimiento, ejecutor cerrado. Base
  `b0003bc3ddcb1aff1db54d45c4b7dcf22b0b7aa4`. Encargo
  `31457fe7a293e55f79e2fcfcf5a5a271814366ff7b658b579a1f1ee55cda0cdb`. Las seis altas, RESULTADO y el diff
  binario del worktree coinciden con el recibo. Huella del diff
  `435e1f8bc2b53c121126d73796dbee8a1f35c8118e3d9f395d23c2751d00a571`.

## P1 #0085 · La lectura de fichas exige a toda la copia el formato de los destinos

`src/comprobador/contar-citas.ts:13-16,47-62` exige `BOE-A-AAAA-N` antes de mirar el ámbito.
Desde el worktree, con el destino de ejemplo local ya comprobado, ejecuté `ejecutarCatalogo`
con `['--fecha','2026-12-14']`. El proceso de contraste terminó con rc 1, `ZodError`,
`invalid_format` en la ruta `doc_id`. La conexión local y el argumento de fecha eran válidos.
La transacción del contador es de solo lectura y termina con reversión. No leí el fichero
privado de entorno ni se autorizó al ejecutor a usar la base de trabajo.

Censo de coordinación del 14/12 antes de la sincronización de mediodía. Repetir únicamente con
autorización de lectura de la copia pública. En una transacción de lectura repetible usé la
siguiente selección y contrasté también la fuente y el id de los metadatos.

```sql
SELECT d.metadata->>'ambito', count(DISTINCT d.doc_id), count(b.copy_position)
FROM source_docs d LEFT JOIN source_blocks b USING (source, doc_id)
WHERE d.source = 'boe' AND d.copy_updated_at = d.source_updated_at
  AND d.doc_id !~ '^BOE-A-[0-9]{4}-[0-9]+$'
GROUP BY 1;
```

- De 12.504 fichas frescas, 245 autonómicas con 19.269 bloques tienen otro identificador.
  Las 12.504 coinciden en id y fuente con sus metadatos. Entre las 245 hay 16 de rango Ley
  y seis con el mismo prefijo numérico inicial que una estatal al separar por coma. Por ejemplo,
  `BOA-d-2006-90022` y `BOE-A-2006-6473` empiezan por Ley 5/2006, con distinto día.
  La selección por prefijo de id perdería documentos de origen y advertencias de homonimia.
- En una inspección independiente de los bloques frescos con posición comprobé los cuatro
  campos de versión, sus dos fechas de calendario e identidad y la selección por fecha.
  578.791 bloques, 698.145 versiones, 3.108 bloques sin redacción al corte y cero errores
  estructurales. Es un diagnóstico separado del recuento fallido.
- D debe separar el identificador de entrada de la identidad de salida. El proveedor
  (`src/sources/boe/schemas.ts:8-14`, `parse.ts:14-23`) da la identidad documental.
  Conserva `source`, igualdad de ids, marcas, ámbito y validación estricta de las salidas
  estatales. Acepta identificadores autonómicos presentes en la copia para las fichas y los
  bloques, cuenta sus apariciones y prueba huella, orden, homonimia y ausencia de selección.
  Usa ejemplos sintéticos en bases `verif_*`, incluido un origen regional sin contraparte
  estatal y uno con fecha distinta. Una estatal con id impropio debe seguir fallando.

## P1 #0086 · El permiso para proponer una forma también se usa para detectar sus conflictos

En `src/comprobador/catalogo.ts:55-60,113-125` y `contar-citas.ts:59-68,80-85` una ficha
solo disputa una forma larga cuando cumple el patrón que permite emitirla. Si el título de
otra ficha termina exactamente en «Ley 1/2000, de 7 de enero», falta el separador tras el
mes. La clave de su título completo coincide con la de la forma atribuida a la LEC.

- Con dos ids de prueba en el documento, una ficha con la forma larga y la otra con null,
  crear y cargar aceptaron la segunda sin punto y atribuyeron la larga solo a la LEC. Con
  punto final o coma y continuación se rechazó. D32 reprodujo también la publicación por
  la CLI. El control de día siguiente conservó la atribución correcta.
- En PostgreSQL temporal, la ficha autonómica sin punto dejó la corta como
  `no_reconocida` y la larga como `unica`. Al añadir el punto se vetaron ambas.
  El fallo es sintético. Entre 12.504 fichas locales no encontré ese título completo
  sin separador ni una segunda coincidencia de ese tipo con un prefijo fechado estatal.
- Los espacios de borde también dejan fuera del contraste títulos que deben vetar.
  La sonda adicional abarca la terminación de año explícito, espacios antes de separador
  y alrededor del título, y distingue «enerox» y un año de cinco cifras. Los recuentos
  de esa sonda son casos de contraste, no incidencias observadas en los datos reales.

**Cambio de diseño para D.** Separar la autorización de una forma del índice de posibles
conflictos. La gramática afirmativa de `identificar` y sus negativos se conservan. Por
cada clave acreditada contrastar ids distintos del mismo rango, incluido el título
completo y la cabecera de número o de fecha que pueda vetarla. Usar un procedimiento
común para la validación del documento y el censo anterior al recorte. Evitar el producto
cartesiano de las fichas. Ninguna clave de veto habilita una designación, una fecha ni
una sigla nueva. Mantener el rechazo de obligatorias estatales en conflicto, el veto de
homónimos externos y la ambigüedad editorial. Probar ambos órdenes de entrada y días
distintos. La forma con espacio antes del punto de `contar-citas.db.test.ts:130-132`
debe seguir siendo inadmisible como positiva y disputar el número del Penal como veto.
Sustituir su función de control negativo del veto por un número diferente, manteniendo
las dos comprobaciones. No se amplía la detección en escritos.

## Reproducción sintética y pruebas

Las sondas quedan en `tmp_codex/salidas/coord-catc-1` dentro del worktree. El directorio
de salida del primer contraste debe ser nuevo.

```sh
f=tmp_codex/salidas/coord-catc-1
d=$(mktemp -d "$PWD/tmp_codex/salidas/contraste.XXXXXXXX") || exit 1
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx "$f/contraste-fin.mts" "$d"
env TSX_DISABLE_CACHE=1 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent node --import tsx "$f/contraste-fin-db.mts"
```

Por separado dieron rc 1 y rc 1. La primera mostró 16 atribuciones a contrastar entre creación y carga
y cero fallos de control. La segunda dio 11 diferencias entre 13 títulos de prueba y cero esquemas
restantes. SHA-256 respectivos `0d267e1a7809cb5737c69a96554375d5c002a80750e698676e128b42be0f754b`
y `e856dd4290157290a8e727a68634be8e435734a4e5fa3a5a33abf2806ff87606`.
Probar los positivos y la causa del rechazo por separado. Un fallo indiscriminado no sirve.

Repetí la sonda de A con cero discrepancias y la de B con cero desviaciones. La colisión del
Penal de B en PostgreSQL fue rechazada por `Designación obligatoria ambigua` con control
positivo y cero esquemas restantes. Mantener esos cierres en D. Repetí la focal con
`node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts`
y `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, ambas a cero. Mis inventarios
anterior y posterior de bases temporales, roles y candado del barrido coincidieron vacíos.
El ejecutor registró 1.913 aprobadas y cuatro omitidas de plataforma. En mi repetición
pasaron 1.916 de 1.917. Ninguna omitida en las 69 focales.

Cotejé los cinco JSON finales del ejecutor con las fuentes. Los tramos 1–88, 89–140 y
141–217 son disjuntos, con 376 mutantes distintos. Se excluye el intento completo vencido
a los 285 s. No repetí Stryker.

| Fuente | Eliminados | Vivos | Sin cobertura | Agotados | Error en ejecución | Error al compilar | Ordinario | Con agotados y errores en ejecución |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| catalogo.ts | 265 | 14 | 1 | 0 | 8 | 88 | 265/280 | 265/288 |
| contar-citas.ts | 93 | 4 | 0 | 3 | 0 | 40 | 93/97 | 93/100 |
| catalogo-cli.ts | 98 | 6 | 2 | 0 | 0 | 35 | 98/106 | 98/106 |

Los ocho errores de ejecución son expresiones regulares inválidas al importar. Los tres
agotados del contador se repitieron. Ninguno se acredita como eliminación.

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-CATALOGOC, contrastar las designaciones obligatorias y la lectura de fichas

Propuesta retenida hasta resolver los conflictos y poder contar todas las fichas frescas.
