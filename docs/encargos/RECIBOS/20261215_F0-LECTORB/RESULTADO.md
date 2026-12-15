# F0-LECTORB · Cotejar mapas de hechos sin evaluar accesores

## Skills usadas

- `superpowers:test-driven-development` para reproducir #0227 por las dos entradas públicas antes de editar el producto y comprobar después que la copia no convierte instancias ajenas a JSON en hechos vacíos.
- `superpowers:verification-before-completion` para verificar el focal, la suite de producto, los diffs y la mutación sobre la fuente final.

## Bloqueado

Sin bloqueos pendientes.

## Cambiado

- `eval/referencias.ts` aplica a ambos mapas una instantánea de descriptores propios y pasa a Zod solo una copia de entradas de datos con claves y valores de texto, tras rechazar accesores propios y `__proto__`.
- `tests/eval/referencias.test.ts` comprueba ambas entradas públicas, accesores en cada lado y en ambos, contadores a cero, centinela, mapas vacíos y de prototipo nulo, herencia, formas ajenas a JSON y cotejo de claves de datos válidas.

## Encontrado

- #0227. En el rojo, los dos getters de `constructor` añadían `__proto__` con valores distintos y devolvían el mismo texto. La validación aceptaba los mapas. También aceptaba un solo mapa con el getter. La frontera común rechaza esos mapas con `referencia` o `regla`, según el lado, y con cero lecturas y escrituras. Los controles de #0212, #0213 y #0214 pasan en la suite focal acumulada.
- La copia conserva la semántica enumerable de `z.record` para las propiedades de datos y comprueba también los descriptores no enumerables en busca de accesores o de `__proto__`. El prototipo de origen queda fuera del mapa entregado a Zod. La comprobación de forma consulta el descriptor de `constructor` del prototipo inmediato sin evaluarlo. Así conserva el rechazo de instancias como `Date` y `Map` y admite mapas con prototipo nulo o con hechos heredados que se descartan.
- La cola común dio `EPERM` desde context-mode. La terminal ordinaria permitió usar el envoltorio y la cola con sus permisos y variables habituales. Los logs se filtraron con context-mode desde `tmp_codex/salidas/`. La verificación de producto usó la base efímera del envoltorio.
- El detector de duplicados volvió a informar dos coincidencias ajenas al encargo, entre `cache/migrate.ts` e `indice/cargar.ts` y entre `salida/autorizaciones.ts` y `salida/conciliacion.ts`. La orden terminó con código 0.

## Órdenes ejecutadas

El envoltorio local `tmp_codex/comprobar.sh` comprobó la ausencia de ambos `.env.local` y ejecutó las órdenes con `GITHUB_ACTIONS=false`, `N8N_LIVE=0`, `TMPDIR="$PWD/tmp_codex"` y `pnpm_config_verify_deps_before_run=false`.

- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts` desde context-mode · **1**, 1 s. La cola devolvió `EPERM`.
- La misma orden desde la terminal · **1**, 6 s. Rojo esperado con 4 fallos y 64 pruebas verdes. La comprobación de rechazo fallaba en referencia, regla y ambos. El mapa con el getter heredado también fallaba.
- La misma orden tras la primera corrección · **0**, 34 s. 68 pruebas verdes.
- La misma orden tras añadir el control de forma · **1**, 2 s. 68 pruebas verdes y un fallo por la aceptación de un mapa construido a partir de una instancia.
- La misma orden tras el control de forma sin leer accesores · **0**, 2 s. 69 pruebas verdes.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` · **1**, 5 s. ESLint pidió reducir la complejidad de la función de preprocesado.
- Nueva ejecución focal tras separar la comprobación de forma de la copia · **0**, 43 s. 69 pruebas verdes.
- Nueva ejecución de `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` · **0**, 30 s. Typecheck, lint, cobertura y duplicados. 89 archivos, 2314 pruebas verdes y 4 omitidas.
- `node tmp_codex/lectorb-inventario.mjs 192` · **0**. 673 mutantes en la fuente completa, con 73 multilínea.
- `node tmp_codex/lectorb-partir.mjs` · **0**. Los seis tramos de LECTOR se ajustan a las líneas de la fuente final y cada mutante íntegro cae en un tramo.
- `node tmp_codex/lectorb-restaurar-inventario.mjs 192` · **0**. Regeneración del inventario previo de LECTOR sobre su fuente original, 625 mutantes y 67 multilínea.
- `git diff --check` · **0**.
- `git diff --cached --check` · **0**.

Cada tramo ejecutó `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`, con el mismo gestor común de LECTOR.

- Tramo `1-82` · **0**, 53 s. `cp reports/mutation/mutation.json tmp_codex/lectorb-tramo1.json` · **0**, 0 s.
- Tramo `83-162` · **0**, 64 s. `cp reports/mutation/mutation.json tmp_codex/lectorb-tramo2.json` · **0**, 0 s.
- Tramo `163-191` · **0**, 41 s. `cp reports/mutation/mutation.json tmp_codex/lectorb-tramo3.json` · **0**, 0 s.
- Tramo `192-244` · **0**, 46 s. `cp reports/mutation/mutation.json tmp_codex/lectorb-tramo4.json` · **0**, 0 s.
- Tramo `245-300` · **0**, 48 s. `cp reports/mutation/mutation.json tmp_codex/lectorb-tramo5.json` · **0**, 0 s.
- Tramo `301-364` · **0**, 53 s. `cp reports/mutation/mutation.json tmp_codex/lectorb-tramo6.json` · **0**, 0 s.
- `node tmp_codex/lectorb-cotejar.mjs 1` · **0**. Cotejo parcial del primer tramo.
- `node tmp_codex/lectorb-cotejar.mjs` · **0**. Los seis informes contienen la fuente final exacta y coinciden con el inventario por ruta, posición inicial y final, operador, reemplazo y multiplicidad.

| Tramo | Inventario | Errores de compilación | Muertos | Supervivientes | Puntuables | Multilínea | Muertos sobre puntuables |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–82 | 126 | 51 | 75 | 0 | 75 | 14 | 100,00 % |
| 83–162 | 123 | 44 | 72 | 7 | 79 | 17 | 91,14 % |
| 163–191 | 82 | 7 | 71 | 4 | 75 | 7 | 94,67 % |
| 192–244 | 96 | 20 | 69 | 7 | 76 | 11 | 90,79 % |
| 245–300 | 117 | 27 | 87 | 3 | 90 | 12 | 96,67 % |
| 301–364 | 129 | 51 | 68 | 10 | 78 | 12 | 87,18 % |
| **Total** | 673 | 200 | 442 | 31 | 473 | 73 | 93,45 % |

Cero mutantes sin cobertura, cero `Timeout` de Stryker y cero `Killed` por agotamiento de tiempo de Vitest. Los logs, el inventario y los informes completos quedan en `tmp_codex/`.

Siguiente paso: revisión del coordinador del diff y del cotejo de los seis informes.
