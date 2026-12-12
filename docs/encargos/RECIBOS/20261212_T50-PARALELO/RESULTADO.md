# T50-PARALELO

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las skills del encargo.
- `superpowers:brainstorming` para contrastar el alcance y fijar dónde reservar el cupo con el contrato dado por el coordinador.
- `superpowers:test-driven-development` para reproducir los cuatro fallos antes de cambiar producción.
- `superpowers:systematic-debugging` para identificar el fallo de resolución de `fast-check` en la suite completa.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, el alcance del diff y las salidas finales.
- `cierre-de-sesion` para documentar las comprobaciones y entregar este recibo al coordinador.

## Bloqueado

Las dos órdenes de suite sin precarga devuelven 1 en este checkout porque falta `node_modules/fast-check`. Ambas se completaron a 0 resolviendo únicamente `fast-check` 4.11.0, fijado por el lockfile, desde la instalación existente en el repo principal con una precarga local de Node. La precarga no modificó archivos ni la resolución del resto de dependencias.

## Cambiado

- `herramientas/lib/pesado.mjs` aplica el margen del 15 % y calcula el cupo descontando los procesos asignados.
- `herramientas/lib/pesado.test.mjs` comprueba el cálculo, las admisiones concurrentes, la espera por cupo, los scripts compartidos y la herencia de 13 procesos.
- `herramientas/pesado.mjs` publica el cupo en el ticket antes de lanzar el hijo y recalcula con los tickets vivos tras medir los recursos.
- `package.json` retira `--exclusivo` de cinco scripts de suite, verificación y mutación.
- `docs/conocimiento/paginas/encargos-codex.md` documenta los tres límites de admisión, el turno manual y la herencia de cupo.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones.
- `tmp_codex/salidas/*.txt` conserva las salidas del rojo, el verde, el lint y las consultas de projectmem.

## Encontrado

- La espera fija de diez segundos entre arranques daba tiempo a que la carga apareciera en el muestreo. La reserva anticipada cubre ese desfase para el cupo de CPU y permite que otro ticket entre en cuanto la medición y el cupo lo permitan.
- Un ticket vivo de una versión anterior carece de cupo publicado. Se trata como ocupación de todo el cupo hasta que termine. Si falta una de las mediciones, la cola espera también cuando se solicitó exclusividad manual.
- La integración usa procesos de prueba y medidas simuladas para comprobar que la cola guarda y comparte el cupo. Los dos primeros titulares reciben 8 y 6 procesos. El tercero toma el último proceso disponible y el cuarto espera hasta que se libera el cupo. Se comprueba aparte la herencia de 13 procesos.
- La primera redacción de la página excedía el tope de líneas de `saber`. La sección de recursos se compactó y el lint posterior salió a 0.
- `pjm search "cola pesado exclusividad"` no devolvió coincidencias. La aceptación se comprobó contra el código de este worktree.
- Stryker y `pnpm verificar` quedaron fuera de la ejecución, según el encargo.

## Órdenes ejecutadas

Las comprobaciones de Node usaron `TMPDIR="$PWD/tmp_codex"`. El repo principal se consultó en lectura.

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm brief` desde el repo principal | 0 | `tmp_codex/salidas/pjm-brief.txt` |
| `pjm search "cola pesado exclusividad"` desde el repo principal | 0 | `No matches.` |
| `pjm precheck herramientas/pesado.mjs` desde el repo principal | 0 | `tmp_codex/salidas/pjm-precheck.txt` |
| `node --test herramientas/lib/pesado.test.mjs` antes de cambiar producción | 1 | `tests 12 / pass 8 / fail 4`. 25 % bloqueado, cupo 6 frente a 4, ticket Stryker exclusivo y script `test` con `--exclusivo`. `t50-rojo.txt`. |
| `node --test herramientas/lib/pesado.test.mjs` tras el cambio | 0 | `tests 12 / pass 12 / fail 0`. `t50-verde-focal.txt`. |
| `node --test herramientas/lib/*.test.mjs` sin precarga | 1 | `pass 172 / fail 2`. `ERR_MODULE_NOT_FOUND` para `fast-check` en `ganchos.test.mjs` y `mutantes.test.mjs`. `t50-tests.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` sin precarga | 1 | `pass 172 / fail 2`, mismo error. `t50-tests-sin-git.txt`. |
| `node -p 'require("/Users/fonsi/Documents/n8nJuridico/node_modules/fast-check/package.json").version'` | 0 | `4.11.0`, coincide con el lockfile. |
| `node --test herramientas/lib/*.test.mjs` con la precarga indicada abajo | 0 | `tests 194 / pass 194 / fail 0`. `t50-tests-dep.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` con la misma precarga | 0 | `tests 194 / pass 194 / fail 0`. `t50-tests-dep-sin-git.txt`. |
| `node herramientas/saber.mjs lint` antes de compactar la página | 1 | `TAMAÑO máximo 60 líneas y 6144 bytes`. `t50-lint-tope.txt`. |
| `node herramientas/saber.mjs lint` final | 0 | `ok: 17 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). `t50-lint.txt`. |
| `git diff --check` y `git status --short` | 0 | Diff sin errores de espacios y cinco archivos versionados modificados, todos permitidos. |

Precarga reproducible para las dos órdenes de suite:

```sh
export TMPDIR="$PWD/tmp_codex"
precarga=$(node --input-type=module -e '
  const codigo = `
    import { registerHooks } from "node:module";
    registerHooks({ resolve(especificador, contexto, siguiente) {
      if (especificador !== "fast-check") return siguiente(especificador, contexto);
      return siguiente(especificador, { ...contexto, parentURL: "file:///Users/fonsi/Documents/n8nJuridico/package.json" });
    } });
  `;
  console.log("data:text/javascript," + encodeURIComponent(codigo));
')
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--import=$precarga"
```

Siguiente paso: el coordinador audita el diff y decide la integración.
