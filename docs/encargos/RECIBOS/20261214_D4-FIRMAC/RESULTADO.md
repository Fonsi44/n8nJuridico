# D4-FIRMAC · Revisión y descarga del mismo escrito

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías. El cierre de Codex corresponde a este recibo según `cierre-de-sesion`. Encargar e integrar corresponden a coordinación.
- `superpowers:systematic-debugging` para contrastar la factoría, el esquema, la clave de React y el aborto en el desmontaje con el hallazgo de B.
- `superpowers:test-driven-development` para reproducir los seis fallos sobre B antes del cambio de producto y repetir el mismo focal.
- `superpowers:verification-before-completion` para cotejar resultados, mutación, esquemas, recorrido e índice.

## Bloqueado

- **Pendiente del coordinador** antes de integrar. Ejecutar los tres recorridos indicados abajo con la compilación vigente, puertos reservados y entorno sintético de `web/playwright.config.ts`. Aquí solo se enumeraron los casos.
- **Pendiente del propietario** D4-FIRMA-VALIDACION. El abogado firma y valida externamente un PDF sintético en su equipo. Registrar por separado resultado, plataforma y versión de AutoFirma, sin identidad ni material del certificado. Un prestador cualificado requiere piloto, D0-FIRMA y aprobación de gasto.

```sh
PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts
PRUEBA_CONEXIONES=1 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts
PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test
```

## Cambiado

- `web/componentes/redaccion/Exportar.tsx:312-316` proyecta únicamente el escrito en la clave local de Opciones con título, plantilla, apartados y tramos en su orden original.
- `web/pruebas/firma.test.tsx:171-352` comparte la preparación de citas sintéticas y añade 14 casos a las pruebas de B.
- `web/recorridos/exportacion.spec.ts` permanece idéntico al índice de B, incluida la prueba de teclado. Su objeto Git es `285d977d1c3ca4df0c4028e5cbf39308e742e596`.
- `tmp_codex/RESULTADO.md` recoge el diagnóstico, la verificación y los pendientes.

## Encontrado

### Procedencia

HEAD observado `cf9920388c4ba5f5c5138cdb39fb0361acffc03e`. Las referencias históricas de B eran `046eff4` y `10170af`. Continué porque al inicio no había diferencias sin preparar, el índice contenía las tres rutas previstas y su diff binario coincidía exactamente con el recibo de B. SHA-256 `8af238126e1257c274f8a36883fdde67f905c4f113c3d7ca01275144c3dc350f`. Conservé el índice sin cambios.

El punto 3 de ENCARGO y REVISION de B confirman el defecto de equivalencia. La reapertura en Chromium sin clic tardío, los dos focales 5/5, la suite 146/146 y los 195/212 mutantes eliminados son antecedentes de B. La transición de claves se reprodujo en componente. No se ha identificado en la interfaz real.

### Comprobación propia

`nuevoEscrito` crea plantilla antes de título y `escrito.parse` invierte esas claves. Un tramo citado también admite dos órdenes de inserción. La serialización directa de B cambiaba la clave de Local y React desmontaba la revisión y abortaba la petición. Con el producto de B intacto, los seis casos fallaron después de comprobar igualdad estricta y distinto orden de claves. Desapareció «PDF sin firmar» en los dos casos previos a la confirmación y `signal.aborted` fue verdadero durante las cuatro esperas.

La proyección fija las posiciones de los campos y reconstruye cada tramo con texto y cita. JSON omite la cita ausente o undefined. Mantiene espacios, caracteres, separaciones y secuencias. Las demás entradas de la clave siguen iguales. El POST conserva el escrito original y el formato. No se modificaron sesión, petición, vista, destinos, permisos, API ni almacenamiento.

Con el documento fijo, ambos reordenamientos conservaron Confirmar habilitado y cero peticiones antes de confirmar. En fetch y blob pendientes se verificaron la señal sin aborto, el estado «Preparando PDF…», el bloqueo del botón, una petición con el cuerpo íntegro y una URL con un único clic para descargar el blob original como `escrito-para-firmar.pdf`. Se comprobó también la equivalencia de cita ausente y undefined.

Los siete negativos aíslan título, espacio final del título, plantilla, texto, identificador de cita, orden de dos tramos citados y orden de apartados. Cada cambio válido exige revisar de nuevo incluso al restituir el valor inicial. Aborta la petición en curso y la respuesta tardía no crea URL ni produce clic. Se conservaron los negativos de B y sus pruebas de cierre, reapertura, carreras, foco, nombre y autorización por destino.

Datos sintéticos. En componente se interceptaron fetch, URL y clic, con temporizadores controlados y limpieza tras cada caso. No se acredita firma ni validación criptográfica. Sin certificados, cuentas, llavero, proveedores, servidores de desarrollo ni migración de la base compartida.

### Limpieza

El censo previo y el inmediatamente anterior a la suite contenían los mismos 51 nombres de esquema de prueba. Muestreé 25 nombres distintos en `web/.cache/almacenes` durante Vitest. Ninguno quedó en el censo siguiente ni en el almacén. Hubo actividad simultánea en la base compartida. En dos censos intermedios había 52 nombres, con un nombre adicional distinto en cada uno. Durante la mutación volvieron los 51 iniciales, idénticos según `cmp`. No borré esquemas ni atribuí los transitorios a una sesión concreta.

### Huellas de la entrega

- Diff de C frente al índice de B, SHA-256 `49ee5ad199c98096244c4ab24ffa25fa9541ca84a255a21ba32692ecbbf10839`.
- Diff acumulado frente a HEAD, SHA-256 `2a98154416075f2d44ec2dccebb4237252f1bee9225c482c750892d246c3bbad`.

## Órdenes ejecutadas

Desde el worktree con `TMPDIR="$PWD/tmp_codex"`. Salidas extensas en `tmp_codex/salidas/`. Las comprobaciones largas usaron `timeout -k 3s 292s env` y la cola habitual cuando corresponde. La telemetría de Next quedó desactivada para la compilación.

| Orden | rc y resultado |
|---|---|
| `pwd`, `ls`, `wc -l`, `head`, `tail`, `sed -n`, `grep`, `rg` y `find -L` de instrucciones, guías, recibo B, reglas, plan, fuentes y pruebas | 0 en las lecturas. El primer glob de Next con `01-app` no coincidió y `head web/vitest.config.ts` dio 1. Se localizaron y leyeron `app/getting-started/server-and-client-components.md`, `app/api-reference/directives/use-client.md` y `web/vitest.config.mts`. |
| `rg -ni 'AutoFirma\|firma electrónica' docs/` | 0, fuentes locales en `fuentes.txt`. |
| Desde el principal, `pjm brief`, `pjm search "D4-FIRMA"`, `pjm precheck web/componentes/redaccion/Exportar.tsx` y `pjm precheck web/pruebas/firma.test.tsx` | 0 cada una. Ambos precheck sin avisos. |
| `which pnpm pjm node`, `node -v`, `pnpm -v`, `which psql docker` | 0. Node 24.22.2 y pnpm 12.8.1. `which timeout gtimeout` dio 1 por gtimeout ausente, disponible /usr/bin/timeout. |
| `shasum -a 256 docs/encargos/RECIBOS/20261214_D4-FIRMAB/codex.diff` y `git diff --cached --binary \| shasum -a 256` | 0 cada una. Coincidencia inicial y final. |
| `git rev-parse HEAD`, `git diff --cached --name-status`, `git diff --name-status`, `git status --short`, `git diff --stat`, `git diff --stat HEAD` y `git diff --numstat HEAD` | 0 cada una. Dos rutas de C, tres acumuladas. |
| `node herramientas/pesado.mjs estado` | 0 en las consultas de la cola compartida. |
| `apply_patch` de pruebas, `pnpm -C web exec prettier --print-width 100 --write pruebas/firma.test.tsx` | 0, antes de comenzar Vitest en la cola del rojo. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/firma.test.tsx pruebas/exportacion.test.ts` | 1 en rojo, 6 fallos y 55 aciertos, sin omitidas, `rojo.txt`. Tras `apply_patch` del componente (0), mismo comando con rc 0, 61/61 en dos archivos, 1,60 s, `fc-verde.txt`. |
| `pnpm -C web typecheck` | 0 antes y después del parche de producto. |
| `pnpm -C web lint` | 0, sin avisos. |
| `pnpm -C web exec prettier --print-width 100 --check componentes/redaccion/Exportar.tsx pruebas/firma.test.tsx recorridos/exportacion.spec.ts` | 0 en las tres rutas. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0, 535/535 en 52 archivos, 33,51 s, sin omitidas, `fc-suite.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0, compilación de producción y 25/25 páginas estáticas, `fc-build.txt`. |
| `pnpm -C web exec playwright test --list` | 0, 146 pruebas en 30 archivos. Cuatro en exportacion y una en escrito-nube. Solo listado, `fc-lista.txt`. |
| `docker exec n8njuridico-db-1 psql -X -U chat -d web -Atc "select nspname from pg_namespace where nspname ~ '^web_prueba_[0-9a-f]{24}$' order by 1"` | 0 en los censos. Solo nombres de esquemas de prueba. |
| `find web/.cache/almacenes -type d -name 'web_prueba_*'`, muestreo con `timeout 95s sh -c`, `grep -oE`, `sort -u`, `comm` y `cmp` | 0. Comparación de nombres y muestreo descritos arriba. |
