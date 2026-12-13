# G-CLAVES · Cifrado de sobre y borrado verificable

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para escribir las pruebas y observar el rojo antes del código.
- superpowers:verification-before-completion para comprobar los códigos de salida, la cobertura y las mutaciones por archivo.
- Revisé el alcance de encargo-codex, integrar-encargo y cierre-de-sesion. Las acciones de coordinación corresponden a Claude. Codex entrega este recibo.

## Bloqueado

Nada pendiente para la aceptación del dominio en memoria. Sin commit ni cambios de rama.

## Cambiado

- `src/expediente/claves/sobre.ts` implementa AES-256-GCM v1, AAD y envolturas con id de maestra autenticado.
- `src/expediente/claves/almacen.ts` define el puerto y el servicio, crea el par de una vez y limpia los búferes temporales incluso si falla.
- `src/expediente/claves/borrado.ts` registra, confirma, purga, verifica ausencia y aplica el registro al restaurar.
- `src/expediente/adaptadores/claves-memoria.ts` aporta dos adaptadores separados y copia independiente del almacén.
- `tests/expediente/claves/sobre.test.ts` verifica el formato con un lector independiente, adulteración, AAD, claves e identificadores.
- `tests/expediente/claves/almacen.test.ts` comprueba aislamiento, copias, maestra errónea y fallo durante la segunda envoltura.
- `tests/expediente/claves/borrado.test.ts` prueba restauración, indisponibilidad, fallos de escritura y purga, y marcas externas.
- `tmp_codex/RESULTADO.md` recoge el resultado y sus límites.

## Encontrado

- Formato binario de un byte de versión, 12 de IV aleatorio, 16 de etiqueta y carga. El AAD es una tupla JSON UTF-8 que separa objetos de envolturas y evita ambigüedades con delimitadores.
- Los puertos son síncronos. La marca impide reutilizar la misma identidad. El constructor aplica todas las marcas antes de entregar el servicio y cada creación y lectura consulta de nuevo el registro. Si el registro falla se propaga el error. Si falla la purga, la marca sigue bloqueando el acceso.
- La restauración exige el registro independiente completo y vigente. Un registro vacío que simule ser válido no se puede distinguir de uno sin borrados. En persistencia habrá que garantizar esa procedencia y coordinar las operaciones concurrentes. El coste actual de consultar las marcas es lineal.
- La garantía cubre la obtención de claves a través del servicio. No revoca copias en claro ya entregadas al llamante ni acredita destrucción física. Llavero, persistencia, retención y eliminación de objetos externos quedan fuera del encargo.
- Se mantuvo la configuración explícita de etiqueta de 16 bytes. El único mutante superviviente la omite en sobre.ts:30 y el lector sigue extrayendo exactamente 16 bytes.
- El verificador informó de un clon previo entre cache/migrate.ts e indice/cargar.ts, fuera del encargo. Sin cambios en dependencias ni lockfile. Al primer test pnpm descargó paquetes ya fijados tras fallar la preparación offline. Sin llamadas a APIs del producto, Anthropic ni Llavero.
- La orden literal de pnpm con doble guion ejecutó los 56 archivos. Stryker ejecutó las 11 pruebas nuevas y mutó exclusivamente los cuatro archivos pedidos.

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/`. Se fijó TMPDIR al tmp_codex de este worktree y se acotaron las órdenes pnpm con timeout de 270 o 280 segundos. Se usó el Docker en 127.0.0.1:5433 y se desactivaron los tests live. El verificador crea y retira su propia base temporal verif_* según herramientas/lib/postgres.mjs.

| Orden o consulta | rc | Resultado |
|---|---:|---|
| pwd, mkdir -p, git status --short, lecturas con cat, head, tail, sed, grep, rg, wc, find y node -p | 0 | Reglas, docs, plan, spec §11, guías Vitest y seguridad de Next, scripts, skills y configuración. Sin coincidencias de G-CLAVES en memoria general |
| pjm brief, pjm search "G-CLAVES", pjm precheck src/expediente/claves/sobre.ts desde el principal | 0 cada una | Sin avisos de precheck ni coincidencias de la tarjeta |
| ls de node_modules y adaptadores inicialmente ausentes, globs compose* y tests/expediente/*test.ts, ls de 01-app/02-guides | 1 o 2 según consulta | Localizados docker-compose.yml, tests anidados y docs/app/guides |
| node -v, pnpm -v, docker ps, node herramientas/pesado.mjs estado | 0 | Node 24.22.2, pnpm 12.8.1, Docker 5433 |
| pnpm install --offline --frozen-lockfile --ignore-scripts | 1 | Faltaba require-from-string en caché |
| cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml y cp -R ../n8nJuridico/node_modules . | 0 | Lockfiles idénticos, copia local y posterior sincronización automática de pnpm |
| psql CREATE DATABASE g_claves_91be62 y SELECT current_database(), current_schema() | 0 | g_claves_91be62, public |
| mkdir -p y cat para crear los tests | 0 | Tres archivos antes del código |
| pnpm test -- tests/expediente/claves | 1 | Rojo esperado, 3 suites sin módulos almacen y sobre, 1059 pruebas previas pasaron |
| mkdir -p y cat para crear los módulos | 0 | Cuatro archivos |
| pnpm test -- tests/expediente | 0 | Primer verde, 1069 pruebas |
| pnpm verificar --sin-mutantes | 0 | Primera verificación, 1069 pruebas |
| pnpm mutar --mutate src/expediente/claves/sobre.ts,src/expediente/claves/almacen.ts,src/expediente/claves/borrado.ts,src/expediente/adaptadores/claves-memoria.ts | 0 | Primera pasada 91,67 % global, almacen.ts 84,62 % insuficiente |
| node para leer mutation.json y apply_patch en tests de almacén y sobre | 0 | Reforzada la limpieza al fallar y la validación del id y longitud |
| GIT_DIR=/nonexistent pnpm test -- tests/expediente | 0 | 56 archivos, 1070 pruebas |
| pnpm mutar --mutate src/expediente/claves/sobre.ts,src/expediente/claves/almacen.ts,src/expediente/claves/borrado.ts,src/expediente/adaptadores/claves-memoria.ts | 0 | 98,61 % global, 71 muertos, 1 superviviente, 42 errores de compilación |
| pnpm test -- tests/expediente | 0 | 56 archivos, 1070 pruebas |
| pnpm verificar --sin-mutantes | 0 | TypeScript, ESLint, cobertura de 1070 pruebas y duplicados superados |
| node sobre coverage/coverage-final.json | 0 | 100 % sentencias, ramas y funciones en los cuatro archivos |
| gitleaks dir --redact --no-banner en src/expediente/claves, src/expediente/adaptadores y tests/expediente/claves | 0 cada una | Sin hallazgos |
| git diff --check, git diff --cached --check y git status -uall --short | 0 | Siete archivos nuevos permitidos sin añadir al índice. El recibo queda ignorado |
| psql DROP DATABASE g_claves_91be62 | 0 | Base propia eliminada |

Resumen de test-final.txt, verificar-final.txt y mutar-final.txt

```text
Test Files  56 passed (56)
     Tests  1070 passed (1070)
Found 1 clones.
All files           |  98.61 |   98.61 |       71 |         0 |          1 |        0 |       42 |
  claves-memoria.ts | 100.00 |  100.00 |       10 |         0 |          0 |        0 |       14 |
  almacen.ts        | 100.00 |  100.00 |       13 |         0 |          0 |        0 |       12 |
  borrado.ts        | 100.00 |  100.00 |       22 |         0 |          0 |        0 |        2 |
  sobre.ts          |  96.30 |   96.30 |       26 |         0 |          1 |        0 |       14 |
```

Siguiente paso: auditoría e integración por el coordinador antes de conectar los adaptadores persistentes.
