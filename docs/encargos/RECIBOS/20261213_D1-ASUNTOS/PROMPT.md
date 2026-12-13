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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# D1-ASUNTOS · Ficha completa del asunto en una tabla propia

Complejidad: alta (modelo de datos del despacho con datos personales cifrados; componente nuevo)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta D1-ASUNTOS del Plan 6 (`docs/superpowers/plans/2026-12-13-despacho.md:46-47`): completar la ficha del asunto
  (partes, órgano, procedimiento, cuantía, fechas por cuestión, cronología); la conexión al motor la hará G-WEB-MIGRACION.
- Hoy `expedientes` solo tiene `nombre`, `compartido`, `creado` (`web/migraciones/002_expedientes.sql:10-17`); las fichas
  de clientes van cifradas (`018_clientes.sql`); la cronología parcial está en `actividad` (`lib/expedientes/lectura.ts`).
  La ficha visible es `componentes/expedientes/Asunto.tsx` (274 líneas, sin pruebas): **no se toca**.
- Decisiones del coordinador:
  - **Partes:** intervinientes con su papel (`cliente`, `contrario`, `procurador`, `perito`, `otro`) y nombre, cifrados
    como los clientes (mismo mecanismo de `018`); un cliente existente puede enlazarse como parte.
  - **Órgano, procedimiento y cuantía:** texto corto validado y cuantía en céntimos (entero).
  - **Fechas por cuestión:** lista de cuestiones del asunto, cada una con su fecha jurídica (la que determina la norma:
    celebración, hecho causante, demanda…) y su fundamento breve (spec del motor §6.8).
  - **Cronología:** la que ya da `actividad`, más las fechas de las cuestiones, ordenada.
  - Todo en tablas propias (`022_c_ficha_asunto.sql`), no en el almacén que retirará G-WEB-MIGRACION; permisos por
    asunto como hoy (`lib/expedientes/permisos.ts`).
- Regla del propietario: todo archivo de la web tocado sale al 85 % de mutación (H13). `contrato.ts` y `lectura.ts` se
  tocan: súbelos al 85 % en este encargo. Las páginas `.tsx` de `app/` no se mutan; los componentes sí.
- Migración: la nueva es `web/migraciones/022_c_ficha_asunto.sql` (el coordinador renumera si otro carril toma la 022).

## Lo que hay que hacer

1. Migración 022 con las tablas de la ficha.
2. `web/lib/expedientes/ficha.ts` (leer y guardar la ficha con permisos), cambios en `contrato.ts` y `lectura.ts`.
3. `web/app/api/expedientes/[id]/ficha/route.ts` (GET y PUT) y `web/componentes/expedientes/FichaAsunto.tsx`, montada
   desde `web/app/expedientes/[id]/page.tsx`.
4. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: no existe ficha ampliada ni sus tablas.

## Archivos que puedes tocar

`web/migraciones/022_c_ficha_asunto.sql`, `web/lib/expedientes/ficha.ts`, `web/lib/expedientes/contrato.ts`,
`web/lib/expedientes/lectura.ts`, `web/app/api/expedientes/[id]/ficha/route.ts`,
`web/componentes/expedientes/FichaAsunto.tsx`, `web/app/expedientes/[id]/page.tsx`, `web/pruebas/expedientes-ficha.test.ts`,
`web/pruebas/expedientes-ficha.test.tsx`, `tmp_codex/RESULTADO.md`.

## Tests

- Guardar y leer la ficha completa; un usuario sin acceso al asunto no la lee ni la cambia; los nombres de las partes
  se guardan cifrados (no aparecen en claro en la base); cuantía negativa, papel desconocido o fecha no ISO se rechazan;
  la cronología ordena actividad y cuestiones; el componente muestra y edita la ficha (jsdom, patrón de
  `web/pruebas/inicio.test.tsx`); regresión de `agenda`, `citas`, `clientes` y `listas`.
- Órdenes, a 0 y pegadas: `node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`,
  `pnpm -C web lint` y `pnpm -C web mutar --mutate 'lib/expedientes/ficha.ts,lib/expedientes/contrato.ts,lib/expedientes/lectura.ts,app/api/expedientes/[id]/ficha/route.ts,componentes/expedientes/FichaAsunto.tsx'`
  con cada archivo ≥ 85 % (si Stryker trata `[id]` como patrón, dilo y usa la forma que funcione).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `Asunto.tsx` sin cambios. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
