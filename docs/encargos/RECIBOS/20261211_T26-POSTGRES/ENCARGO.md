# T26-POSTGRES · La verificación y la CI corren con Postgres real (D27)

Complejidad: media (configuración de verificación y CI; sin cambios de producto)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- D27: el código de base de datos (reserva de gasto de T20, caché, migraciones) se prueba contra **Postgres real** en
  `pnpm verificar` y en la CI, no con dobles. Hoy esos tests usan `test.skipIf(!process.env.DATABASE_URL)` y la
  verificación se ejecuta sin `DATABASE_URL`, así que se saltan y su código queda sin cobertura (T20:
  `src/llm/budget.ts` al 61 %).
- Postgres local: `docker-compose.yml` (servicio `db`, postgres:17, puerto 5433, healthcheck). Se usa el binario
  `docker-compose` (no `docker compose`). `.env.example` tiene la `DATABASE_URL` de desarrollo.
- Verificación: `herramientas/verificar.mjs`, `package.json` (`verificar`, `test:cobertura`, `mutar`),
  `.github/workflows/verificar.yml` y `docs/conocimiento/paginas/ganchos.md` y `calidad.md`.
- Los tests de BD crean esquemas aislados, así que pueden correr en paralelo.

## Lo que hay que hacer

1. **Local**: antes de `test:cobertura` y `mutar`, `pnpm verificar` se asegura de que `db` está levantado y sano
   (`docker-compose up -d db` y espera al healthcheck, con un tope de tiempo). Exporta `DATABASE_URL` (la de
   `.env.example`) a esas etapas. Si Docker no está disponible, **falla** con un mensaje claro («arranca colima») y
   nunca salta los tests.
2. **Sin saltos silenciosos**: con `N8N_VERIFICAR=1` (lo pone `pnpm verificar`), un test de BD sin `DATABASE_URL` falla
   en vez de saltarse. Fuera de la verificación (`pnpm test` en el día a día) se puede seguir saltando.
3. **CI**: el job de verificación declara un servicio `postgres:17` con el mismo usuario, contraseña y base de datos, y
   pasa `DATABASE_URL` y `N8N_VERIFICAR=1`; aplica las migraciones antes de los tests si hace falta.
4. Documenta el requisito (Docker en marcha para hacer push) en `ganchos.md` y `calidad.md`.

## Archivos que puedes tocar

`herramientas/verificar.mjs`, `herramientas/lib/*` (solo para la lógica de arranque y espera, con tests),
`.github/workflows/verificar.yml`, `package.json` (solo los scripts `verificar`, `test:cobertura` y `mutar`),
`vitest.config.ts` (solo si hace falta para el punto 2), `tests/helpers/*` (nuevo, si lo necesitas para el punto 2),
`docs/conocimiento/paginas/ganchos.md`, `docs/conocimiento/paginas/calidad.md`, `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: la lógica de «asegurar db» (sin Docker → error con mensaje; sano → continúa; tope → error) y la
  regla del punto 2, con `node --test` o Vitest.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, `node --test herramientas/lib/*.test.mjs`,
  `actionlint`, `node herramientas/saber.mjs lint`, y `pnpm verificar` si tu sandbox puede (si da EPERM o no puede
  usar Docker, dilo y el coordinador lo repite).
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- RESULTADO.md, con «## Skills usadas», resume cada punto con su test o prueba.
- Solo cambian los archivos permitidos. No toques otros scripts de `package.json`: hay encargos en paralelo que
  añaden los suyos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
