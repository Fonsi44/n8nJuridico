# D4-FIRMAB · Reapertura y cambio de destino

## Skills usadas

- `superpowers:systematic-debugging` para contrastar la entrega, el orden nativo de cierre y el ciclo de vida de los radios, el nombre y la revisión.
- `superpowers:test-driven-development` para reproducir los tres defectos en la entrega intacta antes de corregir el componente y repetir los casos en verde.
- `superpowers:verification-before-completion` para cotejar códigos de salida, alcance, índice y cobertura de mutación.
- Las fichas locales de encargo, integración y cierre reservan esas funciones a coordinación. El ejecutor entrega este recibo.

## Bloqueado

- Coordinación debe ejecutar los recorridos indicados abajo. El encargo limita Playwright al listado. No arranqué servidores ni navegadores.
- D4-FIRMA-VALIDACION sigue abierta. Solo el abogado puede firmar y validar externamente en su equipo con su certificado. Registrar aparte resultado, versión y plataforma de AutoFirma, sin identidad ni material del certificado. Un prestador cualificado requiere piloto, D0-FIRMA y aprobación del gasto.

## Cambiado

- `web/componentes/redaccion/Exportar.tsx` crea una sesión por apertura, cancela la anterior, ignora el cierre diferido tras reabrir y limita el reinicio por contexto a la preparación local.
- `web/pruebas/firma.test.tsx` añade esperas controladas de fetch y blob, cierres diferidos, carreras con la confirmación siguiente, nombre por destino, revisión independiente y foco del selector.
- `web/recorridos/exportacion.spec.ts` comprueba con conexiones sintéticas el recorrido por flechas desde Descargar hasta Word y de vuelta, con foco, selección y caducidad de la confirmación.
- `tmp_codex/RESULTADO.md` reúne evidencia, límites y comprobaciones pendientes.

## Encontrado

### Procedencia

HEAD del worktree `10170af`. Las tres rutas de partida coinciden con `d3baea1` antes de aplicar la entrega. Al inicio el diff sin preparar estaba vacío. El SHA-256 del índice y de `docs/encargos/RECIBOS/20261214_D4-FIRMA/codex.diff` coincidía en `d2609509cd42e8e96c8309e16bd842f446fad186a22f799619520b2d6807ebc1`. Conservé el índice y dejé la reparación encima, sin preparar ni hacer commit.

### Reproducción propia antes de la corrección

`tmp_codex/salidas/fb-rojo.txt`, 9 fallos y 37 aciertos. Se mantuvo la emisión inmediata de close en los casos anteriores. En los nuevos, close quita open y aplaza el evento con temporizador falso.

- Tras confirmar y alcanzar fetch o la lectura de blob, cerrar y reabrir antes del evento dejaba la señal anterior sin abortar. Fallaron las dos esperas y sus variantes con segunda solicitud en la aserción inicial de aborto. Desde la nube tampoco quedaba marcado Descargar. La observación de clic tardío en Chrome corresponde a coordinación.
- Con versión y dos editores, al seleccionar Word después de editar el nombre en Google Docs se obtuvo «Escrito» en vez de «Informe de consulta».
- El primer radio enfocado y seleccionado quedó desconectado. Se comprueba el nodo original, su selección y el foco en los tres cambios.

### Corrección y alcance del verde

- `Exportar.tsx:352-398` aborta la sesión anterior antes de abrir y cambia la clave de Opciones solo en la apertura. Un close con el diálogo ya reabierto se descarta. El bloqueo de copia en curso sigue fuera de la sesión.
- `Exportar.tsx:54-115` combina la señal de sesión con la de cada petición y comprueba la identidad de la petición, la señal y el diálogo abierto tras las esperas, al publicar errores y en finally. Se probaron respuestas y rechazos tardíos, incluso dentro de blob, y el cierre sin reapertura. Solo la segunda confirmación vigente guarda su propio blob.
- `Exportar.tsx:202-350` separa la preparación local, cuya clave compara los valores del contexto. Destinos permanece montado y Copia conserva el nombre entre nubes. La revisión de nube sigue dependiendo de la clave interna por destino, nombre, versión y acceso. No se fuerza el foco de los radios.
- Por el alias `@/` de Copia no resuelto en Vitest en D4-FIRMA y la configuración sin alias, se usa un doble local con estado de nombre, `nombreEnDestino` real y revisión por servicio. Detecta el desmontaje y comprueba que la decisión local del doble se pierde al cambiar de servicio. No prueba el router, el motor, la autorización real ni los proveedores. Destinos es real. El recorrido intacto `escrito-nube.spec.ts` debe comprobar Copia real.
- Se preservan las comprobaciones del PDF, la revisión del texto y BOE y el aviso sobre la fecha. Editor y descarga consultan la atribución por separado. Sin cambios en el servidor, acceso, citas ni cabeceras. Ninguna descarga acredita firma o validez jurídica.

El primer informe de Stryker dejaba pasar dos cambios que eliminaban la limpieza del diálogo al cerrar y la comprobación de vigencia de un rechazo. Reforcé la prueba de cierre sin reapertura para exigir que se retire del DOM la revisión y añadí un rechazo tras Volver con otra petición en curso en la misma apertura. Se conservó el código de producto tras el primer verde.

### Evidencia histórica de coordinación, anterior a esta reparación

El recibo D4-FIRMA y los registros `tmp_codex/salidas/coord-e2e.LkyYUh/` documentan por separado las siguientes ejecuciones.

- Focal sin conexiones, 5/5, rc 0.
- Focal con conexiones simuladas, 4/5, rc 1. En `escrito-nube.spec.ts:64` se esperaba «Informe de consulta.docx» y se recibió «Escrito.docx».
- Primera suite completa, 144/146, rc 1. Fallaron `expedientes.spec.ts:48` y `visor.spec.ts:101`. No se atribuye causa ni se modifican esos archivos.

### Reservado a coordinación

Antes de integrar, con compilación vigente, puertos reservados, grabaciones locales y WEB_MOTOR=0 de `web/playwright.config.ts`, sin cuentas ni prestadores reales, quedan pendientes las tres órdenes.

```sh
PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts
PRUEBA_CONEXIONES=1 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts
PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test
```

### Ejemplo sintético para el propietario

1. Reproducir el caso de `exportacion.spec.ts` con las grabaciones locales y el expediente «Piso de la plaza». Redactar «Duración inicial del arrendamiento», insertar la primera cita en Análisis y añadir la conclusión sin guardar.
2. Abrir Exportar, elegir Descargar si se ofrece el selector y pulsar Preparar para AutoFirma. En PDF sin firmar comprobar texto, conclusión y referencia BOE-A-2026-20823. Volver permite corregir y preparar de nuevo.
3. Pulsar una sola vez Confirmar y descargar PDF sin firmar y localizar `escrito-para-firmar.pdf`. El recorrido lo guarda en `web/test-results/vistas/escrito-para-firmar.pdf` y compara los bytes con la misma respuesta cuya cabecera conserva `escrito.pdf`.
4. El abogado debe revisar el PDF emitido, sus referencias y la fecha efectiva de copia antes de firmarlo en AutoFirma y validar el resultado externamente.

## Órdenes ejecutadas

Directorio temporal `TMPDIR="$PWD/tmp_codex"`. Salidas de verificación en `tmp_codex/salidas/fb-*.txt`, con códigos en `fb-codigos.txt`. Las órdenes largas se limitaron con `timeout -k 5s 285s`.

| Orden o grupo de lecturas | rc y resultado |
|---|---|
| `git rev-parse --short HEAD`, `git log -2 --oneline`, `git rev-parse d3baea1`, `git diff --stat d3baea1 HEAD --` para las tres rutas, `git diff --name-status`, `git diff --cached --name-status`, `git status --short` | 0 cada una. Tres rutas de entrega |
| `shasum -a 256 docs/encargos/RECIBOS/20261214_D4-FIRMA/codex.diff` y `git diff --cached --binary \| shasum -a 256` | 0 ambas. Huella indicada arriba |
| Desde el principal, `pjm brief`, `pjm search "D4-FIRMA"` y `pjm precheck web/componentes/redaccion/Exportar.tsx` | 0 cada una. Antecedentes de la revisión y precheck sin avisos |
| `head`, `tail`, `grep`, `rg`, `sed`, `cat`, `wc` y `git show d3baea1:web/componentes/redaccion/Exportar.tsx` para reglas, skills, D7, D27, D34, D35, plan, empresa, páginas citadas, recibo, Next, código y registros | 0 en las lecturas válidas. La búsqueda de decisiones incluyó una ruta de raíz inexistente, rc 2, y se leyeron en docs/DECISIONES.md. El sondeo de vitest.config.ts y de un log de lint aún no generado dio 1, se leyeron vitest.config.mts y el log terminado. Búsqueda exacta de D4-FIRMA en el registro general sin coincidencia |
| `node --version`, `pnpm --version`, sondeo Node de AbortSignal.any en jsdom y `node herramientas/pesado.mjs estado` | 0 cada una. Node v24.22.2, pnpm 12.8.1 y función disponible |
| `python3 -` para editar las rutas permitidas en cada tanda y `pnpm -C web exec prettier --print-width 100 --write componentes/redaccion/Exportar.tsx pruebas/firma.test.tsx recorridos/exportacion.spec.ts` | 0 cada una |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/firma.test.tsx pruebas/exportacion.test.ts` | 1 en rojo, 9 fallos y 37 aciertos. 0 tras la corrección y 0 al reforzar el momento del aborto y el desbloqueo, 46/46 en ambos verdes. 0 final con 47/47 tras reforzar el cierre efectivo y el rechazo tras Volver |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0, compilación de producción correcta |
| `pnpm -C web typecheck` | 0 en ambas ejecuciones, sin diagnósticos |
| `pnpm -C web lint` | 0 en ambas ejecuciones, sin avisos |
| `pnpm -C web exec playwright test --list` | 0, 146 pruebas en 30 archivos. Cuatro en exportacion.spec.ts y una en escrito-nube.spec.ts, solo listado |
| `pnpm -C web exec prettier --print-width 100 --check componentes/redaccion/Exportar.tsx pruebas/firma.test.tsx recorridos/exportacion.spec.ts` | 0 en ambas ejecuciones |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/redaccion/Exportar.tsx` | 0 en ambas ejecuciones. Primera 193/212 (91,04 %). Final 195/212 (91,98 %), 16 supervivientes, uno sin cobertura, 55 descartados por compilación y cero tiempos agotados. Duraciones 1 min 51 s y 3 min 37 s |
| `node -` para cotejar `web/reports/mutation/mutation.json` con el código y agrupar por estado | 0 en ambos cotejos. Fuente idéntica. Los mutantes 129 y 282 de las líneas 104 y 387 pasan de supervivientes a eliminados. Resúmenes en fb-informe.txt y fb-informe-final.txt |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 en ambas ejecuciones. Primera 520/520. Final 521/521 en 52 archivos, 45,60 s de Vitest |
| `git diff --check`, `git diff --check HEAD`, `git diff --stat HEAD`, `git ls-files --stage --` para las tres rutas, `git status --short` y cotejo final de la huella del índice | 0 cada una. Solo las tres rutas permitidas en Git. Índice intacto |
| `cat` y `python3 -` para redactar y comprobar este recibo | 0 |

Siguiente paso: coordinación debe ejecutar los dos focales de navegador y la suite completa antes de integrar, manteniendo abierta D4-FIRMA-VALIDACION para el propietario.
