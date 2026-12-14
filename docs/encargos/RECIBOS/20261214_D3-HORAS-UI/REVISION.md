# D3-HORAS-UI · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base d3baea1, 100/100 focales, 481/481 de web, mutación 198/204 y Playwright 145/146 más una prueba adicional de Chrome)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y alcance

Solicitada D3-HORAS-UIB para conservar el foco al releer y ofrecer solo minutas que quepan completas
en la confirmación. Sin P1. Se limita al panel de horas y su montaje. No se conectó un programa
receptor. El formato de intercambio sigue pendiente de coordinación y la validación jurídica y fiscal
queda PENDIENTE DEL PROPIETARIO. Solo se usaron datos sintéticos.

- META indica salida 0 y RESULTADO presente. El índice de `codex/horas-ui` coincide con el diff
  SHA-256 `f47123bb8f33955d34d3187d23b77b41a6ba7ec68cb7ae9c9c70e90245cc5d0c`.
  Solo cambia el import y montaje tras Asunto en `web/app/expedientes/[id]/page.tsx` y se añaden
  `web/componentes/despacho/HorasAsunto.tsx` y `web/pruebas/despacho-horas-ui.test.tsx`.
  Se conservan la página privada, las claves de los tres paneles anteriores y los permisos.
- Sesiones sin contexto de coordinación. Antes de lanzar, `d32_horas_ui_lanzar` sobre el encargo
  `a7044c45b776baa9a05154308aa0d0567a6a5d4a69b81c65d8b2c40a3f872134`.
  Antes del dictamen, `d32_horas_resultado` revisó el parche frente al plan, el contrato de horas,
  la implementación, la interfaz y sus pruebas. Reprodujo los dos hallazgos con el componente real
  en jsdom. El Plan 6 remite al plan de empresa como diseño.

## Hallazgos

1. **P2.** En `HorasAsunto.tsx:275-283,307-309,362-383` la relectura desmonta el formulario.
   Al activar con el teclado «Guardar parte manual», el botón conserva el foco durante el POST.
   Tras el 200 y con GET diferido se desconecta y el foco pasa a BODY. Sigue allí al recibir
   un GET concordante. La prueba `despacho-horas-ui.test.tsx:334-346` lo comprueba antes del
   error de red. En Chrome, Intro y alta correcta también dejaron el foco en BODY. La mesa
   reprodujo en jsdom el mismo comportamiento al iniciar y detener el cronómetro.
   Conservar un destino útil del panel durante y después de la lectura. Si el usuario cambia
   de foco en cualquiera de las esperas, respetarlo. Retirar igualmente los datos anteriores.
2. **P3.** En `HorasAsunto.tsx:400-419` se ofrece la confirmación de una selección que la ruta
   rechaza por tamaño. `web/lib/http.ts:33-39` limita el JSON a 16.384 bytes y
   `web/app/api/expedientes/[id]/horas/route.ts:26-28` devuelve 400 si falla la lectura.
   El revisor pasó los cuerpos capturados al lector con `accionHoras`. Con 415 partes privadas
   la vista de 16.302 bytes se acepta y la exportación de 16.393 se rechaza. La interfaz atribuye
   el fallo a los datos del parte y deja disponible la confirmación. Los dos mensajes contienen
   los mismos UUID y alcance. Exportar incluye además la revisión hexadecimal y la confirmación.
   Repetí el tamaño de ambos JSON para 414 a 418 ids en los dos estados de compartición.
   Con 414, la exportación mayor ocupa 16.354 bytes. De 415 a 417 solo cabe la vista y con
   418 no cabe ninguna. Indicar que se reduzca la selección sin enviar parciales ni ampliar límites.

El resto de la revisión contrastó el GET privado con el acceso y la compartición, la cancelación
al cambiar de contexto, los cinco POST, la concordancia de las líneas y el manejo de errores.
Los enteros se formatean separando los dos últimos dígitos, incluso en el caso de
9.007.192.438.617.860 céntimos. La aprobación de la descarga es explícita.

## Repetición de coordinación

- Repetidas las órdenes de Tests en la rama. Vitest 100/100 y 481/481, tipos, lint, compilación
  y mutación con salida 0. Playwright listó 146 y ejecutó 145/146, con el único fallo
  `expedientes.spec.ts:48` de la base anterior al arreglo de la invitación en `c4bd997`.
  El mensaje indicaba ausencia de código válido en la respuesta. Repetir en la nueva base.
- En Chrome se creó un asunto sintético y se guardó con Intro un parte de 1.800 segundos
  a 121,01 €/h. Se revisó con Espacio, sin descarga. Tras confirmar se capturó un único
  `minuta.csv` con la cabecera y la fila esperadas, comillas escapadas y 6.051 céntimos.
  Al cerrar y reabrir no había revisión ni casilla marcada. Sin desbordamiento de la página
  a 1.440 y 390 píxeles y sin infracciones en la comprobación de accesibilidad del repositorio.
  La prueba registró el foco tras el alta como observación y dio salida 0 por las demás aserciones.
- Registros en `tmp_codex/salidas/` del worktree, `coord-web.ZwXzb6`, `coord-e2e.ti36PU`
  y `coord-e2e.M7BVS8`. En el censo simultáneo de pruebas de web se pasó de 41 a 47 esquemas.
  Los seis nuevos seguían en el censo tras los recorridos. Ninguno coincidió con los nombres
  observados en el árbol de horas. Había mutación concurrente de la integración. Sin atribución
  concluyente, no se borró ningún esquema de procedencia incierta.

## Mutación

`HorasAsunto.tsx` coincide con la fuente de los dos informes. En ambos, 198 eliminados de 204
puntuables (97,06 %), seis supervivientes, cero sin cobertura y cero tiempos agotados, incluidos
los de Vitest. Se excluyeron 88 errores de compilación y uno en ejecución por el discriminante
inválido del mutante 20. La página TSX se comprueba por montaje y compilación.

- 68 y 171 mantienen dependencias constantes. 162 cambia una selección inicial que se vacía
  antes de mostrar los datos. 305 cambia el separador entre UUID de longitud fija y booleano,
  sin perder la distinción entre claves del contrato.
- 134 y 283 afectan al desplazamiento horizontal de la tabla y al espacio junto al reloj.
  Son diferencias visuales sin distinguir en jsdom. La prueba de anchos no demuestra equivalencia.

Aprendido: [[trampas-encargos]]

## Commit

feat(despacho): D3-HORAS-UI, mostrar partes y revisar la minuta del asunto

Añadir al expediente las horas propias y la descarga de la minuta confirmada.
Retenido por la pérdida de foco al releer y por selecciones que exceden el cuerpo permitido.
Repetir tras la reparación las pruebas de la pantalla y la mutación.
