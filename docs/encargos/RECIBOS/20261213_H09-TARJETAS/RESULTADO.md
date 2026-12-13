# H09-TARJETAS

## Skills usadas

- superpowers:test-driven-development para escribir primero los casos y observar la falta del módulo y después de la CLI.
- superpowers:verification-before-completion para repetir las comprobaciones sobre los archivos finales y revisar los códigos de salida.
- Consulté encargo-codex para delimitar su uso. Se reserva al coordinador, igual que la integración.

## Bloqueado

Ninguna comprobación de aceptación pendiente. El cotejo completo de datos reales queda para cuando el coordinador escriba herramientas/tarjetas.json. Su ausencia produce el código 1 exigido. No modifiqué docs/PLANES.md.

## Cambiado

- herramientas/lib/tarjetas.mjs valida el formato y el grafo, coteja viñetas, ordena la tabla y selecciona pendientes disponibles.
- herramientas/tarjetas.mjs ofrece ayuda, comprobar, tabla y siguientes con Node puro desde la raíz.
- herramientas/lib/tarjetas.test.mjs añade 18 pruebas con datos propios y una carpeta temporal para la CLI.
- docs/conocimiento/paginas/encargos-codex.md sustituye una línea vacía por la referencia a las órdenes.
- tmp_codex/RESULTADO.md recoge la ejecución.

## Encontrado

- projectmem confirma la decisión tras A11. El precheck de la página avisa de 25 cambios en 30 días.
- Rechazo campos adicionales como etapa. Valido el formato antes de recorrer dependencias. El cotejo acepta anotaciones tras el id y limita las definiciones a la lista inicial de la viñeta. Una prueba manual con tabla vacía detectó F5-EURLEX, F5-DOCTRINA y F5-CONVENIOS en el plan real.
- siguientes imprime un id por línea, ordenado por tanda e id, sin exigir que la tabla esté publicada. tabla valida los datos y exige marcadores únicos en orden. comprobar también lee los planes y compara el bloque.
- El lint cuenta la línea vacía final. La página queda en 59 saltos de línea y 6132 bytes. Persisten los avisos de CLAUDE.md y DECISIONES.md.
- La primera suite coincidió con la instalación automática de dependencias por pnpm y faltó fast-check. La repetición completa pasó. pnpm descargó paquetes del registro. Sin llamadas a servicios de IA ni pruebas live. El verificador local crea y elimina su base verif_* en Docker 127.0.0.1:5433 y fija N8N_LIVE=0. Sin Stryker ni operaciones de integración.

## Órdenes ejecutadas

TMPDIR="$PWD/tmp_codex". Salidas extensas en tmp_codex/salidas/. Se usó timeout 280 para acotar la verificación y las dos suites finales.

| Orden o consulta | rc | Salida resumida |
|---|---:|---|
| mkdir -p tmp_codex/salidas y git status --short | 0 | árbol inicial limpio |
| rg H09-TARJETAS o wt-tarjetas en MEMORY.md | 1 | sin coincidencias |
| cat, head, tail, grep, rg, sed, wc sobre instrucciones, skills, documentación, planes, mapas y herramientas | 0 | docs.txt y skills.txt |
| pjm brief, pjm search tarjetas, pjm precheck docs/conocimiento/paginas/encargos-codex.md desde el principal | 0 cada una | brief.txt, pjm.txt, precheck.txt |
| ls de node_modules y docs locales al comienzo | 1 | dependencias aún ausentes |
| head de la ruta numerada de la guía Next en el principal | 1 | ruta inexistente |
| find y head de app/getting-started/project-structure.md | 0 | guía localizada en el principal y después en el worktree |
| which, node -v, pnpm -v, node -p process.env.GITHUB_ACTIONS | 0 | Node 24.22.2, pnpm 12.8.1, ejecución local |
| pg_isready -h 127.0.0.1 -p 5433 | 0 | accepting connections |
| cat para escribir tests, biblioteca y CLI, sed y python3 para la página y ajustes de tests | 0 | cambios delimitados |
| node --test herramientas/lib/tarjetas.test.mjs | 1 → 1 → 0 | rojo.txt ERR_MODULE_NOT_FOUND, parcial.txt 17 pasan y falta la CLI, verde.txt 18 pasan |
| node herramientas/tarjetas.mjs comprobar | 1 | ENOENT herramientas/tarjetas.json esperado |
| node herramientas/tarjetas.mjs --help | 0 | Uso desde la raíz y tres órdenes, ayuda.txt |
| node --input-type=module con cotejarPlanes sobre el plan de fuentes | 0 | detectadas las tres definiciones agrupadas |
| node --test herramientas/lib/*.test.mjs | 1 → 0 | tests.txt 240 pasan y 2 fallan por fast-check, tests2.txt 264 pasan, 0 fallos, 0 omitidos |
| GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs | 0 → 0 | singit.txt y singit2.txt 264 pasan, 0 fallos, 0 omitidos |
| node herramientas/saber.mjs lint | 1 → 0 | lint.txt TAMAÑO, lint2.txt ok 19 páginas con dos avisos |
| pnpm verificar --sin-mutantes | 0 → 0 | verificar.txt y verificar2.txt typecheck y lint correctos, 49 archivos, 1022 pruebas superadas, cobertura de líneas 99,95 %, duplicación 0,10 % |
| git diff --check y git status --short | 0 | cuatro rutas de producto y documentación permitidas, recibo ignorado |

Siguiente paso: el coordinador completa herramientas/tarjetas.json, ejecuta node herramientas/tarjetas.mjs tabla y después node herramientas/tarjetas.mjs comprobar.
