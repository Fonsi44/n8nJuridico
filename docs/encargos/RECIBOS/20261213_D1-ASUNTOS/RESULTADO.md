# D1-ASUNTOS · Ficha completa del asunto

## Skills usadas

- superpowers:test-driven-development para escribir las pruebas y observar el rojo antes de crear la ficha.
- superpowers:verification-before-completion para contrastar las órdenes, sus códigos y la cobertura real de rutas.
- Consulté las cabeceras de las skills del repo. Preparación, integración y cierre de Claude corresponden al coordinador. Codex entrega este recibo.

## Bloqueado

Sin bloqueos pendientes para D1-ASUNTOS. El patrón literal [id] de Stryker omitió la ruta. La repetición con * incluyó exactamente los cinco archivos y superó el umbral en cada uno. La comprobación de interfaz fue en jsdom. No se ejecutó el servidor ni se aplicó la migración fuera de los esquemas de prueba.

## Cambiado

- `web/migraciones/022_c_ficha_asunto.sql` crea una fila versionada por expediente con borrado en cascada.
- `web/lib/expedientes/contrato.ts` valida la ficha y su escritura estricta, incluidos los papeles, los enlaces y los días civiles.
- `web/lib/expedientes/lectura.ts` comparte la consulta de actividad con la ficha.
- `web/lib/expedientes/ficha.ts` lee y sustituye la ficha bajo el bloqueo de permisos, valida clientes y combina las dos fuentes de cronología.
- `web/app/api/expedientes/[id]/ficha/route.ts` expone GET y PUT con sesión, control de origen, respuestas privadas y conflicto de versión.
- `web/componentes/expedientes/FichaAsunto.tsx` permite abrir, editar y guardar la ficha y consultar la cronología.
- `web/app/expedientes/[id]/page.tsx` monta el editor independiente antes de Asunto.
- `web/pruebas/expedientes-ficha.test.ts` comprueba esquema, permisos, cifrado, cronología, contratos, lectura previa y ruta.
- `web/pruebas/expedientes-ficha.test.tsx` prueba el formulario con jsdom y peticiones simuladas.

## Encontrado

- La 021 es la última migración previa. Elegí una sola tabla propia y un sobre AES-256-GCM por ficha completa. Se cifran también los papeles, enlaces, datos procesales, fechas y fundamentos. La clave se deriva de la del expediente con dominio propio. El contexto autenticado incluye expediente y versión. La actividad solo registra la operación. Las consultas futuras por campos requerirán descifrar la ficha con permiso.
- PUT comprueba la versión y el alcance que recibió el editor. La primera versión es nula. El enlace exige papel cliente, identificador y nombre del mismo asunto. Retirar al cliente deja la parte histórica sin enlace al leerla. El nombre se conserva como dato del asunto.
- Admito ficha parcial con órgano y procedimiento vacíos, cuantía nula o entero seguro no negativo en céntimos y hasta 100 partes y 100 cuestiones. Límites de 120 caracteres en órgano, procedimiento y nombre, 200 en título y 400 en fundamento. PUT admite hasta 256 KiB.
- La ficha se carga al abrirla y se vuelve a consultar al reabrir. La cronología presenta lo guardado de más reciente a más antiguo. Para ordenar, cada cuestión empieza al inicio de su día civil en Europe/Madrid. Se preserva la fecha jurídica sin inventar una hora en la ficha. La actividad conserva su instante real. Cerrar descarta cambios locales. La conexión al motor queda para G-WEB-MIGRACION.
- Consulta local de projectmem desde el principal. No encontré una decisión más específica que la tarjeta. Pruebas sobre esquemas aleatorios con los auxiliares del proyecto. Sin arranque, migración de la base compartida, llamadas a proveedores ni operaciones de integración Git.

## Órdenes ejecutadas

Directorio del worktree, TMPDIR="$PWD/tmp_codex". Las salidas largas están en `tmp_codex/salidas/`. Las comprobaciones largas llevan `timeout -k 6 285`.

- Lecturas locales con pwd, git status, head, tail, cat, grep, rg, sed, ls, find, wc, du, cmp, node -v, pnpm -v y pnpm store path, rc 0 salvo búsquedas sin coincidencias (1) y dependencias locales ausentes al inicio (1). ps no permitido (127). `node herramientas/pesado.mjs estado` rc 0.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm search "expedientes"` rc 0.
- `pnpm -C web install --offline --frozen-lockfile` rc 1, faltaba un paquete en caché. `cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml` y copia local de node_modules del principal con cp -R, rc 0. En el primer typecheck pnpm repuso automáticamente dependencias desde el registro de paquetes.
- Escritura acotada con mkdir, cat y python3, rc 0. Formato con pnpm -C web exec prettier --write y segunda pasada --print-width 100, rc 0.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/expedientes-ficha` rc 1 en rojo. Faltaban lib/expedientes/ficha y componentes/expedientes/FichaAsunto. `pnpm -C web typecheck` rc 2 en rojo, faltaban ficha, escrituraFicha y route.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/expedientes-ficha.test.ts -t 'ficha cifrada|sin acceso|límites|contrato común|GET y PUT'` rc 1. Pasaron 5 pruebas de servidor y Vitest incluyó también el .tsx, aún en rojo.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/expedientes-ficha pruebas/agenda.test.ts pruebas/citas.test.ts pruebas/clientes.test.ts pruebas/listas.test.ts` rc 0, 25/25. Repetición con GIT_DIR=/nonexistent y pruebas ampliadas rc 0, 27/27.
- `pnpm -C web typecheck` rc 0 en dos tandas. `pnpm -C web lint` rc 1 por variable sin usar en la prueba jsdom, después rc 0.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/expedientes/ficha.ts,lib/expedientes/contrato.ts,lib/expedientes/lectura.ts,app/api/expedientes/[id]/ficha/route.ts,componentes/expedientes/FichaAsunto.tsx'` rc 124 al llegar al límite de tiempo, 278/315 probados y solo cuatro archivos. Stryker avisó de que el patrón con [id] no coincidía con archivos.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/expedientes-ficha` rc 1, segundo rojo con tres fallos. La actividad a las 23:30 UTC se ordenaba antes del inicio del día siguiente en Madrid, se mostraba el instante ISO sin formato y faltaba el aviso de alcance. Tras corregirlo y formatear con prettier (rc 0), la orden focal con las cuatro regresiones dio rc 0, 30/30 en seis archivos.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm search "mutantes estáticos"` rc 0, sin coincidencias.
- Ensayo con el patrón corregido de la orden final y `--testFiles 'pruebas/expedientes-ficha.test.ts,pruebas/expedientes-ficha.test.tsx'` rc 1, 79,65 % global y 38,10 % en contrato.ts con las dos suites nuevas. El resultado final se obtuvo con todas las pruebas relacionadas, sin ese filtro.

### Comprobación final

| Orden | rc | Salida resumida |
| --- | --- | --- |
| `pnpm -C web typecheck` | 0 | tsc --noEmit, sin diagnósticos |
| `pnpm -C web lint` | 0 | eslint . --max-warnings 0, sin diagnósticos |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | Test Files 38 passed (38), Tests 218 passed (218) |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | Test Files 38 passed (38), Tests 218 passed (218) |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/expedientes/ficha.ts,lib/expedientes/contrato.ts,lib/expedientes/lectura.ts,app/api/expedientes/*/ficha/route.ts,componentes/expedientes/FichaAsunto.tsx'` | 0 | 5 archivos, 352 mutantes, 84 pruebas relacionadas, 92,54 % global en 1 min 48 s |
| `git diff --check`, `git diff --exit-code HEAD -- web/componentes/expedientes/Asunto.tsx`, `git status --porcelain --untracked-files=all` | 0 | Sin errores de espacios, Asunto.tsx intacto, nueve rutas web permitidas |
| Lectura con Node de web/reports/mutation/mutation.json y comparación de source con los archivos del worktree | 0 | Cinco coincidencias exactas, incluida app/api/expedientes/[id]/ficha/route.ts |

| Archivo | Stryker | Muertos | Tiempo agotado | Supervivientes | Sin cobertura | Errores |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| ficha.ts | 93,33 % | 42 | 0 | 3 | 0 | 26 |
| contrato.ts | 100,00 % | 37 | 4 | 0 | 0 | 32 |
| lectura.ts | 100,00 % | 12 | 0 | 0 | 0 | 17 |
| route.ts | 100,00 % | 4 | 0 | 0 | 0 | 15 |
| FichaAsunto.tsx | 88,89 % | 112 | 0 | 14 | 0 | 34 |

Stryker cuenta los cuatro tiempos agotados de contrato.ts como detectados. Excluye del denominador 121 errores de compilación y tres de ejecución de mutantes. Salidas finales en `tmp_codex/salidas/{tipo3,lint3,suite,sinGit,mut3}.txt`.

Siguiente paso: el coordinador audita la entrega y confirma la numeración 022 antes de integrar.
