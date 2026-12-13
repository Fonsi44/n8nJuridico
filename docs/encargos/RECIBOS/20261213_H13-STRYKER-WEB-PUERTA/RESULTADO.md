# H13-STRYKER-WEB-PUERTA · 13/12/2026 · base 27a2211

## Skills usadas

- superpowers:using-superpowers para seleccionar las guías aplicables.
- superpowers:test-driven-development para reproducir la integración indebida y probar el corte, la caché y la CLI antes de implementar.
- superpowers:verification-before-completion para repetir las comprobaciones sobre el cambio final.
- cierre-de-sesion en su alcance para Codex, con este recibo. encargo-codex e integrar-encargo se reservan al coordinador.

## Bloqueado

Sin bloqueos de implementación. La medición real de escrito.ts queda asignada al coordinador. El 69,57 % procede del encargo. Aquí se usaron informes sintéticos y dobles, sin ejecutar Stryker ni integrar ramas del proyecto.

## Cambiado

- `herramientas/codex.mjs` protege las dos configuraciones antes de comitear, verifica la punta antes del avance de main y ofrece `puntuar-web` sobre HEAD.
- `herramientas/lib/mutacion-web.mjs` comparte selección, lectura y corte del núcleo, y calcula las rutas web pendientes por huella.
- `herramientas/lib/mutacion-web.test.mjs` prueba exclusiones, bajas, límites, caché y lotes con dobles.
- `herramientas/lib/codex.mjs` exige mutación focal por la cola y ≥ 85 % por archivo en el prompt web.
- `herramientas/lib/codex.test.mjs` ensaya la CLI sobre repositorios desechables, comprueba el entorno, el informe nuevo, las reservas y que main no avance al fallar.
- `docs/conocimiento/paginas/encargos-codex.md` documenta ambas puertas y la CLI en 57 líneas y 6065 bytes.
- `tmp_codex/RESULTADO.md` recoge evidencia y decisiones.

## Encontrado

- En rojo, los lotes web y mixto con una ruta web al 0 % devolvieron 0 y cerraron la rama de prueba. En verde los dos devuelven 1, identifican tarjeta y ruta y conservan main. Un informe válido sin mutantes puntuables pasa incluso con rc 1 del doble.
- El mapa ya reservaba ambas configuraciones. Se comprueban además los cambios efectivos, incluidos borrados, aunque el encargo no los declare.
- La puerta usa una copia nueva con índice temporal de la punta, instalación congelada, `prepararEntornoWeb` y entorno depurado. Elimina cualquier informe previo. Oculta la salida de los hijos por las URL. Sin informe nuevo o con ruta ausente falla.
- `huellaWeb` ya incluye pruebas y configuración. La caché separada web guarda también rechazos y solo incorpora resultados de las rutas solicitadas. Con otra lista bajo la misma huella muta únicamente las que faltan.
- La orden independiente exige rutas existentes en HEAD con prefijo web/. En lotes se omiten las bajas. Se escapan los corchetes de rutas dinámicas. Una coma en una ruta bloquea la pasada porque Stryker separa los patrones por comas.
- Dos pruebas de frontera copian solo las dependencias de lanzar. Se corrigió el fallo de importación cargando el módulo de mutación únicamente para integrar y puntuar-web. No se modificó frontera.test.mjs.
- El worktree carecía de dependencias. Se cotejaron manifiesto y lockfile antes de copiar dependencias locales. El primer pnpm verificar repuso automáticamente paquetes desde el registro npm. Sin llamadas a APIs de producto ni a Anthropic. Verificación local con la creación y limpieza de base verif_* de entornoPostgres en Docker 127.0.0.1:5433.

## Órdenes ejecutadas

Con `TMPDIR="$PWD/tmp_codex"`, salidas en `tmp_codex/salidas/` y límite externo inferior a cinco minutos para las tandas largas. Los códigos corresponden a las órdenes internas.

| Orden o comprobación | rc | Salida resumida |
|---|---:|---|
| `git status --short`, `git rev-parse --short HEAD` | 0 | limpio al inicio, 27a2211 |
| `pjm brief`, `pjm search "stryker"`, `pjm precheck herramientas/codex.mjs` desde el repo principal | 0 cada una | D27, alta rotación de codex.mjs |
| `cat`, `head`, `tail`, `rg`, `grep`, `sed`, `wc`, `git ls-files`, `git show` | 0 en lecturas | reglas, guías, código, configuración y salidas. Las búsquedas sin coincidencias devolvieron 1 y las rutas ausentes 2. Guía Next de variables de entorno leída en el repo principal. |
| `node -v`, `pnpm --version`, `docker-compose version`, `docker ps` | 0 cada una | Node 24.22.2, pnpm 12.8.1, Compose 5.6.0, n8njuridico-db-1 |
| `node --test --test-name-pattern='reglas web\|bloquea una web\|cambios reales\|compartidos prevalecen' herramientas/lib/codex.test.mjs` | 1 | 5 rojos y 1 verde, rojo.txt |
| `node --test herramientas/lib/mutacion-web.test.mjs` | 1, 1 | módulo ausente y luego 6 fallos con interfaz vacía, rojo-logica.txt |
| `node --test herramientas/lib/{codex,mutacion-web}.test.mjs` | 0 | 78/78, focal.txt |
| `node --test --test-name-pattern='ruta excluida\|sin informe nuevo' herramientas/lib/codex.test.mjs` | 1, 0 | ruta inexistente aceptada al inicio, luego 2/2 |
| `pnpm install --offline --frozen-lockfile --ignore-scripts` | 1 | falta string.prototype.trimstart en almacén local |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `cmp package.json ../n8nJuridico/package.json`, `cp -cR ../n8nJuridico/node_modules/ node_modules/` | 0 cada una | mismos archivos de dependencias |
| `node -e` con FileMatcher instalado de Stryker | 0 | app/[[]id[]]/route.ts casa con app/[id]/route.ts |
| `node herramientas/pesado.mjs estado` | 0 | espera de cupo, luego verificación completada. `ps` denegado por sandbox (1). |
| `node --test --test-name-pattern='P2-15: lanzar\|lanzar genera' herramientas/lib/frontera.test.mjs` | 0 | 2/2 tras la carga condicional |
| `node herramientas/codex.mjs --help`, `git diff --check` | 0 cada una | puntuar-web visible, sin errores de espacios |
| `node --test herramientas/lib/*.test.mjs` | 1, **0** | inicial 297/299, final 301 pass, 0 fail, 0 skipped (52,53 s), tests-final.txt |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1, **0** | inicial 299/301, final 301 pass, 0 fail, 0 skipped (52,19 s), sin-git-final.txt |
| `node herramientas/saber.mjs lint` | 1, 0, **0** | inicial 6544 bytes, tras compactar ok: 19 páginas. Avisos CLAUDE.md 40/40 y DECISIONES.md 30/30 |
| `pnpm verificar --sin-mutantes` | 0, **0** | typecheck y lint correctos, 61 archivos, 1151 passed y 1 skipped. Cobertura 99,68 % sentencias, 98,18 % ramas, 99,6 % funciones, 99,96 % líneas. jscpd 1 clon TypeScript, 0,08 % de líneas (verificar-final.txt) |

Siguiente paso: el coordinador ejecuta `node herramientas/codex.mjs puntuar-web web/lib/redaccion/escrito.ts` y confirma el rechazo esperado al 69,57 % antes de integrar.
