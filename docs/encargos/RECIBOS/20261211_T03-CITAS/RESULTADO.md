# T03-CITAS · Normalización y verificación de citas literales

## Skills usadas

- `superpowers:using-superpowers` al identificar las habilidades aplicables al encargo.
- `superpowers:brainstorming` y `superpowers:executing-plans` al contrastar el alcance con el diseño y la tarea 3 ya autorizados.
- `superpowers:test-driven-development` al escribir los tests, confirmar el rojo por módulos ausentes e implementar el contrato.
- `superpowers:systematic-debugging` al localizar y corregir el acceso al sufijo que TypeScript consideraba posiblemente nulo.
- `superpowers:verification-before-completion` al repetir la suite focal y ejecutar la puerta completa.
- `cierre-de-sesion` al comprobar el alcance, validar el mapa documental y preparar este recibo.

## Bloqueado

Ninguno.

## Cambiado

- `src/core/normalize.ts` aplica las sustituciones en el orden indicado y normaliza referencias numéricas completas a artículos.
- `src/core/quotes.ts` comprueba longitud, literalidad, orden y ausencia de solapamiento entre fragmentos.
- `tests/core/normalize.test.ts` cubre Unicode, espacios, etiquetas, puntuación y referencias de artículo.
- `tests/core/quotes.test.ts` usa el inicio del artículo 9 de la LAU facilitado por el coordinador y cubre los cuatro separadores, las comillas de cita y los casos límite.
- `tmp_codex/RESULTADO.md` documenta el cambio y su comprobación.
- `tmp_codex/salidas/*.txt` conserva las consultas y salidas resumidas en este recibo.

## Encontrado

- Las parejas exteriores de comillas dobles o angulares delimitan la cita. Las comillas interiores se cotejan tras la normalización.
- Se exige que la entrada completa tenga forma de número de artículo. Las referencias de otras clases, como «Disposición adicional 4», devuelven `null`. Los ceros se eliminan como texto para conservar todos los dígitos.
- El primer `pnpm verificar` produjo `TS18047: 'match' is possibly 'null'`. La comprobación de la captura no estrechaba el tipo de la coincidencia. El acceso opcional al sufijo resolvió el error.
- ESLint emitió el aviso de Next.js sobre la ausencia de `pages/`. La verificación terminó con código 0.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | ---: | --- |
| `rg -n -i 'n8njuridico\|T03-CITAS\|normalizar.*cita' /Users/fonsi/.codex/memories/MEMORY.md` | 1 | Sin coincidencias. |
| Consultas locales con `cat`, `sed`, `head` y `rg` | 0 | Reglas, documentación, habilidades, plan, spec y tests existentes. |
| `ls -ld tmp_codex tmp_codex/salidas node_modules` | 1 | Al inicio faltaban el directorio de salidas y las dependencias. |
| `command -v pnpm` y `command -v pjm` | 0 cada una | Ejecutables disponibles. |
| `mkdir -p tmp_codex/salidas` | 0 | Directorio de evidencia creado. |
| `pjm brief`, `pjm search cita` y `pjm precheck <archivo>` para los cuatro archivos de código y pruebas, desde el repo principal | 0 cada una | Consultas de solo lectura. |
| `timeout 270 pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1 en 6,1 s. |
| `timeout 270 pnpm test tests/core` en rojo | 1 | Dos suites no pudieron cargar y la suite de vigencia pasó sus 15 tests. |
| `timeout 270 pnpm test tests/core` tras implementar | 0 | 53 tests en 3 archivos. |
| `timeout 270 pnpm verificar` en el primer intento | 2 | Error de tipos TS18047. |
| `node herramientas/saber.mjs lint` | 0 | 9 páginas válidas. |
| `mv tmp_codex/salidas/verificar.txt tmp_codex/salidas/verificar-ts18047.txt` | 0 | Salida del primer intento conservada. |
| `timeout 270 pnpm test tests/core` tras corregir el tipo | 0 | 53 tests en 3 archivos. |
| `timeout 270 pnpm verificar` tras corregir el tipo | 0 | TypeScript y ESLint completados. Vitest pasó 59 tests en 4 archivos. |
| `rg -i 'normaliz\|cita literal' docs/` | 0 | Coincidencias en el plan y la spec. |
| `git status --short --untracked-files=all` y `git diff --check` | 0 cada una | Los cuatro archivos de código y pruebas son los únicos cambios visibles para Git. |
| `rg -n 'any\|as unknown as\|@ts-ignore\|eslint-disable' src/core/{normalize,quotes}.ts tests/core/{normalize,quotes}.test.ts` | 1 | Sin coincidencias. |
| `node --input-type=module` con comprobación directa de los cuatro archivos nuevos | 0 | Cabeceras, salto final, espacios al final de línea y patrones prohibidos comprobados. |

Líneas del rojo en `tmp_codex/salidas/core-rojo.txt`

```text
Error: Cannot find module '../../src/core/normalize' imported from /Users/fonsi/Documents/n8nJuridico-wt-citas/tests/core/normalize.test.ts
Error: Cannot find module '../../src/core/quotes' imported from /Users/fonsi/Documents/n8nJuridico-wt-citas/tests/core/quotes.test.ts
```

Siguiente paso: auditoría e integración de T03-CITAS por el coordinador.
