# H04-CARRILES · 13 de diciembre de 2026

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables al encargo.
- `superpowers:test-driven-development` para reproducir los fallos antes de cambiar la lógica y repetir las pruebas tras cada tanda.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, las dos ejecuciones de Node, la verificación del producto y el alcance final.
- `cierre-de-sesion` en la parte aplicable a Codex, con documentación, lint y este recibo. Las skills de preparación e integración corresponden al coordinador.

## Bloqueado

Ninguna de las órdenes de aceptación quedó bloqueada. El recorrido con una tarjeta web real queda reservado al coordinador. Probé lanzamiento e integración con repositorios desechables, valores ficticios y dobles locales de Codex, pnpm y verificación. No ejecuté un encargo real ni integré ramas del proyecto.

## Cambiado

- `herramientas/carriles.json` define los seis carriles, las áreas web, los directorios planos y los archivos compartidos.
- `herramientas/codex.mjs` añade la orden carriles, consulta los recibos vivos, lanza con el entorno web y admite lotes solo web sin informe del núcleo.
- `herramientas/lib/codex.mjs` resuelve la propiedad de las rutas, valida la lista, exime auditorías y compone las reglas según los archivos indicados.
- `herramientas/lib/codex.test.mjs` cubre el mapa, el modo web, las colisiones, la CLI y la integración con y sin cambios del núcleo.
- `herramientas/lib/frontera.test.mjs` adapta las copias temporales del lanzador y sus encargos al contrato de carriles.
- `herramientas/verificar.mjs` usa las funciones compartidas de H02.
- `herramientas/lib/verificar.mjs` exporta la preparación del entorno mínimo y la limpieza de variables heredadas sin ejecutar la CLI.
- `docs/conocimiento/paginas/encargos-codex.md` documenta el ciclo y los controles en 59 líneas.
- `tmp_codex/RESULTADO.md` recoge el alcance, las decisiones y las verificaciones.

## Encontrado

- La tabla y las excepciones expresas dejaban 740 de 1.496 rutas sin asignar, entre ellas 700 de `docs/encargos/`. Para evitar conceder permisos implícitos, reservé a coordinación `AGENTS.md`, `.agents/`, `.claude/`, `.codex/`, `docs/GLOSARIO.md`, `docs/PROMPT_inicio.md`, `docs/empresa/`, `docs/encargos/`, `docs/superpowers/`, `web/fixtures/` y `web/public/`. Conviene confirmar esta ampliación del mapa. Incluí en 0 la configuración raíz de Git, graphify, commitlint, Docker Compose y pnpm-workspace. Las rutas nuevas fuera de las reglas siguen dando error.
- Las excepciones concretas tienen prioridad sobre los archivos sueltos y el resto de tests. Una lista cerrada admite rutas relativas entre comillas invertidas o sin ellas, con guiones, comas o saltos de línea. Se rechazan comodines, directorios y segmentos de navegación. La plantilla de ENCARGO no incluye todavía `Carril:` y está fuera del alcance. Hay que añadir la línea al rellenarla.
- Para un reencargo cuenta el último INICIO del worktree registrado en Git que todavía existe. Se excluyen el propio worktree y las auditorías. La CLI usa el identificador real del recibo para la exención. El texto validado es el mismo que se lanza.
- La función de H02 crea el archivo en exclusiva con modo 0600. Se conservan las dos URL y un almacén temporal en el worktree. El lanzador filtra las variables heredadas, retira el fichero antes de preparar el diff y borra el almacén al terminar. No sobrescribe un fichero previo. Se probó incluso sin ignorar el fichero en Git.
- Un lote exclusivamente web sigue pasando por verificar push. Puede faltar el informe del núcleo. En un lote mixto siguen vigentes la exigencia de informe o caché válida y el 85 % por archivo puntuable. H05, los puertos y la calibración quedan fuera del encargo.
- Projectmem confirmó H05 y señaló cambios frecuentes en `herramientas/lib/codex.mjs`. No escribí eventos. La verificación usó el flujo local T67 de Postgres Docker en 127.0.0.1:5433, con base temporal propia. No se usó la base del proyecto ni se invocaron APIs de modelos o servicios del producto.
- Faltaban las dependencias en este worktree. Comparé el manifiesto y lockfile con el principal y copié sus dependencias localmente. En la primera verificación pnpm detectó que no podía enlazar el almacén y descargó automáticamente 643 paquetes del registro. La pasada final fue con `npm_config_offline=true`. Retiré la copia local de dependencias y dejé la cobertura y el estado de TypeScript bajo `tmp_codex/`.
- El lint avisa de los topes de CLAUDE y DECISIONES. jscpd informa de un clon de siete líneas entre `src/cache/migrate.ts` y `src/indice/cargar.ts`, ambos fuera de este cambio. No ejecuté Stryker global ni se midió una puntuación nueva de mutación.

## Órdenes ejecutadas

Se usó `TMPDIR="$PWD/tmp_codex"` y límites de hasta 275 s por orden. Las salidas de prueba están en `tmp_codex/salidas/`. Las operaciones Git de las pruebas se limitaron a sus repositorios desechables.

| Orden o tanda | rc | Resultado |
|---|---:|---|
| `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git ls-files` | 0 | Worktree inicialmente limpio. |
| Lectura con `rg`, `head`, `tail`, `grep`, `sed`, `wc` de instrucciones, plan, D28, documentación, fuentes y pruebas | 0 | Guía Next de variables de entorno leída en el principal. El sondeo local de node_modules y web/node_modules dio 1 por ausencia. |
| `pjm brief`, `pjm search carriles`, `pjm precheck herramientas/lib/codex.mjs` desde el principal | 0 cada una | Los dos últimos dieron 2 al pasar los argumentos juntos en el primer bucle de zsh. Repetidos por separado a 0. |
| `node -v`, `pnpm --version`, `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps -q db` | 0 | Node 24.22.2, pnpm 12.8.1 y contenedor local presente. |
| `node --test --test-name-pattern='D28\|D33\|carriles\|reserva planos\|reglas web\|tres variables\|sin mutation' herramientas/lib/codex.test.mjs` | 1 | Rojo en 18 de 19. Se aceptaban encargos inválidos y colisiones, faltaban mapa y entorno web y se exigía el informe en el lote web. El control mixto ya fallaba cerrado. |
| `node --test --test-name-pattern='CLI carriles' herramientas/lib/codex.test.mjs` | 1 | La orden no existía. |
| `node --check herramientas/lib/codex.mjs` y `node --test --test-name-pattern='D28\|D33\|rutas por asignar\|reglas web' herramientas/lib/codex.test.mjs` | 0 | 15 de 15. |
| `node --test herramientas/lib/{codex,frontera,verificar,verificar-producto,auditoria}.test.mjs` | 0 | 86 de 86. |
| `node herramientas/codex.mjs carriles` | 1 | Primera pasada con 740 rutas sin dueño, detalle en mapa.txt. |
| `node --test --test-name-pattern='tres variables\|rutas por asignar' herramientas/lib/codex.test.mjs` | 1 | Dos rojos por las rutas sin regla y el entorno heredado y visible en el diff de la prueba sin gitignore. |
| `node --test --test-name-pattern='tres variables\|rutas por asignar\|push escribe' herramientas/lib/{codex,frontera}.test.mjs` | 0 | Tres de tres tras reservar rutas y retirar el fichero antes de git add. |
| `cmp` de package.json y pnpm-lock.yaml, `cp -R` de dependencias, `ln -s`, `unlink` y `mv` de la copia local | 0 | Se retiró el enlace temporal antes de verificar. |
| `node --test herramientas/lib/*.test.mjs` | 0 | 237 de 237 en ambas pasadas. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 0 | 237 de 237 en ambas pasadas. |
| `node herramientas/saber.mjs lint` | 0 | 19 páginas en ambas pasadas. |
| `pnpm verificar --sin-mutantes` | 0 | Dos pasadas con typecheck, lint, cobertura y duplicados. |
| `node herramientas/codex.mjs carriles` | 0 | Dos pasadas finales sin incidencias. |
| `git ls-files -z` y `node --input-type=module` con comprobarCarriles añadiendo el mapa aún sin indexar | 0 | 1.497 rutas y cero errores. |
| `mv` de artefactos generados a tmp_codex y retirada de la copia propia de node_modules | 0 | Sin dependencias ni cobertura nuevas en la raíz. |
| `git diff --check`, `git status --short`, `git ls-files --others --exclude-standard` y `wc -l docs/conocimiento/paginas/encargos-codex.md` | 0 | Siete archivos versionados modificados y un mapa nuevo, todos permitidos. 59 líneas. Sin commit. |

### Salida final resumida

```text
node --test herramientas/lib/*.test.mjs
ℹ tests 237
ℹ pass 237
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0

GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs
ℹ tests 237
ℹ pass 237
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0

node herramientas/saber.mjs lint
aviso: CLAUDE.md: 40/40 pasa del 80 % del tope
aviso: docs/DECISIONES.md: 30/30 pasa del 80 % del tope
ok: 19 páginas

pnpm verificar --sin-mutantes
$ tsc --noEmit
$ eslint --max-warnings 0
 Test Files  49 passed (49)
      Tests  1022 passed (1022)
All files          |   99.69 |    98.17 |   99.68 |   99.95 |
Found 1 clones.

node herramientas/codex.mjs carriles
1496 rutas, 0 sin asignación única
```

Siguiente paso: el coordinador revisa las reservas adicionales, repite carriles en el repositorio principal y pasa una tarjeta web real por comprobar, lanzar e integrar.
