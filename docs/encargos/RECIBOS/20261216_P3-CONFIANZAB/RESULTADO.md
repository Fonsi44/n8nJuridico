# P3-CONFIANZAB · #0083

## Skills usadas

- `superpowers:test-driven-development`. Primero se reprodujo el marcado incorrecto con el componente real en Vitest. Después se cambió el componente y se amplió la prueba a las dos presentaciones.
- `superpowers:verification-before-completion`. Se cotejaron las pruebas, el análisis estático, la compilación, el descubrimiento de Playwright y el informe de mutación por archivo.

## Bloqueado

- Playwright descubrió las 12 pruebas de `confianza.spec.ts`, incluidas las dos nuevas a 1440 y 390 px. La cola compartida devolvió `EPERM` al abrir su ticket y el recorrido quedó sin iniciar. La comprobación de visibilidad, subrayado, apertura, Escape, cierre al seleccionar y retorno del foco queda para la ventana coordinada.
- El contraste previo documentó que VoiceOver estaba inactivo. En este encargo tampoco se pudo hacer el contraste con lector de pantalla. `pgrep -x VoiceOver` no encontró un proceso activo.

## Cambiado

- `web/componentes/Navegacion.tsx` · Calcula el marcado común de ambos menús a partir del pathname y el destino del enlace.
- `web/app/publica.css` · Selecciona `data-seccion-activa` para el subrayado y el peso visual del menú público.
- `web/pruebas/publica-metodo.test.tsx` · Reproduce #0083 y cubre las rutas exactas, las subrutas, los prefijos parecidos y el ancla en las dos presentaciones.
- `web/recorridos/confianza.spec.ts` · Añade la comprobación de navegación pública a 1440 y 390 px en `/metodo` y `/metodo/confianza`, con verificación del foco y cierre del diálogo compacto.
- `tmp_codex/RESULTADO.md` · Registra los cambios, la evidencia y el recorrido pendiente.

## Encontrado

- En rojo, el enlace a `/metodo` devolvió `"page"` desde `/metodo/confianza`, donde se esperaba `null`. El recibo anterior confirmó ese mismo resultado en las dos presentaciones de Chrome.
- La coincidencia exacta marca la página. La coincidencia exacta o seguida del separador `/` marca la sección visual. `usePathname()` excluye el fragmento, por lo que `/#expedientes` conserva su destino y queda fuera de ambas marcas. El cálculo depende solo del pathname y del destino.
- El registro de memoria confirma la integración del primer corte en `48b0b91` y el seguimiento independiente de #0084.
- La instalación en el worktree falló por DNS. Se copiaron las dependencias ya instaladas del repositorio principal y se desactivó la reinstalación automática de pnpm mediante `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` para las comprobaciones posteriores. La cola local del worktree permitió compilar y medir mutación pese al `EPERM` de la compartida.
- La pasada final alcanzó el 95,24 % en `Navegacion.tsx`. El superviviente vacía la etiqueta «Precios». La prueba cubre su destino y su marcado. El informe JSON quedó en `tmp_codex/artefactos-web/reports/mutation/mutation.json`.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| Lectura de AGENTS.md, docs/README.md, Plan 8 fase 3, recibo, guías Next sobre `usePathname` y `Link` y las dos skills | 0 en las lecturas | Contexto de #0083, contraste previo y contrato de Next revisados. |
| `pjm search '#0083'` desde el repositorio principal | 0 | Memoria consultada en solo lectura. |
| `pnpm -C web install --frozen-lockfile --store-dir "$TMPDIR/pnpm-store"` | 1 | DNS del registro npm no disponible. |
| `cp -cRP …/n8nJuridico/web/node_modules web/node_modules` | 0 | Dependencias copiadas al worktree. |
| `pnpm -C web test pruebas/publica-metodo.test.tsx` con la verificación automática de dependencias activa | Sin código del hijo | La herramienta agotó el límite de 20 s mientras pnpm intentaba reinstalar dependencias y fallaba el DNS. |
| `cd web && ./node_modules/.bin/vitest run pruebas/publica-metodo.test.tsx` antes de cambiar el componente | 1 | Primer intento con un doble que no era configurable. Corregido el doble, el rojo esperado fue `"page"` frente a `null`. `rojo-vitest.txt`. |
| `GIT_DIR=/nonexistent pnpm -C web test pruebas/publica-metodo.test.tsx` | 0 | 16/16. `verde-pnpm.txt`. |
| `pnpm -C web lint` | 0 | Sin diagnósticos. `lint-pnpm.txt`. |
| `cd web && ./node_modules/.bin/tsc --noEmit --incremental false` | 0 | Sin diagnósticos. `typecheck.txt`. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- … next build` | 1 en dos intentos | `EPERM` con la cola compartida y bloqueo de otra compilación propia en el primer intento local. |
| `node herramientas/pesado.mjs ejecutar --max-min 3 -- pnpm -C web build` con cola temporaria del worktree | 0 | Compilación completa. `build-pnpm.txt`. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web e2e confianza.spec.ts` | 1 | La cola compartida devolvió `EPERM` antes de lanzar Playwright. `e2e.txt`. |
| `cd web && GIT_DIR=/nonexistent ./node_modules/.bin/playwright test confianza.spec.ts --list` | 0 | 12 pruebas descubiertas. `e2e-lista.txt`. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --max-min 4 -- … stryker run --mutate componentes/Navegacion.tsx --tempDirName ../tmp_codex/stryker` con cola temporaria | 0 | Primera pasada al 100 %, con 12 eliminados, 9 agotados y 7 errores de compilación excluidos. Se repitió con dos procesos y un plazo mayor para eliminar el efecto de los agotados. `mutar-local.txt`. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo --max-min 4 -- pnpm -C web mutar --mutate componentes/Navegacion.tsx --tempDirName ../tmp_codex/stryker --concurrency 2 --timeoutMS 20000` con cola temporaria | 0 | 95,24 %, 20 eliminados, 1 superviviente, 0 agotados, 0 sin cobertura y 7 errores de compilación excluidos. `mutar-pnpm.txt`. |
| `mv web/node_modules web/.next web/next-env.d.ts web/reports .pnpm-store tmp_codex/artefactos-web` | 0 | Artefactos generados recogidos en `tmp_codex/`. |
| `git diff --check` | 0 | Sin incidencias de formato del diff. |

Siguiente paso: En la ventana coordinada, ejecutar `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e confianza.spec.ts` y revisar ambos menús con lector de pantalla si está disponible.
