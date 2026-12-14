---
titulo: Cola FIFO de trabajos pesados con margen del 15 %
fuentes: [herramientas/pesado.mjs, herramientas/lib/pesado.mjs, herramientas/lib/reloj.mjs, herramientas/lib/pesado.test.mjs, package.json, lefthook.yml, herramientas/codex.mjs]
actualizado: 2026-12-14
---

- Lanza un trabajo con `node herramientas/pesado.mjs ejecutar -- <orden…>`. Usa `--exclusivo` antes de
  `--` para esperar a que finalicen los trabajos activos y reservar la cola para ese trabajo.
- Consulta `node herramientas/pesado.mjs estado` para ver la cola, los activos, CPU y memoria libres,
  y el número de procesos recomendado.
- Los tickets viven en `~/.cache/n8njuridico/pesado/`. Usa `N8N_PESADO_DIR` para una cola aislada.
  Cada solicitante anuncia que está eligiendo número y publica su ticket mediante reemplazo atómico.
  Las solicitudes simultáneas con el mismo número se ordenan por PID. Los tickets de PID muerto se descartan.
- La admisión sondea cada 2 s y separa los arranques al menos 10 s. Un exclusivo pendiente bloquea
  a quienes llegan después. Los compartidos admitidos pueden coincidir mientras haya margen.
- En macOS se mide CPU con el menor porcentaje inactivo de las muestras válidas de `top` tras la
  primera, y memoria con `memory_pressure` o las páginas libres y especulativas de `vm_stat`.
  Cuando `top` no está disponible, se muestrean los contadores de tiempo inactivo de la CPU.
  En Linux se usan esos contadores y `MemAvailable`. Las órdenes de medición usan `LC_ALL=C`,
  5 s de plazo para `top` y 2 s para las demás.
- Como mucho 2 trabajos compartidos en curso a la vez (`N8N_PESADO_MAX_ACTIVOS`, un entero positivo o falla antes
  del ticket). Con tres o más, la CPU se agotaba y los tests vencían sus plazos de 5 y 10 s (14/12/2026).
- Cada ticket publica su máximo y rige el menor de los vivos. Un cliente anterior al 14/12, por ejemplo en un
  worktree viejo, no comprueba plazas: se avisa y el límite solo vale entre versiones nuevas (A15, #0070).
- Si una medición conocida baja del 15 %, el trabajo espera. Con una medición ausente, solo puede
  arrancar un exclusivo. El cupo es el menor entre el 85 % de los núcleos lógicos disponibles
  y los procesos de 1 GiB que caben dejando libre el 15 % de la memoria total, con un mínimo de uno.
- El titular exporta `N8N_PESADO_PROCESOS` y `N8N_PESADO_TITULAR=1`. Las órdenes anidadas heredan
  el cupo y el grupo del titular. El margen se comprueba al arrancar y el cupo se aplica en
  las herramientas que lo consumen.
- El supervisor cuenta CPU y bytes de salida cada 5 s. Conserva el ticket mientras queden procesos
  en el grupo, incluso si acaba su líder. Al alcanzar 20 min sin actividad o 90 min en total,
  envía SIGTERM y, si el grupo sigue vivo tras 10 s, SIGKILL. La salida por límite es 124.
  Ctrl-C finaliza el grupo y libera el ticket. Cuando falla `ps`, sigue vigente el tope de tiempo
  y se comprueba la existencia del grupo antes de liberar su ticket.
- El tope y la inactividad cuentan solo tiempo despierto (`lib/reloj.mjs`): en macOS los relojes de Node siguen
  contando con el Mac suspendido, y al despertar cortaban trabajos sanos. Un hueco largo entre lecturas se contrasta
  con `kern.sleeptime` y `kern.waketime`. Si no hubo reposo, cuenta entero (bucle bloqueado). Si lo hubo, solo lo
  despierto. macOS guarda solo el último reposo, así que con varios en un hueco el error es de 3 lecturas como mucho.
- `codex.mjs lanzar` aplica lo mismo a `--timeout`: positivo y finito, o falla antes de crear nada. Revisa cada
  segundo y al final justo en el plazo, y un cierre tardío cuenta como vencido. Anota `segundos_despierto` en
  META.json junto a `segundos`, que es tiempo de reloj (A15, #0071 a #0074).
- Usa `--estancado-min N`, `--sin-estancado` y `--max-min N` antes de `--` para ajustar los límites.
  `codex.mjs lanzar` usa `--sin-estancado --max-min 60` por la espera de la API.
- Vitest en `test:cobertura` usa `--maxWorkers` y Stryker en `mutar` usa `--concurrency`.
  `pnpm verificar` y los ganchos de [[ganchos]] también entran en la cola.
- `codex.mjs lanzar` **no** entra en la cola: un encargo pasa casi todo el tiempo esperando a la API, y ocupar un turno
  durante hasta 60 min bloqueaba el pre-push (pasó con 5 encargos en paralelo). El `pnpm verificar` del encargo sí va por ella.
