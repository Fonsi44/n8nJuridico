# D4-FIRMA · PDF para AutoFirma

## Skills usadas

- `superpowers:test-driven-development` para comprobar primero que faltaba el botón y verificar después el flujo local.
- `superpowers:systematic-debugging` para aislar el alias de Copia en Vitest, la ausencia de métodos de diálogo en jsdom y las funciones que excedían la complejidad permitida.
- `superpowers:verification-before-completion` para cotejar los códigos de salida, la lectura del PDF y la mutación por archivo.
- Las tres skills del repositorio reservan el lanzamiento, la integración y el cierre de coordinación al coordinador. El cierre del ejecutor es este recibo.

## Bloqueado

- Coordinación debe ejecutar con la compilación vigente y los puertos reservados `pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts` y `pnpm -C web exec playwright test`. Solo se hizo el listado. Quedan sin comprobar en navegador la descarga contra el servidor, los bytes guardados, el teclado, la accesibilidad y los anchos.
- Sigue abierta la prueba del plan de empresa. Solo el abogado puede firmar y validar fuera de Cotejo. El propietario registrará por separado el resultado, la versión y la plataforma de AutoFirma, sin identidad ni material del certificado. D0-FIRMA y la aprobación del gasto solo procederían si lo exige un piloto.

## Cambiado

- `web/componentes/redaccion/Exportar.tsx` añade revisión local, control de vigencia, cancelación, validación de la respuesta y nombre local del PDF.
- `web/pruebas/firma.test.tsx` cubre el diálogo con composición real, decisiones de descarga, privacidad, esperas, invalidación, errores y reintentos.
- `web/recorridos/exportacion.spec.ts` comprueba los bytes de la misma respuesta, la cabecera y el nombre local, el PDF leído, el teclado y los tres anchos.
- `tmp_codex/RESULTADO.md` recoge resultados y comprobaciones pendientes.

## Encontrado

- La primera tanda de mutación se interrumpió por el límite de tiempo y dejó el temporal ignorado de Stryker `web/.stryker-tmp/sandbox-xQ45AZ`. No lo borré manualmente por el límite de archivos. La repetición completa terminó dentro del límite. El informe JSON distingue 48 errores de compilación de mutantes y cero tiempos agotados.

- `pjm brief` sin avisos activos, `pjm search AutoFirma` sin coincidencias y precheck sin avisos. El servidor ya valida origen, sesión, pertenencia y citas. Se conserva el POST existente y el nombre de cabecera.
- El editor y la exportación consultan la fecha de copia por separado. Se exige una fecha con formato completo en la referencia emitida y se advierte de que puede cambiar.
- La revisión se descarta al cambiar el contexto por valor. El desmontaje aborta la señal y el control de vigencia vuelve a comprobarse tras las esperas. Volver cancela incluso con una petición en curso.
- En jsdom se sustituye solo el componente de copia en nube por una marca porque Vitest no resuelve el alias `@/` de esa rama. Se prueba el selector de destinos real. Se restauran los métodos de diálogo, URL, fetch, clic y temporizadores.
- Comprobación adicional local en memoria con la respuesta sintética de chat, el mismo título y una fecha sintética añadida a la referencia. `crearPdf` y `leerPdf` dieron `%PDF- 1 [ true, true, true, true, true ] false` para cabecera, páginas, título, literal, BOE, fecha, conclusión y presencia de pregunta privada. No intervino el servidor ni se guardó un documento.

### Reproducción para el abogado

1. Con el asunto sintético del recorrido y el escrito sin guardar, abrir **Exportar** y comprobar **Exportar escrito**. Si aparece el selector, elegir **Descargar**.
2. Activar **Preparar para AutoFirma** con Intro. En **PDF sin firmar**, recorrer el texto y las referencias con Tab. Comprobar título, cita, identificador público del BOE y conclusión. **Volver** permite revisar el escrito de nuevo.
3. Activar **Confirmar y descargar PDF sin firmar** una sola vez. Comprobar el aviso de inicio y localizar `escrito-para-firmar.pdf` en la carpeta de descargas.
4. Antes de firmar, el abogado debe abrir el PDF en AutoFirma y comprobar el contenido, las referencias y la fecha efectiva de la copia. Le corresponde firmar con su certificado y validar el resultado antes de entregarlo. La descarga solo prepara el fichero.

## Órdenes ejecutadas

Todas las pruebas se lanzaron con `TMPDIR="$PWD/tmp_codex"` y salidas en `tmp_codex/salidas/`. Se acotaron las órdenes largas con `timeout -k 6s 280s`, incluida la espera en cola.

| Orden | rc y resultado |
| --- | --- |
| `git status --short`, `git diff --check` | 0, inicio limpio y comprobación de espacios sin incidencias |
| `cd /Users/fonsi/Documents/n8nJuridico` seguido de `pjm brief`, `pjm search AutoFirma`, `pjm precheck web/componentes/redaccion/Exportar.tsx` | 0 cada una |
| Lectura local con `rg`, `head`, `tail`, `sed`, `grep`, `find` y `cat` | 0 en las lecturas efectivas. Rutas iniciales `docs/decisiones*` y `01-app` ausentes, rc 1. Se localizaron `docs/DECISIONES.md` y `docs/app` de Next |
| `sed -i` sin sufijo | 1 en macOS, sin edición. Escrituras posteriores con `python3` y `cat`, rc 0 |
| `pnpm -C web exec prettier --print-width 100 --write componentes/redaccion/Exportar.tsx pruebas/firma.test.tsx recorridos/exportacion.spec.ts` | 0. Se usó el binario de web al no haber uno en la raíz ni en PATH |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/firma.test.tsx pruebas/exportacion.test.ts` | 1 en los tres primeros montajes por el alias de Copia dos veces y showModal. Después 1 por falta de «Preparar para AutoFirma», primero en una prueba y después en las 30. Finalmente 0, 34/34 en dos archivos |
| `pnpm -C web typecheck` | 0 en ambas ejecuciones |
| `pnpm -C web lint` | 1 por complejidad 16 y 11. Tras extraer lectura de respuesta y compartir el bloqueo, 0 dos veces |
| `pnpm -C web exec playwright test --list` | 0, 146 pruebas en 30 archivos, cuatro en exportacion.spec.ts |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0, compilación de producción |
| `node herramientas/pesado.mjs estado` | 0. Hubo varias ejecuciones pesadas concurrentes. El intento auxiliar de consultar el tiempo con `ps` fue denegado por el entorno, rc 1 |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 124 durante la primera tanda concurrente. Repetición separada, 0, 445/445 en 51 archivos en 23,32 s |
| `cd web && TSX_DISABLE_CACHE=1 node --import tsx -e '…'` | 0, prueba en memoria del generador y lector descrita arriba, sin escribir el PDF |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/redaccion/Exportar.tsx` | 124 en la primera tanda, 166/255 procesados sin resultado válido. Repetición completa rc 0 en 3 min 38 s, 90,34 % |
| `node` sobre `web/reports/mutation/mutation.json` | 0, 187 eliminados, 19 supervivientes, 1 sin cobertura, 48 descartados por compilación. 187/207 = 90,34 %, cero tiempos agotados |

Siguiente paso: coordinación debe comprobar los recorridos de exportación y nube y la suite Playwright completa antes de integrar.
