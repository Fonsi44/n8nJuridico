# F4-ALCANCE · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (base 046eff4, Vitest 24/24 y 495/495, Playwright 12/12 y 146/146, dos pruebas adicionales. Mutación sin tiempos 16/18 y 43/44)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Contraste

- Plan 5, fase 4, diseño del chat y contrato de resultados. META con salida 0, RESULTADO
  presente y cierre del ejecutor. Solo cambian `FechaCopia.tsx`, `Resultado.tsx`, la prueba
  `chat-alcance.test.tsx` y `recorridos/chat.spec.ts`. El índice de `codex/alcance-chat`
  coincide con el diff SHA-256
  `384000d6edaa88e6aed7e0b241cb2aa2bb1747a09d171715aa4110aab9c234d8`.
- Sesiones sin contexto de coordinación. Antes de lanzar, `d32_alcance_lanzar` sobre el
  encargo `fd8ede894216ac6c7ade002c3d3980b13312f29fad867d2caabfc6351a3d3869`.
  Antes del dictamen, `d32_alcance_resultado` revisó la entrega contra plan, diseño y código.
  Reprodujo seis turnos en jsdom con identificadores de sección distintos, ocho consultas
  de copia y ninguna al chat. Las marcas tardías de la primera A en A → B → A no desplazaron
  a la nueva. El 503 con fecha aparente dejó la fecha como no disponible.
- `web/componentes/chat/Resultado.tsx:62-114,124-146` indica el alcance de la copia local,
  conserva el aviso informativo y diferencia normas de los folios citados y candidatas.
  `web/lib/chat/folios.ts:4-10` selecciona las referencias comprobadas. La abstención sin
  candidatos aclara que la fecha del conjunto no acredita la de todas sus normas. Se muestra
  la fecha al presentar el turno. No se fija la de una búsqueda pasada ni se amplía la cobertura.
- `web/componentes/chat/FechaCopia.tsx:6-32` comprueba HTTP y fecha, separa montajes por ruta
  y aborta la anterior. La interfaz mantiene los mensajes de espera y falta de fecha.
  En `web/recorridos/chat.spec.ts:90-127` se conservan la cita, el foco, la fecha, la captura
  y la comprobación de accesibilidad. Solo se registran métodos HTTP para la ruta exacta del chat.

## Verificaciones propias

- Repetí con la cola oficial las pruebas de `chat-alcance.test.tsx`, `flujo.test.ts`
  y `copia.test.ts` (24/24), la suite web (495/495, 52 archivos), tipos, lint, compilación
  y mutación. Salidas 0. No quedó ningún esquema nuevo en los censos al cierre de ambas
  tandas. Comprobé también `git diff --cached --check` y que no quedó el enlace del entorno.
- `pnpm -C web exec playwright test --list` descubrió 146 en 30 archivos.
  `pnpm -C web exec playwright test recorridos/chat.spec.ts recorridos/lectura.spec.ts`
  dio 12/12. `pnpm -C web exec playwright test` dio 146/146 en 3,3 min. Un solo POST móvil
  tras enviar y también tras abrir y cerrar el folio. Recorridos con grabaciones locales.
- En una prueba adicional de la compilación, a 360 y 1280 píxeles, se mostraron el enlace de
  la candidata y su sello. Al desplazarlo al área visible y comprobar accesibilidad observé
  cero solicitudes a `/normas/` antes de pulsar, navegación efectiva al pulsar y un solo envío
  al chat. Sin desbordamiento horizontal. 2/2. Registros locales en el worktree bajo
  `tmp_codex/salidas/coord-e2e.VGYg2g` y `coord-e2e.GNnC9K`.

## Mutación por fuente

La entrega y mi repetición en turno exclusivo con las dos fuentes juntas dieron lo mismo.
Las fuentes de los tres informes coinciden con el parche.

| Archivo | Eliminados | Supervivientes | Tiempos | Descartados al compilar | Sin tiempos |
| --- | ---: | ---: | ---: | ---: | ---: |
| `FechaCopia.tsx` | 16 | 2 | 0 | 7 | 88,89 % |
| `Resultado.tsx` | 43 | 1 | 0 | 16 | 97,73 % |

Mi primera repetición en turno compartido tuvo dos tiempos agotados. En FechaCopia, línea 25,
15/17 al excluirlo y 15/18 al penalizarlo (83,33 %). En Resultado, línea 11, 42/43 y 42/44.
Por eso repetí sin competencia en la cola, sin cambios de código ni de configuración de Stryker.
Ambos mutantes fueron eliminados y ninguna fuente quedó por debajo del 85 %.

1. Entrega, SHA-256 `b264cdb8bf942c4418ae1352b55e36308e2535a83b9eddc4c6af2ec1410f9f76`.
2. Turno compartido, `9913b648c55dc917fd8e6f1bf976fd1071335b043d1efb4e6e00c115dc045142`.
3. Turno exclusivo, `fe449e39c278d627ae242ba67be969aa3269965523871b9d1ad2f7a015736c93`.

## Hallazgos

- En FechaCopia sobrevivieron el cambio a lista de dependencias vacía (línea 30) y la
  retirada de la guarda de éxito tras JSON (línea 23). Con la clave por ruta, cambiarla
  desmonta el componente anterior. La lista vacía se comporta igual en ese montaje. El estado
  escrito en una instancia desmontada no cambia el sello visible, aunque perder la guarda
  sí cambia la llamada interna. Los dos controles se mantienen en el código.
- P3 de pruebas. El mutante de `prefetch` en Resultado, línea 79, sobrevive en jsdom.
  La prueba de enlace no inspecciona la configuración de precarga. Producción conserva
  `prefetch={false}` y comprobé el comportamiento actual con las dos anchuras indicadas.
  Esta observación del navegador no demuestra equivalencia del mutante.
- Sin hallazgos bloqueantes para la integración. Los recorridos no consultan modelos en vivo.

Aprendido: nada nuevo

## Commit

feat(chat): F4-ALCANCE, mostrar la cobertura y la fecha por norma en cada turno

Separar normas citadas y candidatas. Descartar sellos de otra consulta o recibidos con error.
Comprobar el envío único en móvil. Playwright 146/146 y 85 % superado en ambas fuentes.
