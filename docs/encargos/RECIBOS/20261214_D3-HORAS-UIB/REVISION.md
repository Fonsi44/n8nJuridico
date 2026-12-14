# D3-HORAS-UIB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (113/113 focales, web 557/557, tipos, lint, build, 215/222 sin agotados, Playwright 146/146 y 3/3 adicionales)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance y dictamen

El parche acumulado sobre af2defc coincide con el índice de codex/horas-ui y con el informe del ejecutor.
SHA-256 de codex.diff 9084e18505a55bb3974937a8c49afc970d67e5381b233d1f470c3ae857f189f2.
META registra salida 0, resultado presente y cierre del intermediario. Se conservan las tres rutas de A.
La página de la ficha solo monta el panel. B cambia el componente y su prueba. Sin migración, API nueva
ni cambios del contrato de datos. Dictamen independiente favorable de d32_horasb_resultado antes del SÍ,
tras contrastar el parche con el plan 6, la especificación, el código y las pruebas. La revisión de lanzamiento
correspondió a d32_horasb_lanzar.

Los dos defectos de A quedan cubiertos. En HorasAsunto.tsx:275-333 se toma el foco actual justo antes de
retirar los datos. Solo se lleva a la cabecera si seguía dentro del panel. Se descartan respuestas canceladas,
se comprueba el alcance y al cambiar de asunto o acceso se desmonta el panel. El máximo común descarta una
revisión que no se podría exportar. Los UUID repetidos tampoco se aceptan al cambiar las mayúsculas.

## Repetición del coordinador en el árbol de B

- Con la configuración de prueba aislada, GIT_DIR=/nonexistent y la cola del proyecto, repetí las cinco
  rutas de ENCARGO.md:66, después la suite, typecheck, lint, build y la mutación del componente. Salidas 0.
  113/113 y 557/557 en 52 archivos. En tmp_codex/salidas/coord-web.sFzUSq se registran los códigos y el
  cotejo del catálogo. Los 51 esquemas de partida siguen siendo los mismos al terminar.
- Calculé cuerpos JSON compactos con UUID reales sintéticos y los pasé por cuerpo() con ambos alcances.
  En privado la vista y la descarga de 414 usan 16 263 y 16 354 bytes. Con 415 usan 16 302 y 16 393.
  El límite HTTP es 16 384. En compartido se resta un byte. De 415 a 417 solo cabría la vista y con
  418 tampoco la vista. Se prueban la vuelta al máximo y el cambio de selección antes de confirmar.
- Tras compilar B, pnpm -C web exec playwright test --list enumeró 146 casos en 30 archivos.
  pnpm -C web exec playwright test pasó 146/146 en un trabajador, 2,3 minutos. Enlace temporal retirado
  sin leer su contenido. Registros en tmp_codex/salidas/coord-e2e.YKRLkL.
- Añadí tres comprobaciones desechables en tmp_codex/salidas/coord-e2e.A0utIz/minuta.spec.ts sobre
  la misma compilación y el servidor local de pruebas. Pasaron 3/3. Al bloquear POST y luego GET por
  separado, el botón de alta manual mantuvo el foco en el envío y la cabecera lo recibió al retirar el
  formulario. Intro repetido produjo una sola alta. Se repitió la comprobación al iniciar y detener un
  cronómetro. Un parte de 1 800 segundos a 12 101 céntimos por hora dio 6 051 céntimos. Cero descargas
  hasta confirmar y una después. Comparé el CSV completo, incluidas las comillas duplicadas y CRLF.
  Sin desbordamiento ni infracciones detectadas por el chequeo automatizado a 390 y 1 440 píxeles.
  Con la lista de partes simulada y alcance del servidor, 414 → 415 → 414 produjo solo dos solicitudes
  de vista de 16 263 bytes, ambas de 414 elementos. La prueba de frontera no creó 415 partes reales.

## Mutación por archivo y límites

- HorasAsunto.tsx es la fuente puntuable. La configuración web no incluye app/**/*.tsx. Su montaje se
  prueba en la ficha. Comparé la fuente del informe entregado y la de mi repetición con el archivo.
  El ejecutor obtuvo dos informes completos de 215 eliminados, 3 supervivientes y 6 agotados, 215/218
  (98,62 %). Los cortes externos con código 124 de RESULTADO no puntúan.
- Mi repetición dio 215 eliminados, 7 supervivientes, 0 sin cobertura, 2 agotados, 93 errores de compilación
  y uno de ejecución. Sin tiempos, 215/222 (96,85 %). Si los dos agotados se penalizan, 215/224 (95,98 %).
  SHA-256 del informe 88ecdfcccc96ea2caaea615f046914f30ab29919c2ae97c82f4dd731cebf2c00.
  Los ids 163, 183, 210 y 212 pasan de agotados a supervivientes. Afectan a la selección inicial, la
  dependencia del desmontaje y la defensa interna para las acciones con ids. No se dan por equivalentes.
  Hay prueba de la frontera desde los controles visibles. Los otros tres afectan a una dependencia
  estable del reloj, un espacio y el separador de la clave. Los ids 15 y 135 siguen sin resolver por tiempo.
- Pendiente del coordinador acordar el formato con el programa receptor. PENDIENTE DEL PROPIETARIO
  la validación fiscal y jurídica. Se verificó una minuta de trabajo local con datos sintéticos.
  Quedan fuera facturación, envío externo y validación de importación en otro programa.

Aprendido: [[trampas-encargos]]

## Commit

feat(despacho): D3-HORAS-UIB, registrar horas y confirmar la minuta desde la ficha

Conservar el foco al guardar, iniciar y detener, y respetar los cambios de acceso.
Limitar la selección a 414 partes para que la revisión y la descarga quepan en el contrato HTTP.
La descarga local exige revisar la selección y confirmarla.
