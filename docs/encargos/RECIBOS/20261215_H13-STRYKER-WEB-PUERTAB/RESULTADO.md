# H13-STRYKER-WEB-PUERTAB

## Skills usadas

- `superpowers:test-driven-development` para reproducir los rechazos ausentes antes de cambiar la puerta y comprobarlos después.
- `superpowers:verification-before-completion` para contrastar las salidas de Node, Saber, la verificación de producto y el informe de Stryker por fuente.

## Bloqueado

- La suite de herramientas con dependencias y `GIT_DIR=/nonexistent` dio 364 aprobados y 2 fallos. El caso «integrar sin mutation.json acepta solo web» de `herramientas/lib/codex.test.mjs:632` simula un informe web con `mutants: []`. Ahora recibe el rechazo exigido y necesita un informe web puntuable para seguir comprobando la omisión del informe del núcleo. El caso de la configuración de Codex de ese archivo hereda `GIT_DIR` en su `git init` y el sandbox rechaza la escritura en `/nonexistent`. Ese archivo está fuera del alcance.
- La pasada estándar de Stryker usa la suite completa de herramientas y se detuvo en la prueba inicial por los mismos dos fallos. La medición por fuente se obtuvo ejecutando las pruebas de `mutacion-web.test.mjs` en una copia temporal con umbral del 85 %.

## Cambiado

- `herramientas/lib/mutacion-web.mjs` añade el modo estricto, vuelve a mutar los `null` de la caché web y aplica el corte del 85 % a cada fuente.
- `herramientas/lib/mutacion-web.test.mjs` cubre el informe vacío, los estados excluidos, el 85 % mixto, el fallo agregado por ruta, la repetición y recuperación de caché y la compatibilidad con el núcleo.
- `tmp_codex/RESULTADO.md` registra las verificaciones y los dos fallos de la suite completa.

## Encontrado

- `pjm search 'puntuación null'` devolvió #0163. D27 fija el 85 % y `trampas-encargos.md` exige mutantes puntuables por fuente.
- Si la nueva pasada omite una ruta con un `null` previo o devuelve datos inválidos para ella, se descarta la entrada anterior y se informa «sin datos válidos en el informe Stryker». El informe que sí contiene la ruta con cero mutantes puntuables da «sin mutantes puntuables».
- La caché sigue reutilizando puntuaciones numéricas válidas inferiores al 85 % para repetir el rechazo en la misma huella. El llamador del núcleo sigue admitiendo `null` por defecto.
- Para ejecutar la verificación de producto reutilicé una copia local de las dependencias en `tmp_codex/salidas/verificacion-producto` y desactivé la reinstalación de pnpm en esa copia. El producto usó una base temporal propia en el Postgres Docker de `127.0.0.1:5433`.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm search 'puntuación null'` desde el repositorio principal | 0 | Encontró #0163. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/mutacion-web.test.mjs` antes del cambio | 1 | Rojo, 7 aprobados y 4 fallos por `Missing expected exception`. |
| `GIT_DIR=/nonexistent node --test "$TMPDIR/salidas/rojo-final/mutacion-web.test.mjs"` con el código de HEAD y las pruebas finales | 1 | 9 aprobados y los mismos 4 fallos esperados. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/mutacion-web.test.mjs` tras el cambio | 0 | Verde, 13 de 13 aprobados. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1 | Primera pasada sin dependencias, 337 de 341 aprobados. Repetición con dependencias y las pruebas finales, 364 de 366 aprobados. |
| `node herramientas/saber.mjs lint` | 0 | 28 páginas. Avisos por los topes de CLAUDE.md y DECISIONES.md. |
| `pnpm verificar --sin-mutantes` | 0 | Typecheck, lint, cobertura y duplicados completados. 88 archivos de prueba, 2168 aprobadas y 3 omitidas. Los intentos previos de preparación salieron 1 por pnpm y permisos de escritura del enlace de dependencias. |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | Misma salida de producto en la repetición sin acceso a Git. |
| `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/mutacion-web.mjs`, configuración estándar | 1 | La prueba inicial reprodujo los dos fallos de la suite completa. El intento anterior con límite de 65 s había salido 124 durante esa prueba. |
| Misma orden, con el ejecutor limitado a la prueba focal y umbral del 85 % en la copia temporal | 0 | `herramientas/lib/mutacion-web.mjs` obtuvo **95,79 %**, con 182 mutantes eliminados y 8 supervivientes de 190. Informe en `tmp_codex/salidas/verificacion-2/tmp_codex/salidas/mutacion-web-focal.json`. |
| `git diff --check` | 0 | Sin errores de espacios. |

Siguiente paso: ajustar el informe simulado de la integración solo web y aislar el entorno Git de la prueba de configuración antes de repetir la puerta completa.
