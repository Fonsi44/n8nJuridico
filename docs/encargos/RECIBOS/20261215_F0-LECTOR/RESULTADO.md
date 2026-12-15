# F0-LECTOR · Preservar hechos, bytes y errores seguros

## Skills usadas

- `superpowers:test-driven-development` al reproducir #0212, #0213 y #0214 por la interfaz pública antes de editar el producto.
- `superpowers:verification-before-completion` al verificar el focal, la suite de producto y el inventario de mutación sobre la fuente final.

## Bloqueado

Sin bloqueos pendientes.

## Cambiado

- `eval/referencias.ts` clasifica las etiquetas completas sobre NFC, comprueba los hechos antes de que Zod construya el mapa y protege tanto los accesos del lector como el análisis de sus respuestas.
- `tests/eval/referencias.test.ts` cubre familias NFC y NFD, cotejo byte a byte, claves propias en los dos mapas y excepciones sintéticas al acceder al lector o a sus respuestas.

## Encontrado

- #0212. Los tres encabezados NFC se rechazaban. Sus equivalentes NFD se aceptaban. La prueba positiva NFD conserva el literal, los intervalos y la huella de sus bytes UTF-8. Alterarlos por separado con sus equivalentes NFC da el diagnóstico correspondiente.
- #0213. Zod descartaba `__proto__` incluso si los dos mapas contenían la clave con valores distintos. La frontera común la rechaza al examinar la referencia o la regla, según dónde aparezca. Una clave ordinaria se conserva y sus desacuerdos siguen dando `hechos`.
- #0214. El rojo mostró excepciones con centinela al acceder al sello, inventario, reglas y método de lectura, y al analizar la envoltura y una versión. El acceso al método o su rechazo da `lectura`. El análisis fallido de una respuesta da `copia`. Una respuesta bien formada conserva los diagnósticos posteriores de `vigencia`, `huella` y `pasaje`. Los errores públicos quedan sin causa ni detalle suministrado por el lector.
- El primer arranque intentó descargar dependencias y recibió un error de acceso al registro. Verifiqué la igualdad de los lockfiles, restablecí la copia de las dependencias del repositorio principal y fijé `pnpm_config_verify_deps_before_run=false`.
- El proceso de context-mode recibió `EPERM` en la cola compartida. La orden se ejecutó por la terminal con el gestor normal y las salidas completas quedaron en `tmp_codex/salidas/` para examinarlas con context-mode. Durante el diagnóstico comprobé el permiso de la cola con un archivo vacío en su directorio y lo retiré de inmediato.
- La verificación de producto encontró dos duplicados fuera del encargo, entre `cache/migrate.ts` e `indice/cargar.ts` y entre `salida/autorizaciones.ts` y `salida/conciliacion.ts`.

## Órdenes ejecutadas

- Lecturas de `AGENTS.md`, `docs/README.md`, la página de encargos, las dos skills, la guía Vitest instalada y el recibo F0-REFERENCIASC. Leídos también #0212, #0213 y #0214 en projectmem.
- `git status --short --branch` y `git merge-base --is-ancestor f02cba4 HEAD` · 0. Rama preparada `codex/f0-lector`, HEAD `3841056`.
- `cd /Users/fonsi/Documents/n8nJuridico && timeout 8 pjm search "F0-LECTOR"` · 0, sin coincidencias.
- `cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml` · 0. `timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/` · 0, 26 s en la restauración.
- Precondición repetida para las comprobaciones · 0. Ausentes `.env.local` y `web/.env.local`, incluidos enlaces simbólicos. Entorno `TMPDIR="$PWD/tmp_codex"`, `GITHUB_ACTIONS=false`, `N8N_LIVE=0`.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts`
  - `rojo.txt` · 1, 76 s. Fallo del registro antes de ejecutar pruebas.
  - `rojo-focal.txt` · 1, 1 s. Fallo de permisos en la cola desde context-mode.
  - `rojo-cola.txt` · 1, 3 s. En el producto previo, 14 fallos esperados y 50 pruebas aprobadas.
  - `verde.txt` · 0, 3 s. Pasaron 64 de 64.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` · 0, 41 s. Typecheck, lint y cobertura pasaron con Postgres Docker temporal en `127.0.0.1:5433`. Pasaron 89 archivos y 2309 pruebas, con 4 omitidas.
- `node tmp_codex/inventario.mjs 192` · primer arranque 1, 0 s, por resolución de la ruta del instrumentador. Reejecución 0, 1 s. `Instrumenter.instrument()` enumeró 625 mutantes en `eval/referencias.ts`, con 67 multilínea. Los cortes ajustados al fuente final son 1–192 y 193–343, sin cruces.
- `git diff --check` y `git diff --cached --check` · 0, 0 s cada orden. Solo hay cambios sin preparar en los dos archivos del encargo.
- Primer corte `1–192` con `pnpm mutar` · 124, 280 s. El gestor asignó una tanda de un comprobador y un ejecutor y el plazo se agotó antes del informe. Un intento de detenerlo antes recibió `EPERM`. El envoltorio temporal terminó con 127 porque estaba actualizándolo al vencer el plazo. Conservé la salida como `mut1-grande.txt`.
- `node tmp_codex/partir.mjs` · 0, 0 s en el primer ajuste y en el definitivo. Subdividí los dos cortes del antecedente en seis partes sin cruzar ningún mutante multilínea.
- `node tmp_codex/cotejar.mjs 1` · 0, 0 s. El primer informe coincide con su inventario completo. Otorgó 78 muertos, 51 errores de compilación y 14 mutantes multilínea.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-83 tmp_codex/focal.json` · 0, 251 s. `cp reports/mutation/mutation.json tmp_codex/tramo1.json` · 0, 0 s.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:84-163 tmp_codex/focal.json` · 0, 147 s. `cp reports/mutation/mutation.json tmp_codex/tramo2.json` · 0, 0 s.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:164-192 tmp_codex/focal.json` · 0, 112 s. `cp reports/mutation/mutation.json tmp_codex/tramo3.json` · 0, 0 s.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:193-245 tmp_codex/focal.json` · 0, 106 s. `cp reports/mutation/mutation.json tmp_codex/tramo4.json` · 0, 0 s.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:246-301 tmp_codex/focal.json` · 0, 74 s. `cp reports/mutation/mutation.json tmp_codex/tramo5.json` · 0, 0 s.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:302-343 tmp_codex/focal.json` · 0, 49 s. `cp reports/mutation/mutation.json tmp_codex/tramo6.json` · 0, 0 s.
- `node tmp_codex/cotejar.mjs` · 0, 0 s. Verificó la fuente de los seis informes JSON y la igualdad del multiconjunto por ruta, posición inicial y final, operador y reemplazo. La comparación conserva cada ocurrencia y cubre los 67 mutantes multilínea.

| Tramo | Inventario | Errores de compilación | Muertos | Supervivientes | Puntuables | Multilínea | Muertos sobre puntuables |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–83 | 129 | 51 | 78 | 0 | 78 | 14 | 100,00 % |
| 84–163 | 123 | 44 | 72 | 7 | 79 | 17 | 91,14 % |
| 164–192 | 82 | 7 | 71 | 4 | 75 | 7 | 94,67 % |
| 193–245 | 96 | 20 | 69 | 7 | 76 | 11 | 90,79 % |
| 246–301 | 117 | 27 | 87 | 3 | 90 | 12 | 96,67 % |
| 302–343 | 78 | 36 | 40 | 2 | 42 | 6 | 95,24 % |
| **Total** | **625** | **185** | **417** | **23** | **440** | **67** | **94,77 %** |

Stryker registró cero mutantes sin cobertura y cero tiempos agotados.

Siguiente paso: revisión del coordinador, incluidos los seis informes y su cotejo.
