# P6-PILOTOS · Protocolo local en eefa3a8

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para escribir las pruebas y observar el rojo antes del módulo.
- superpowers:verification-before-completion para cotejar las ejecuciones, las sondas y el informe de mutación.
- Leída la cabecera de encargo-codex. Excluye expresamente a quien ejecuta el encargo. Integración y cierre de sesión corresponden a coordinación.

## Bloqueado

Sin bloqueos técnicos ni pruebas solicitadas omitidas. El propietario aún debe validar el material y su equivalencia, captación, protocolo de participación, privacidad y condiciones de apertura. No se ha calibrado la dificultad con profesionales. Quedan fuera los contactos, la medición, los contadores, la instrumentación, el cobro y la publicación. No se cierra el piloto ni se habilitan P6-ENSAYO o P6-APERTURA.

## Cambiado

- `web/lib/pilotos.ts` genera el guion, las diez plazas, cuatro semanas vacías y una hoja ciega por turno.
- `web/pruebas/pilotos.test.ts` contrasta el diseño con una tabla independiente, los textos y apartados, las reglas, el aislamiento de objetos y el rechazo de entradas.
- `tmp_codex/RESULTADO.md` recoge las decisiones y comprobaciones. Salidas auxiliares bajo `tmp_codex/salidas/`.

## Encontrado

Para obtener solo el material de un turno en memoria desde la raíz con tsx se puede usar:

```ts
import { hojaPiloto } from "./web/lib/pilotos.ts";
const hoja = hojaPiloto({ plaza: 1, turno: 1 });
```

El organizador consulta por separado `protocoloPilotos()`. Las plazas son ordinales sin correspondencia personal. Se admiten registros planos, también de prototipo nulo. Se inspeccionan claves y descriptores sin invocar accesores y se pasan únicamente números o nulos a Zod estricto. Una inspección fallida devuelve null. No se presupone aislamiento frente a código hostil en el proceso.

El ciclo de cuatro se repite dos veces y se toman dos posiciones más. Con cinco inicios por herramienta y cinco usos de cada combinación, si habitual empieza con A en x plazas, cotejo también empieza con A en x plazas. El número de inicios de A es par y 6/4 minimiza la diferencia. No depende de la hipótesis de captación. El ejercicio previo y la primera sesión son distintos. La investigación de cuatro semanas queda separada de la prueba comercial de catorce días.

La búsqueda actual de projectmem sí devuelve la nota de revisión D32 de P6-PILOTOS. Ambos precheck sin avisos. El ejemplo público ya explica la corrección. No se conecta a él ni al registro de horas o a precios.

La sonda de material pasó de cero hojas y cero filas al reparto [[5,5,5],[5,5,5]], 20 hojas y 40 filas sin observación. El control sesgado sigue dando [[5,10,0],[5,0,10]]. Ejemplo explicado, catálogo vacío y precios invisibles antes y después. La sonda aritmética confirma A/B 6/4, mediana 40 % frente a −17,69 % al agrupar y admisión de 299.999 ms con exclusión de 300.000 ms. Son contraejemplos sintéticos. No se evaluó ninguna señal.

### Mutación

Intento único. `web/reports/mutation/mutation.json` y copia `tmp_codex/salidas/mutation1.json` de 66.863 bytes, 2026-12-14T12:43:05.075Z. La entrada `lib/pilotos.ts` coincide íntegramente con `web/lib/pilotos.ts` de 6.662 bytes, 2026-12-14T12:41:12.947Z.

| Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError |
| --- | --- | --- | --- | --- | --- | --- |
| 50 | 0 | 2 | 0 | 0 | 51 | 0 |

Stryker 96,15 %. Cálculo estricto 100 × 50 / (50 + 2 + 0) = 96,15 %. Contraste 100 × 50 / (50 + 2 + 0 + 0 + 0) = 96,15 %. Los 51 errores de compilación quedan fuera. Sobreviven el 63 en línea 98, que suprime el filtro numérico previo a Zod, y el 93 en línea 128, que vacía el catch y deja que la guarda posterior devuelva null. En las entradas probadas ambas defensas tienen respaldo.

## Órdenes ejecutadas

Desde la raíz, con `export TMPDIR="$PWD/tmp_codex"`. Una prueba cada vez bajo `timeout -k 4s 285s`. Los nombres de salida son relativos a `tmp_codex/salidas/`. Las dos sondas corresponden a los bloques completos de «Comprobación previa» del encargo.

| Orden o grupo de lecturas | rc | Resultado |
| --- | --- | --- |
| mkdir -p tmp_codex/salidas, git status --short, git rev-parse --short HEAD | 0 cada una | Limpio al inicio, eefa3a8 |
| rg de P6-PILOTOS y protocolo-pilotos en MEMORY.md, rg inicial de encabezados D en DECISIONES | 1 cada una | Sin coincidencias, decisiones localizadas después por filas |
| cat, head, tail, sed, grep y rg de reglas, skills, mapa, decisiones, trampas, Plan 8, PLANES, plan de empresa, historial web, guía Vitest, caso, horas, planes, aislamiento, package, tsconfig, Stryker y herramientas | 0 | Extractos en contexto.txt, empresa.txt y copias de reglas |
| which node pnpm pjm timeout, node -v, pnpm -v, ls de dependencias y herramientas | 0 | Node 24.22.2, pnpm 12.8.1 |
| pjm search P6-PILOTOS, pjm search pilotos, pjm precheck web/lib/pilotos.ts, pjm precheck web/pruebas/pilotos.test.ts desde el principal | 0 cada una | pjm.txt |
| rg -l ejemploYaExplicado, find . -iname '*p6-pilotos*' | 1 y 0 | Sin copia local localizada |
| ls web/reports/mutation/mutation.json, head web/stryker.conf.* | ausente y 1 | Sin informe previo, glob sin coincidencia. ls y head de stryker.config.json correctos |
| env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module (sonda 1 previa) | 1 | Control negativo |
| cat >web/pruebas/pilotos.test.ts | 0 | Pruebas primero |
| GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/pilotos.test.ts | 1 | rojo.txt, Cannot find module '../lib/pilotos', sin ejecutar casos |
| cat >web/lib/pilotos.ts | 0 | Implementación |
| GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/pilotos.test.ts | 0 | verde.txt, 6/6 |
| GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/pilotos.test.ts pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx | 0 | vecinas.txt, 30/30 |
| GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test | 0 | suite.txt, 853/853 en 65 archivos, aislamiento y limpieza del arnés de la web |
| pnpm -C web typecheck | 0 | tipos.txt |
| pnpm -C web lint | 0 | lint.txt |
| node herramientas/pesado.mjs ejecutar -- pnpm -C web build | 0 | build.txt |
| GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/pilotos.ts | 0 | mutacion.txt, supera 85 % |
| cp -p web/reports/mutation/mutation.json tmp_codex/salidas/mutation1.json y node --input-type=module para cotejo y recuento | 0 | Fuente idéntica y 52 puntuables |
| env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module (sonda 1 final) | 0 | Material conforme |
| node --input-type=module (sonda 2) | 0 | Orden, mediana y corte conformes |
| nl, sed, grep y cat de salidas y líneas supervivientes | 0 | Revisados los dos mutantes |
| git diff --check y git status --short | 0 | Solo dos archivos nuevos de producto y pruebas sin seguimiento |
| git diff --no-index --check /dev/null contra cada archivo nuevo | 1 cada uno | Diferencias por creación, sin diagnósticos de espacios |
| cat >tmp_codex/RESULTADO.md | 0 | Recibo local |

Siguiente paso: coordinación puede auditar la entrega y remitir el material a validación del propietario antes de cualquier ensayo con personas.
