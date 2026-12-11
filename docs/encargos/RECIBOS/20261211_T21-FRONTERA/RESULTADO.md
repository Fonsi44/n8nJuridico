# T21-FRONTERA · Frontera HTTP, servidor local y ganchos

## Skills usadas

- `superpowers:using-superpowers` para seleccionar y cargar las instrucciones.
- `superpowers:systematic-debugging` para contrastar T16 con las entradas reales de las comprobaciones y diagnosticar los fallos de verificación.
- `superpowers:test-driven-development` para ejecutar los rojos antes de tocar el código de producción y repetir las pruebas tras cada ajuste.
- `superpowers:requesting-code-review` para revisar de forma independiente el diff de trabajo.
- `superpowers:verification-before-completion` para comprobar salidas, códigos y alcance antes del cierre.
- `cierre-de-sesion` para el lint documental y este recibo. La coordinación tiene reservado el registro de projectmem y las operaciones de Git.

## Bloqueado

- La ejecución global de `pnpm verificar` terminó con 124 al alcanzar el límite de 285 segundos. Pasaron TypeScript, ESLint, cobertura y duplicados. Stryker quedó en 1.325 de 2.487 mutantes. El resultado parcial carece de puntuación global.

## Cambiado

- `app/api/chat/route.ts` valida la solicitud antes de construir las dependencias del servicio.
- `src/server/chat.ts` comprueba longitud declarada, acota la lectura y cancela el stream al exceder el límite.
- `package.json` fija loopback en `dev` y `start` y encola `test` con el cupo de workers.
- `herramientas/verificar.mjs` materializa el índice o el árbol enviado y ejecuta las comprobaciones desde esa copia.
- `lefthook.yml` entrega los OID de pre-push por stdin al modo `push`.
- `herramientas/lib/normas.mjs` deniega en Bash `pnpm test` y `pnpm run test` directos.
- `herramientas/lib/normas.test.mjs` comprueba las entradas permitidas y denegadas por H01.
- `herramientas/codex.mjs` serializa los lanzamientos del worktree, borra resultados previos y acredita el archivo de la ejecución actual.
- `herramientas/lib/frontera.test.mjs` añade regresiones de scripts, ganchos y recibos con repositorios de prueba y un lanzador simulado.
- `tests/server/chat.test.ts` cubre 413 antes de leer, corte del stream, UUID inválido y el límite de bytes UTF-8 con fast-check.
- `docs/conocimiento/paginas/ganchos.md` describe las copias verificadas y la entrada a la cola desde Bash.
- `docs/conocimiento/paginas/encargos-codex.md` documenta la vigencia del resultado de cada lanzamiento.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` conservan este recibo y la evidencia local.
- `node_modules/` y `.pnpm-store/` contienen las dependencias fijadas por el lockfile.

## Encontrado

| T16 | Regresión y rojo observado | Arreglo |
|---|---|---|
| P2-10 | `tests/server/chat.test.ts:186`, cuatro fallos. La ruta devolvía 503 antes de validar y el handler aceptaba cuerpos excesivos con 200. | `app/api/chat/route.ts:11` y `src/server/chat.ts:20`, validación previa y 413 a partir de 16.385 bytes. |
| P2-12 | `herramientas/lib/frontera.test.mjs:29`, el comando era `next dev` sin host. Se verifican ambos scripts por contrato. | `package.json:10`, `dev` y `start` pasan `-H 127.0.0.1` y rechazan opciones de hostname externas. |
| P2-13 | `herramientas/lib/frontera.test.mjs:55`, fallaban lint y enlaces cuando solo el índice contenía los bytes esperados. En `:83`, el modo push devolvía 2 por inexistente. En `:95`, el control adicional exige el árbol del OID y el rango de gitleaks. | `herramientas/verificar.mjs:106` y `:132`, con stdin en `lefthook.yml:19`. |
| P2-14 | `herramientas/lib/frontera.test.mjs:47`, el script ejecutaba `vitest run` directamente. La regresión y los tests de normas comprueban también la denegación de Bash. | `package.json:13` y `herramientas/lib/normas.mjs:17`. |
| P2-15 | `herramientas/lib/frontera.test.mjs:127`, el companion simulado encontraba el archivo anterior al arrancar. Se prueban entregas nuevas, ausentes y con fecha antigua. | `herramientas/codex.mjs:194` y `:208`, borrado y comprobación de antigüedad bajo bloqueo por worktree. |

- El límite de 4.000 caracteres de la pregunta sigue vigente dentro de los 16 KiB del cuerpo. La propiedad incluye el borde exacto y el primer tamaño par que lo supera con datos multibyte. Los 16.385 bytes también se prueban con un stream acotado y una cabecera que declara menos.
- La revisión independiente detectó conversiones EOL y reglas cargadas del checkout en la primera copia. Se leen los blobs directamente y las reglas de tamaño y documentación se cargan desde esa copia. Los tests tampoco descubren el Git exterior. El bootstrap de Lefthook y el script orquestador se invocan desde el worktree.
- La revisión también reprodujo el host sobreescrito por argumentos y dos entradas directas a `pnpm test` con `-C` o tras un pipe. Los controles añadidos pasaron tras el ajuste.
- Pre-push rechaza cambios preparados, sin preparar o sin seguimiento. Deduplica commits, omite borrados de refs y rechaza entradas cuyo OID no se resuelve a un commit. Verifica cada árbol con su lockfile. Las regresiones de ganchos usan Git local y dobles de las herramientas externas.
- El lanzador borra también la copia del recibo y su META anterior al iniciar una ejecución nueva. Un cierre que no ejecuta el `finally`, como SIGKILL, puede dejar `tmp_codex/.lanzar.lock` y hacer fallar cerrado el reintento. El mtime acredita cuándo se escribió el archivo. El cierre del broker heredado envía SIGTERM y no espera explícitamente la salida del proceso, por lo que un escritor rezagado queda fuera de lo verificado.
- `pjm search 'frontera ganchos'` no encontró coincidencias. `pjm precheck herramientas/verificar.mjs` avisó de alta rotación del archivo. T16 y los rojos locales aportaron las reproducciones.
- Sin pruebas live, sin llamadas a Anthropic ni al BOE y sin lanzar un encargo real. La herramienta de reanudación indicada no figuraba entre las disponibles.

## Órdenes ejecutadas

Las órdenes con salida extensa quedaron en `tmp_codex/salidas/`. Las pruebas de Vitest y Stryker entraron por `herramientas/pesado.mjs` con `N8N_PESADO_DIR` dentro del worktree y `N8N_LIVE=0`.

| Orden | Código y resultado |
|---|---|
| `pjm brief`, `pjm search 'frontera ganchos'`, `pjm precheck herramientas/verificar.mjs` en el repo principal | 0 cada una, `pjm-*.txt`. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0, `install.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm test tests/server/chat.test.ts` sobre el código anterior | 1 esperado, 4 rojos y 14 verdes, `rojo-chat.txt`. |
| `node --test herramientas/lib/frontera.test.mjs` sobre el código anterior | 1 esperado, 5 rojos, `rojo-herramientas.txt`. |
| `node --test --test-name-pattern=… herramientas/lib/frontera.test.mjs`, controles de revisión | 1 esperado en ambas ejecuciones, `rojo-revision.txt` y `rojo-loopback.txt`. |
| `pnpm test tests/server` | 0 final, 36 verdes, `verde-chat.txt`. |
| `pnpm test` | 0 final, 536 verdes y 3 live omitidas, `test.txt`. |
| `node --test herramientas/lib/*.test.mjs` | 0 final, 87 verdes, `verde-herramientas.txt`. Los ajustes intermedios de la regresión del lanzador corrigieron un parámetro sin pasar y la lectura de META. |
| `node herramientas/saber.mjs lint` | 0, 11 páginas. Avisos de tope en CLAUDE.md (34/40) y decisiones (30/30), `saber-lint.txt`. |
| `pnpm verificar` | 1 en la primera ejecución por complejidad 15 de `leerSolicitudChat`. Se separó la lectura acotada. La repetición completa terminó 124 en Stryker, `verificar.txt`. |
| `pnpm verificar --mutate src/server/chat.ts` | 1 en la primera ejecución focal, 80 %. Se reforzaron los tests de borde, UTF-8 entre chunks y liberación del lector, `verificar-chat.txt`. La repetición final devolvió 0 con 90,00 % frente al 85 % exigido (61 muertos, 2 timeouts, 6 supervivientes, 1 sin cobertura y 42 errores de mutante excluidos por Stryker), `verificar-chat-final.txt`. |
| `pnpm exec lefthook validate` | 0, `lefthook.txt`. |
| `LEFTHOOK_NO_AUTO_INSTALL=1 pnpm exec lefthook run pre-push origin /no-usado </dev/null` | 124 en la primera espera de cola. 1 esperado al repetir, «hay cambios sin comitear», `lefthook-push-final.txt`. |
| `node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs commit` en clon local temporal con el candidato preparado | 0, con CLIs reales, `commit-real.txt`. El índice del worktree de entrega quedó intacto. |
| Traslado de `coverage`, `.stryker-tmp` y `tsconfig.tsbuildinfo` | 0, artefactos generados por las órdenes de calidad reunidos en `tmp_codex/salidas/verificacion-artefactos/`. |
| `git diff --check`, `git diff --cached --name-only`, `git status --short --untracked-files=all` | 0 cada una, índice sin cambios y diff de entrega en los archivos autorizados. |

Siguiente paso: auditar el diff y cerrar la comprobación global de mutaciones.
