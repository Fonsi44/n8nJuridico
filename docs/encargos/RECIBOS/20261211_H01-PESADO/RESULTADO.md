# H01-PESADO

## Skills usadas

- `superpowers:using-superpowers`, `brainstorming` y `writing-plans` para aplicar el diseño y la secuencia del encargo dentro de su lista de archivos.
- `superpowers:test-driven-development` para los ciclos rojo y verde de la biblioteca, la CLI y la regresión de salida.
- `superpowers:systematic-debugging` para aislar las denegaciones de `top` y `ps`, y reproducir la pérdida de salida con un consumidor lento.
- `superpowers:requesting-code-review` para revisar con un subagente la admisión concurrente, el plazo y el cierre del broker.
- `superpowers:verification-before-completion` y `cierre-de-sesion` para verificar la entrega y registrar las evidencias en este recibo.

## Bloqueado

- El sandbox deniega `top` y `ps` con `EPERM`. La prueba real midió CPU con los contadores de Node y comprobó la existencia del grupo propio. El parseo de `top` se verificó con fixtures. La detección real de estancamiento basada en la CPU de `ps` queda sin comprobar en este sandbox.
- El lanzamiento del plugin de Codex y el cierre de su broker se revisaron sin llamar a la API. El cierre efectivo del broker queda sin verificar en vivo.

## Cambiado

- `herramientas/lib/pesado.mjs` concentra parseo, margen, cupo, plazos y orden FIFO.
- `herramientas/lib/pesado.test.mjs` prueba la lógica con fixtures de macOS y la ejecución anidada con argumentos y código del hijo.
- `herramientas/pesado.mjs` publica tickets atómicos, mide recursos, admite trabajos y vigila el grupo de procesos.
- `herramientas/codex.mjs` pone `lanzar` en la cola y conserva el cierre del broker registrado durante una interrupción.
- `package.json` encola cobertura, mutación y verificación, con cupo de trabajadores para Vitest y Stryker.
- `lefthook.yml` encola la verificación de pre-commit y pre-push.
- `docs/conocimiento/paginas/cola-pesados.md` documenta los comandos, la admisión y la supervisión en 35 líneas.
- `docs/conocimiento/paginas/ganchos.md` documenta el comando de los ganchos.
- `docs/conocimiento/indice.md` se regeneró con `saber.mjs indice`.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` conservan este recibo, los logs y las colas aisladas de comprobación.

## Encontrado

- Si las dos mediciones existen, se exige al menos un 15 % en ambas. Ante una medición ausente, se admite solo un exclusivo y se sigue respetando la medición conocida. El cupo se calcula al admitir el trabajo.
- La cola ordena por número y resuelve las elecciones simultáneas con el PID. Se registra la gracia de 10 s después de `spawn` y antes de publicar el ticket en curso. Los hijos del titular conservan su grupo.
- Cuando `ps` no permite medir actividad, el supervisor conserva el tope de tiempo y evita diagnosticar estancamiento sin ese dato. Con autorización ordinaria, sigue al grupo incluso si acaba su líder. Los procesos que se separen deliberadamente del grupo dependen de su mecanismo de cierre. El broker de Codex utiliza su sesión registrada y la limpieza del lanzador.
- El tope tiene su propio temporizador y cancela el sondeo de `ps`. Con un `ps` simulado de 600 ms, un trabajo con tope de 60 ms devolvió 124. Un hijo que devolvió 124 por sí mismo entregó el MiB completo a un lector lento tras corregir una pérdida reproducida de 65 536 bytes.
- La prueba de supervisión observó SIGINT con salida 130, retorno 7 al acabarse el descendiente de un líder que ya había salido y salida 124 tras los 10 s de gracia de un hijo que ignoraba SIGTERM. Las tres colas quedaron sin tickets.
- Se usó un directorio de cola dentro de `tmp_codex/salidas/` y el almacén local de pnpm, copiado en modo de solo lectura desde su origen. Se ejecutó la instalación en modo offline.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm brief` y `pjm search "cola pesados"` desde el repo principal | 0 / 0 | Consulta de solo lectura. La búsqueda no devolvió coincidencias. |
| `node --test herramientas/lib/pesado.test.mjs` en rojo | 1 | Faltaba primero la biblioteca y después la CLI, antes de escribir sus implementaciones. `rojo.txt`, `rojo-cli.txt`. |
| `node --test herramientas/lib/pesado.test.mjs` tras cada implementación | 0 / 0 | 8 y 9 pruebas correctas. `verde.txt`, `verde-cli.txt`. |
| `cp -cR /Users/fonsi/Library/pnpm/store .pnpm-store` | 0 | Clon local del almacén existente. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` con `npm_config_offline=true` | 0 | Lockfile congelado. Instalación con pnpm 12.8.1. `install.txt`. |
| `node herramientas/saber.mjs indice` | 0 | Índice regenerado. |
| `node --test herramientas/lib/*.test.mjs` | 0 | 65 pruebas correctas, 0 fallos. `tests-cierre.txt`. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas. Aviso de 26/30 filas en `DECISIONES.md`. `lint-cierre.txt`. |
| `git diff --check` y `git status --short --untracked-files=all` | 0 / 0 | Diff limpio de errores de espacio. Cambios versionables limitados a la lista permitida. |
| ESLint desde Node con `complexity: ["error", 10]` sobre las cuatro herramientas y pruebas JS cambiadas | 0 | Ninguna función supera 10. |
| Primera prueba de dos exclusivos y primer `pnpm verificar` | 1 / 1 | `spawn EPERM` por la medición en macOS. El diagnóstico aisló `top` y `ps`. `real.txt`, `verificar.txt`. |
| Prueba real de dos `node herramientas/pesado.mjs ejecutar --exclusivo -- sleep 3` simultáneos con consultas `estado` | 0 | A +0,353 s se consultó el estado y mostró dos tickets en cola. Después mostró uno en curso y otro en cola. Terminaron con 0 a +6,065 s y +18,096 s. La cola quedó vacía. `real-cierre.txt`. |
| Pruebas sintéticas con Node y cola aislada para descendiente huérfano, SIGINT y SIGKILL tras el tope | 0 | 7, 130 y 124, sin tickets residuales. `supervision.txt`. |
| Regresión de stdout lento y salida 124, en rojo | 1 | Llegaron 983 040 de 1 048 576 bytes. `salida-124-rojo.txt`. |
| Regresiones de stdout lento y del tope con `ps` de 600 ms | 0 | Los 1 048 576 bytes llegaron completos. El tope prevaleció sobre el código del hijo. `regresiones-cierre.txt`. |
| `pnpm verificar` con cola aislada, acotado a 280 s | 0 | TypeScript y ESLint correctos, Vitest 125/125, 0 clones. Stryker 99,01 % sobre umbral 85 %, con 2 supervivientes y 101 mutantes contabilizados como errores. `verificar-cierre.txt`. |

Siguiente paso: auditar e integrar H01-PESADO desde coordinación.
