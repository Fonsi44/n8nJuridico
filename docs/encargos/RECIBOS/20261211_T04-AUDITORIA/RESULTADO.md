# T04-AUDITORIA

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills aplicables y comprobar el alcance del worktree.
- `superpowers:brainstorming` para contrastar el diseño ya fijado en el encargo con la Tarea 4, el Review Focus 7 y la spec §5.1–§5.2.
- `superpowers:test-driven-development` para registrar el rojo por módulo ausente antes de implementar y ejecutar después el verde del núcleo.
- `superpowers:systematic-debugging` para diagnosticar el rechazo de pnpm al directorio de dependencias enlazado y el tipo de la captura de la cita bajo `noUncheckedIndexedAccess`.
- `superpowers:requesting-code-review` para cotejar de forma independiente los cambios locales con el contrato de T04. La revisión estática terminó sin hallazgos.
- `superpowers:verification-before-completion` para repetir la puerta completa con los tests que cubren los mutantes detectados.
- `cierre-de-sesion` para comprobar el estado, ejecutar el lint documental y entregar este recibo.

## Bloqueado

Ninguno.

## Cambiado

- `src/core/audit.ts` implementa el auditor por línea, la prioridad de los motivos de retirada y el cálculo de abstención.
- `src/core/vigencia.ts` reutiliza `normalizeText` para reconocer los marcadores de derogación.
- `tests/core/audit.test.ts` cubre el contrato con E1 del art. 9 LAU suministrado en el encargo y evidencias sintéticas para probar los cruces de referencias y los casos límite.
- `tmp_codex/RESULTADO.md` documenta el rojo, el verde y los resultados de la puerta.
- `tmp_codex/salidas/*.txt` conserva las trazas de las búsquedas, las pruebas y la verificación.

## Encontrado

- Se usó «Si esta fuera» en E1. El caso del Review Focus 7 se acepta en una línea con los dos puntos internos de `art. 9` y de la cita.
- La decisión de vigencia compara `fechaVigencia`, conforme al algoritmo del encargo. Para las cifras se busca la expresión literal normalizada sin distinguir mayúsculas. Esa búsqueda admite una coincidencia por sufijo, como `30 días` dentro de `130 días`.
- `pjm search 'auditoría'` devolvió `No matches.` y `pjm precheck src/core/vigencia.ts` terminó sin avisos.
- El lint documental validó 11 páginas y avisó de que `docs/DECISIONES.md` está en 26 de 30 filas.
- `pnpm verificar` genera artefactos de cobertura y un sandbox de Stryker. Se ejecutó en una copia bajo `tmp_codex/salidas/verificacion`, cotejada con los fuentes, las pruebas, las herramientas y la configuración del worktree. El intento inicial con `node_modules` enlazado falló porque pnpm exige un directorio real para el hoist. La copia se instaló usando el mismo almacén local y el mismo lockfile.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | ---: | --- |
| `rg -i 'auditor\|abstenc' docs/` | 0 | Encontró la spec y la Tarea 4. |
| `pjm brief`, `pjm search 'auditoría'`, `pjm precheck src/core/vigencia.ts` desde el repo principal | 0 cada una | Consultas de solo lectura. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | pnpm 12.8.1. |
| `pnpm test tests/core` antes de implementar | 1 | Rojo esperado. Falló la suite del auditor y pasaron los 72 tests existentes. |
| `pnpm test tests/core` tras crear el auditor | 0 | 95 tests en 4 archivos. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas validadas. |
| `pnpm verificar` en la copia con dependencias enlazadas | 1 | pnpm rechazó el enlace como directorio de hoist. |
| `pnpm install --frozen-lockfile --store-dir ../../../.pnpm-store` en la copia | 0 | Dependencias instaladas con el lockfile congelado. |
| `pnpm typecheck` durante el diagnóstico | 2 | TS2345 en la captura indexada. Se corrigió usando la coincidencia completa que `verifyQuote` ya sabe delimitar. |
| `pnpm verificar` en la copia con dependencias instaladas | 0 | Stryker inicial de 94,20 % en `audit.ts` y 96,55 % global. |
| `pnpm verificar` en la copia tras añadir casos de mutación | 0 | 97,10 % en `audit.ts` y 98,03 % global. Se ajustó después el caso de texto pegado al marcador de derogación para discriminar `\S*`. |
| `pnpm test tests/core` final | 0 | 99 tests en 4 archivos, incluidos los tests de vigencia existentes. |
| `pnpm verificar` final en la copia | 0 | Tipos y lint correctos, 122 tests en 6 archivos, cobertura del 100 % en los cinco archivos de producto y 0 clones. Stryker de 97,10 % en `audit.ts` y 98,52 % global, por encima del corte de 85 %. |
| `diff -qr` de `src`, `tests` y `herramientas`, y `cmp` de la configuración | 0 cada una | Coincidencia de la copia final con el worktree. |
| `git diff --check` y `git status --short --untracked-files=all` | 0 cada una | Los tres archivos de código y pruebas autorizados son el único cambio visible en Git. |
| Limpieza de la copia temporal con `shutil.rmtree` | 0 | Las trazas se conservan en `tmp_codex/salidas/`. |

Línea del rojo esperado en `tmp_codex/salidas/rojo.txt`:

```text
Error: Cannot find module '../../src/core/audit' imported from /Users/fonsi/Documents/n8nJuridico-wt-auditoria/tests/core/audit.test.ts
```

Stryker final (`tmp_codex/salidas/verificar-final.txt`) detectó 67 mutantes de `audit.ts` y dejó dos supervivientes equivalentes. El comprobador de tipos descartó 52 mutantes con error en ese archivo.

- `audit.ts`, `some` → `every` al clasificar `too_short`. Hay al menos una fuente y la longitud de los fragmentos se verifica antes de consultar el texto de cada fuente, así que todas las comprobaciones coinciden respecto de `too_short`.
- `audit.ts`, `\s+` → `\s` en la regex de cifras. La línea llega con cada secuencia comprobada de blancos reducida a un espacio por `normalizeText`.
- `vigencia.ts`, `>` → `>=` para `fechaVigencia`. La comparación está dentro de la rama que ya excluyó la igualdad.

Siguiente paso: El coordinador puede auditar e integrar T04.
