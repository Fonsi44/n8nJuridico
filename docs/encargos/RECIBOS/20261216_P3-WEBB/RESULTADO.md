## Skills usadas

- `superpowers:test-driven-development` para comprobar los rojos de portada y ruta antes de implementar, y el rojo del atributo de descarga antes de activarlo.
- `superpowers:verification-before-completion` para repetir las comprobaciones sobre el parche final y recoger los códigos y los resultados por fuente.

## Bloqueado

Ninguno. Se completaron las comprobaciones pedidas.

## Cambiado

- `web/componentes/CasoAlquiler.tsx` ofrece el Word junto al TXT en la ficha disponible, con descarga nativa y precarga desactivada.
- `web/app/metodo/muestra-alquiler/word/route.ts` forma la ficha fija en el servidor, serializa el informe en párrafos DOCX y devuelve un adjunto con las cabeceras pedidas o un 404 vacío.
- `web/pruebas/caso-alquiler-word.test.ts` abre el DOCX generado por el GET real, compara sus párrafos con el TXT y comprueba cabeceras, variantes de lectura y una copia Postgres aislada.
- `web/pruebas/portada-publica.test.tsx` comprueba el enlace accesible, el nombre de descarga, la precarga desactivada y la ausencia de descargas cuando falta la ficha.
- `tmp_codex/RESULTADO.md` recoge el resultado de la entrega.

## Encontrado

- La ficha conserva la cita y la URL oficial si la redacción de la copia difiere. El DOCX reproduce el aviso del TXT en ese caso y el aviso de fecha cuando falta el sello.
- El enlace lleva el atributo `download` porque Next deriva ese clic al navegador. El nombre coincide con el de la cabecera del GET.
- La prueba Postgres usa la conexión configurada de la web como base de pruebas y crea un esquema aleatorio. Inserta únicamente las dos filas y las columnas que leen `leerBloque` y `actualizacion`. La conexión que recibe el lector real fija el esquema y el modo de solo lectura. El bloque `finally` cierra la copia, elimina el esquema y cierra el pool de siembra.
- El worktree arrancó sin dependencias instaladas. Para las comprobaciones usé una copia local de las dependencias disponibles, con la verificación automática de pnpm desactivada para evitar que reescribiera los enlaces. La cola predeterminada devolvió `EPERM`. Repetí las comprobaciones pesadas con una cola del mismo ejecutor en `tmp_codex/cola-p3-webb`.

## Órdenes ejecutadas

- Lectura de AGENTS.md, índice de documentación, Plan 8, revisión P3-WEB, guía instalada de Route Handlers, código existente y skills, y `pjm brief` desde el repo principal. Salida 0 para las lecturas y la consulta de memoria.
- `pnpm -C web test pruebas/portada-publica.test.tsx`. Salida 1 en el rojo esperado por ausencia del enlace Word, con 12 pruebas previas aprobadas. Los intentos de arranque anteriores salieron 1 por pnpm y por la caché del enlazado temporal.
- `pnpm -C web test pruebas/caso-alquiler-word.test.ts`. Salida 1 en el rojo por ausencia del módulo de la ruta.
- `pnpm -C web test pruebas/portada-publica.test.tsx pruebas/caso-alquiler-word.test.ts`. La primera pasada salió 1 y permitió corregir dos expectativas de la prueba, la segunda lectura del sello y su formato de fecha. La siguiente salió 0 con 20 pruebas.
- `pnpm -C web test pruebas/portada-publica.test.tsx`. Salida 1 en el rojo esperado por falta de `download`.
- `pnpm -C web test pruebas/portada-publica.test.tsx pruebas/caso-alquiler-word.test.ts`. Salida 0 final, 20 pruebas aprobadas, incluida la lectura real de Postgres.
- `pnpm -C web lint` y `pnpm -C web typecheck`. Salida 0 en ambas órdenes sobre el parche final.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`. Salida 0 con la cola local, 898 pruebas de 68 archivos aprobadas, incluidas las siete del GET Word.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/metodo/muestra-alquiler/word/route.ts,componentes/CasoAlquiler.tsx`. Salida 0 con la cola local en ambas pasadas. En el parche final, la ruta detectó 12/12 mutantes puntuables y el componente 5/5, un 100 % por fuente. El informe JSON registra 9 y 2 errores de compilación de mutantes, respectivamente, excluidos por Stryker del denominador. Cero supervivientes, tiempos agotados y mutantes sin cobertura.

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`. Salida 0 con la cola local. Next registró `/metodo/muestra-alquiler/word` como ruta dinámica.
- Suite, build y mutación en la cola predeterminada. Salida 1 en los tres intentos por `EPERM` al crear el ticket. Los tres reintentos anteriores usaron la cola local.
- Copia local de dependencias con `cp -cRP` y traslado de los artefactos generados a `tmp_codex/artefactos/`. Salida 0. El informe JSON de Stryker queda en `tmp_codex/artefactos/reports/mutation/mutation.json`.
- `git diff --check` y comprobación de espacios finales en los dos archivos nuevos. Salida 0.

Siguiente paso: revisión del coordinador del parche y su recibo.
