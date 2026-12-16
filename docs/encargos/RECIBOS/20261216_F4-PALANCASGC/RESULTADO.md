# F4-PALANCASGC · Captura del plan en G

Base `571f2789`, rama `codex/f4-palancasgc`. Recibo parcial antes de mutar.

## Skills usadas

- `superpowers:test-driven-development` para reproducir #0270 con entorno(), observar el rojo e introducir la comprobación mínima.
- `superpowers:verification-before-completion` para contrastar la sonda, la focal y los controles del repositorio con sus códigos de salida.
- `cierre-de-sesion` para el cierre de Codex en este recibo. La preparación e integración corresponden al coordinador.

## Bloqueado

El proceso de context-mode no pudo escribir en la cola compartida (EPERM). Las órdenes en cola se ejecutan por CLI con salida redirigida a `tmp_codex/salidas/`, analizada con context-mode. Se conservan permisos y variables de la cola.

## Cambiado

- `eval/plan-congelado.ts:111` exige una cadena primitiva con UTF-16 bien formado tras vigente() y antes de retenerla o acreditar su SHA-256.
- `tests/eval/plan-congelado.test.ts` añade 20 casos de rechazo en los dos ordinales y dos controles que ejercitan cuatro secuencias válidas con ambos brazos y un objeto que simula la comprobación nativa.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance y comprobaciones.

## Encontrado

- #0270 reproducido. El transporte aceptaba sustitutos sin pareja y el cálculo SHA-256 por UTF-8 podía confundirlos con el carácter de reemplazo. El rechazo usa el catch y fallar() existentes, que invalidan la sesión y liberan las crudas. Se mantiene el cotejo directo.
- Se usa String.prototype.isWellFormed(), disponible en Node 24.22.2 y en la biblioteca esnext del proyecto. Se comprueba la respuesta literal antes de interpretar el JSON. No se recorta, normaliza ni sustituye texto.
- Los negativos cubren altos y bajos al inicio, en medio y al final, pares del mismo tipo, orden inverso y una respuesta malformada dentro de un plan sintácticamente interpretable. Se comprueban mensaje exacto, llamadas, bloqueo de otra posición y del otro brazo, ausencia de guardados y cierre exacto sin pares ni texto privado.
- Par D800 DC00 y U+FFFD literal se conservan en plan válido y en primer texto que exige reintento. Los controles incluyen espacios y acento descompuesto. Comprueban la huella del plan, los ordinales y SHA-256 de cada respuesta. La sonda sin conectores solo comprueba envíos. El cierre válido se comprueba con entorno() y dependencias ficticias.
- Sin activar palancas, mediciones, proveedores reales ni gasto. Sin cambios en H, en la cola o en las verificaciones.

## Órdenes ejecutadas

Todas las terminales exportaron `COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex"`. Sin .env.local ni enlaces en raíz o web. Tiempos de pared aproximados en segundos, con espera incluida.

- Preparación y lectura (rc 0 por tanda, 0–2 s) con `mkdir -p tmp_codex/salidas`, `test` de entornos, `pwd`, `git status --short --branch`, `git log -1 --oneline`, `node -v`, `pnpm -v`, `command -v`, `ls`, `id`, `pnpm store path`. Consultas con `wc`, `find`, `grep`, `rg`, `sed`, `awk`, `head`, `tail`, `tr`, `paste` y `node -e` sobre reglas, mapa, revisión GB, plan 5, guía local Vitest de Next, skills, fuente, pruebas, configuración y cola. Desde el principal, `pjm search "0238"` y `pjm precheck eval/plan-congelado.ts` (rc 0, <1 s). Sin escrituras de memoria.
- Diagnóstico inicial de dependencias con `ls` y `grep` (rc 1 y 2 por rutas ausentes, <1 s). No había enlaces de dependencias en la raíz y sí almacén local v11. El sondeo de rutas alternativas en zsh no encontró coincidencias.
- Sonda del enunciado con `timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --import tsx --input-type=module` por stdin. Primer intento desde context-mode rc 1, <1 s, EPERM en cola. CLI rc 1, 1 s, faltaba tsx.
- `timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- pnpm install --offline --frozen-lockfile` rc 0, 4 s. Instalación desde el almacén local sin descargas.
- Misma sonda antes del arreglo rc 1, 2 s. Llamadas 2,2,2,2,2.
- Focal con `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/plan-congelado.test.ts tests/eval/par-articulo.test.ts`. Rojo rc 1, 2 s, y repetición tras comprobar también la huella del plan rc 1, 2 s. En ambas 20 fallos esperados por resolución en vez de rechazo, 107 pruebas verdes.
- Misma sonda tras el cambio rc 0, 1 s. Llamadas 1,1,1,2,2. Los cinco cierres sin conectores indican fallo.
- Misma focal tras el cambio rc 0, 1 s, 127/127 en 2 archivos.
- `git diff --stat`, `git diff --numstat`, `git diff --check` y `git diff --cached --check` rc 0, <1 s.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` rc 0, 47 s. Postgres temporal local de verificar.mjs en 127.0.0.1:5433. Pasaron tipos, lint, cobertura y duplicados. 92 archivos, 3037 pruebas superadas, 4 omitidas de 3041. Dos duplicaciones admitidas por el control.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/plan-congelado.ts` rc 124, 280 s con la espera de la cola. Último avance 299/371, descartado íntegramente para el cálculo.
- `timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=commonjs` por stdin con el instrumentador local de Stryker, solo sobre la fuente indicada, rc 0, 92 s. Inventario de 371 mutantes, 43 multilínea, ninguno cruza los cortes.
- Misma orden de mutación por tramos, añadiendo el sufijo a la ruta. `:1-91` rc 0, 55 s, 36/41. `:92-161` rc 1, 66 s, 55/65 (84,62 %). `:162-249` rc 0, 254 s, 76/85. Se conservó cada informe con `cp reports/mutation/mutation.json tmp_codex/salidas/mutacion-INICIO-FIN.json` (rc 0).
- Cotejo inicial con el mismo Node en cola y el instrumentador local, rc 0, 68 s. Fuente e inventario exactos, 167/191 eliminados (87,43 %). En la línea 111 sobrevivió la sustitución del control de tipo por true. La prueba previa con bytes no distinguía el rechazo en la guarda de un error al invocar un método ausente. Se añadió una prueba con un objeto cuyo método no debe ejecutarse. Sin más cambios en la fuente.
- Focal final rc 0, 131 s incluida la espera. 128/128 en dos archivos.
- Verificación tras añadir el caso de objeto, con la misma orden y cola. Dos rc 124 de 280 s, uno durante lint y otro en espera. Tercer intento rc 0 en 83 s. 92 archivos, 3038 pruebas superadas y 4 omitidas de 3042 según Vitest. Las pruebas live se excluyen por configuración con N8N_LIVE=0. Cobertura global de sentencias 99,70 %, ramas 98,74 %, funciones 99,64 % y líneas 99,92 %. Dos duplicaciones fuera de los archivos del encargo.

Siguiente paso: repetir la mutación de la fuente con el último caso y cotejar el inventario.
