# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F1-FUTURAS · Hacer ejecutable la carga histórica y comprobar una norma íntegramente futura

Complejidad: media (prueba de integración entre carga histórica y consulta por fecha)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:38-39,45-52`, D5 y D7 en `docs/DECISIONES.md:12-13`. La spec `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:97` exige elegir la versión a fecha. Las 68 normas son el antecedente de #0013 (`docs/empresa/plan-de-empresa.md:351`), no un recuento actual.
- `rg -i 'F1-FUTURAS|#0013' docs/` y `pjm search "futuras"` (sin coincidencias en pjm). Lee `docs/conocimiento/paginas/trampas-encargos.md`. `src/indice/trozos.ts:159-173` ya recorre todas las versiones. `src/indice/cargar-versiones.ts:8-38` usa ese modo. `tests/indice/cargar-versiones.db.test.ts:37-54` prueba un bloque futuro junto a otro vigente. `tests/indice/proveedor.db.test.ts:20-45` inserta trozos a mano. Falta unir ambos recorridos para una norma sin ningún bloque vigente.
- No bloquea: el inventario real de #0013 es F0-CONSOLIDACION (plan 5:38-39), del coordinador; no lo hagas.
- El coordinador añadirá `indice:cargar-versiones` a `package.json` al integrar. No edites ese archivo.

## Lo que hay que hacer

1. Añade un caso `conBase` al test de carga con el pool aislado de `tests/indice/copia.ts:12-34`. En el esquema de prueba conserva el documento fresco de `lau` y sustituye sus bloques por un único artículo `a1` con posición 1, título «Artículo 1», publicación 2026-01-01 y dos versiones desordenadas con el mismo `idNorma`. Usa «Garantía inicial» desde 2099-01-01 y «Garantía revisada» desde 2100-01-01. Fechas y textos sintéticos, sin atribución jurídica.
2. Antes de cargar, comprueba que `buscarEnIndice(pool, {texto:'garantia', fecha:'2099-01-01', limite:1})` sobre la tabla histórica vacía da `SourceUnavailableError` 503 (`src/indice/proveedor.ts:33-36`). Ejecuta `cargar(pool)` y comprueba que resuelve sin fallo con los demás bloques borrados y que `SELECT count(*) FROM boe_trozos WHERE block_id='a1'` da 0. Captura sus filas para comparar después. Ejecuta `cargarIndiceVersiones(pool)` y espera dos partes en total, una por versión. No insertes trozos a mano.
3. Comprueba en SQL las dos filas para `lau.id`, sus fechas, id y huella según `tests/indice/cargar-versiones.db.test.ts:48-58`. Con el proveedor real exige `resultados: []` a 2098-12-31, solo la inicial a 2099-01-01 y 2099-12-31 y solo la revisada a 2100-01-01. Verifica pasaje, bloque, versión, marca y extremos [desde, hasta), con fin nulo en la última. Repite la carga y compara filas e índice del chat sin cambios.
4. Escribe primero el test de ejecución directa siguiendo `tests/indice/cargar.db.test.ts:47-67`. En `src/indice/cargar-versiones.ts` incorpora `main():Promise<void>` y la guarda de ejecución directa de `src/indice/cargar.ts:52-61`. Sin `DATABASE_URL` lanza `Falta DATABASE_URL` antes de abrir el pool. Con ella crea `pg.Pool`, invoca `cargarIndiceVersiones(pool)`, imprime `Trozos históricos cargados:` y el total, y ejecuta `await pool.end()` en finally. Importar sin ejecución directa no carga ni conecta.
5. Si el recorrido descubre un fallo de producto fuera de los archivos permitidos, deja el caso mínimo y el rojo exacto en RESULTADO, marca el bloqueo y no amplíes alcance.

## Comprobación previa

- En `6e29c79` ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {crearTrozador}=require("./src/indice/trozos.ts");const b={normaId:"N",blockId:"a1",tituloNorma:"Norma",tituloBloque:"Artículo 1",derogada:false,versions:[{idNorma:"N",fechaPublicacion:"2026-01-01",fechaVigencia:"2099-01-01",text:"Garantía futura"}]}; for(const m of ["fecha","todas"]) console.log(m,crearTrozador("2026-12-13",m)(b).map(t=>[t.vigenteDesde,t.vigenteHasta]))'`. Salió `fecha []` y `todas [ [ '2099-01-01', null ] ]`. No aplica exigir rojo de producción al documentar una prestación ya presente. El control previo de tabla vacía distingue la falta de carga de una búsqueda sin coincidencias.

- En `4421916` ejecuté `rg -n 'main|process.argv' src/indice/cargar-versiones.ts`, rc 1. `rg -n 'cargarIndiceVersiones|buscarEnIndice' src app eval web/lib` solo encontró las definiciones. El rojo de la entrada directa es la ausencia de error sin URL al importar como programa principal.

## Archivos que puedes tocar

`src/indice/cargar-versiones.ts`, `tests/indice/cargar-versiones.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Con la base temporal de la regla 8f activa ejecuta `GIT_DIR=/nonexistent pnpm test -- tests/indice/cargar-versiones.db.test.ts tests/indice/proveedor.db.test.ts tests/indice/trozos.test.ts` y `pnpm verificar --sin-mutantes`. Registra pruebas ejecutadas y omitidas. Prueba la importación pasiva, falta de URL, carga directa repetida, salida, cierre al fallar y restauración de argv y entorno. Ejecuta `pnpm mutar --mutate src/indice/cargar-versiones.ts` y exige ≥ 85 % (regla 8g).

## Aceptación

- Todas las órdenes a 0 y caso nuevo ejecutado en Postgres. Fechas de aplicación comprobadas en la búsqueda real, sin adelantar la vigencia, sin cambiar chat, contrato ni producción. Solo los archivos permitidos. Ninguna llamada a APIs.

- RESULTADO dirá que antes del cambio nadie fuera de tests llama a `cargarIndiceVersiones` ni a `buscarEnIndice`, y que `boe_trozos` sigue sin esas normas por diseño (plan 5:47-49). El coordinador debe conectar la ejecución diaria de `indice:cargar-versiones` al proceso de sincronización del BOE tras una copia correcta. No la programes aquí.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
