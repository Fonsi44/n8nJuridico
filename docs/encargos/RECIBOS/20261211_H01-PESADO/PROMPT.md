# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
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

# H01-PESADO · Cola de trabajos pesados con el máximo de potencia y un 15 % libre

Complejidad: alta (concurrencia entre procesos, medición del sistema, supervisión de procesos hijos y huérfanos)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Orden del propietario: todo lo que consume CPU y memoria (tests, Stryker, `pnpm verificar`, push, encargos)
  se ejecuta a la máxima potencia **dejando libre un 15 % de CPU y de memoria**, y los trabajos que se acumulan
  esperan en una **cola** y se ejecutan por orden.
- Modelo de corpushonduras ya estudiado: lee **entera** `docs/conocimiento/paginas/cola-pesados.md`, donde están
  lo que se porta, lo que no y las trampas. Código original de referencia (solo lectura):
  `/Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/contexto_aux/pesados.py`.
- Las herramientas de este repo están en Node sin dependencias (D13): la lógica pura va en
  `herramientas/lib/*.mjs` con tests `node --test`, y la CLI en `herramientas/*.mjs`. El `--help` es el comentario
  de cabecera (`herramientas/lib/ayuda.mjs`). Mira como ejemplo `herramientas/codex.mjs` y `herramientas/lib/codex.mjs`.
- Salidas reales de esta máquina (macOS, 6 núcleos de rendimiento + 12 de eficiencia, 24 GB), tomadas por el
  coordinador el 2026-12-11. Úsalas como fixtures:
  - `sysctl -n hw.perflevel0.logicalcpu` → `6`; `sysctl -n hw.perflevel1.logicalcpu` → `12`;
    `sysctl -n hw.memsize` → `25769803776`.
  - `memory_pressure` contiene la línea `System-wide memory free percentage: 71%`.
  - `top -l 2 -s 1 -n 0` contiene la línea `CPU usage: 12.50% user, 11.79% sys, 75.70% idle `.
    La primera muestra de `top` no vale: usa solo las siguientes.
  - `vm_stat` empieza por `Mach Virtual Memory Statistics: (page size of 16384 bytes)` y `Pages free: 8383.`.
- Sin red ni dependencias nuevas.

## Lo que hay que hacer

1. **`herramientas/lib/pesado.mjs`** (puro, todo inyectable):
   - `parsearTop(texto)` → el mínimo `% idle` de las muestras 2.ª y siguientes, o `null`.
   - `parsearMemoryPressure(texto)` → el porcentaje libre o `null`.
   - `parsearVmStat(texto, memTotalBytes)` → % libre (páginas free + speculative) o `null`.
   - `hayMargen({ cpuLibre, memLibre, exclusivo }, minimo = 15)`:
     - true si las dos mediciones existen y son ≥ `minimo`;
     - sin alguna medición, solo deja arrancar a un trabajo `exclusivo`.
   - `procesosOptimos({ nucleos, memLibreMB, costeMB = 1024, reservaMB })` →
     `max(1, min(floor(nucleos × 0,85), floor((memLibreMB − reservaMB) / costeMB)))`. Con esto queda libre el 15 %
     de la CPU; `reservaMB` es el 15 % de la memoria total.
   - `decidirEstancado({ ahora, inicio, ultimaActividad, estancadoMin, maxMin })` → `null | 'estancado' | 'tope'`.
   - Cola FIFO con un archivo por ticket:
     - `siguienteTicket(nombres)`;
     - `esMiTurno(miTicket, tickets, pidVivo)`: los tickets de pid muerto se ignoran;
     - un compartido corre a la vez que otros compartidos si hay margen; un exclusivo espera a estar solo.
2. **`herramientas/pesado.mjs`** (CLI):
   - `node herramientas/pesado.mjs ejecutar [--exclusivo] [--max-min N] [--estancado-min N] [--sin-estancado] -- <orden…>`:
     1. Toma un ticket en `~/.cache/n8njuridico/pesado/` (directorio y archivos atómicos con `fs.openSync(..., 'wx')`).
     2. Espera su turno y margen, sondeando cada 2 s, con 10 s de gracia entre arranques.
     3. Exporta `N8N_PESADO_PROCESOS=<procesosOptimos>` y `N8N_PESADO_TITULAR=1`. Un hijo que ya lleva
        `N8N_PESADO_TITULAR` no hace cola: ejecuta directamente.
     4. Lanza la orden en un grupo propio (`spawn` con `detached: true`), reenviando stdout y stderr.
     5. Vigila cada 5 s la CPU del grupo (`ps -ax -o pgid,time`) y los bytes de salida. Si se pasa del tope, envía
        SIGTERM, espera 10 s, envía SIGKILL y sale con 124.
     6. Al terminar, borra su ticket y devuelve el código de la orden. Ctrl-C también borra el ticket.
     7. Valores por defecto: 20 min de estancado y 90 min de tope.
   - `node herramientas/pesado.mjs estado` → tickets en cola, trabajo en curso, CPU y memoria libres y
     `procesosOptimos` actuales.
   - Mediciones con `LC_ALL=C` y plazos (`top` 5 s; el resto, 2 s).
3. **Engancharlo** (lo que hoy consume potencia):
   - `package.json`: `test:cobertura`, `mutar` y `verificar` pasan por `node herramientas/pesado.mjs ejecutar -- …`.
   - Stryker usa `--concurrency $N8N_PESADO_PROCESOS`; Vitest, `--maxWorkers=$N8N_PESADO_PROCESOS`. Mantén los
     scripts portables: el valor llega del entorno y, si falta, cada herramienta usa el suyo por defecto.
   - `lefthook.yml`: el `pre-push` y el `pre-commit` envuelven `verificar.mjs` con `pesado.mjs ejecutar`.
   - `herramientas/codex.mjs lanzar` se ejecuta en la cola con `--sin-estancado --max-min 60` (espera a la API).
4. **Documentar**:
   - Reescribe `docs/conocimiento/paginas/cola-pesados.md` para que describa lo implementado aquí (≤ 60 líneas;
     sin «sustituye a» ni tachados).
   - Añade la orden a `docs/conocimiento/paginas/ganchos.md` si la usan los ganchos.

## Archivos que puedes tocar

`herramientas/lib/pesado.mjs`, `herramientas/lib/pesado.test.mjs`, `herramientas/pesado.mjs`, `herramientas/codex.mjs`,
`package.json`, `lefthook.yml`, `docs/conocimiento/paginas/cola-pesados.md`, `docs/conocimiento/paginas/ganchos.md`,
`docs/conocimiento/indice.md` (solo con `node herramientas/saber.mjs indice`), `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

En `herramientas/lib/pesado.test.mjs`, primero en rojo y con las salidas reales de arriba:
- Parseo correcto, salidas vacías o truncadas → `null`, y la primera muestra de `top` ignorada.
- Margen con 14, 15 y 16 %; sin medición, compartido no y exclusivo sí.
- `procesosOptimos`: con 18 núcleos y mucha memoria → 15; con poca memoria → lo que cabe; nunca menos de 1.
- Estancado en el límite, tope y actividad que reinicia el contador.
- Orden FIFO, tickets de pid muerto ignorados y exclusivo frente a compartidos.

Prueba real, con su salida en RESULTADO.md: dos `node herramientas/pesado.mjs ejecutar --exclusivo -- sleep 3` lanzados a
la vez terminan uno detrás de otro (unos 6 s o más), y `estado` los muestra en cola.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar` (que ahora pasa por la cola). En el worktree puedes ejecutarlo tal cual: `coverage/` y
  `.stryker-tmp/` están en `.gitignore`. No hace falta copiar el repo.

## Aceptación

- Las órdenes de «## Tests» salen a 0. RESULTADO.md, con «## Skills usadas», resume su salida y la de la prueba real.
- Solo cambian los archivos permitidos. Los tests no tocan `~/.cache` (la ruta de la cola es inyectable).
- Sin dependencias nuevas. Cada función tiene complejidad ≤ 10, aunque `herramientas/` no pase por ESLint.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
