---
titulo: Cola de trabajos pesados con margen del 15 % (modelo de corpushonduras)
fuentes: [/Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/contexto_aux/pesados.py, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/CLI.md, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/EN_CURSO.md]
actualizado: 2026-12-11
---

Estudiado por un subagente Sonnet (D29) leyendo el código, sin ejecutarlo. Pendiente de adaptar aquí.

## Cómo es allí (`pesados.py`, `lx.py pesado ejecutar|estado`)
- **Medición**: CPU libre = el peor `% idle` de dos muestras de `top -l 3 -s 1 -n 0` (la primera muestra no
  vale); memoria libre = `memory_pressure` («System-wide memory free percentage») o, si falla, `vm_stat`.
  `LC_ALL=C` y plazos de 2 a 5 s.
- **Margen**: si mín(CPU, memoria) < 15 %, el trabajo espera. Sin medición completa, solo arranca uno exclusivo.
- **Potencia**: procesos = mín(núcleos, (memoria libre − 4 GB) / 1 GB por proceso), con un mínimo de 1. Sin `nice`.
- **Cola**: cerrojo `flock` (compartido o `--exclusivo`), un segundo cerrojo de admisión y 10 s de gracia
  entre arranques. Es una espera por sondeo cada 2 s, **no FIFO estricta**. Los hijos del titular no hacen cola
  (variable de entorno).
- **Estancado**: cada 5 s mira la CPU del grupo (`ps`) y el crecimiento de la salida. Mata a los 20 min sin actividad o
  a los 90 min de tope (SIGTERM, 10 s, SIGKILL; sale con 124).
- **Imposición**: un hook que deniega `pytest -n <N>` (exige `-n auto`) y una puerta de CI que, por AST, bloquea
  subprocesos y pools fuera de `pesado()`.
- **Trampas vistas**: el `fork` hereda el `flock`; la medición parcial bajo el umbral también debe esperar; el reloj
  monotónico por proceso en macOS; una tubería bloqueada no debe bloquear al supervisor.

## Adaptación propuesta (Node sin dependencias, D13)
- `herramientas/lib/pesado.mjs`, pura: parseo de `top`, `memory_pressure` y `vm_stat`; `hayMargen`; `procesosOptimos`;
  `decidirEstancado`; turnos por ticket.
- `herramientas/pesado.mjs`, CLI `ejecutar|estado`. Node no tiene `flock`: se usa una cola FIFO real con un
  archivo por ticket (`<secuencia>-<pid>.json`) y limpieza de los pid muertos.
- Engancharlo en `verificar.mjs`, en los scripts de pnpm (`verificar`, `mutar`) y en `codex.mjs lanzar` (sin estancado,
  porque espera a la API). Pasar `procesosOptimos` a Stryker (`--concurrency`) y a `node --test`.
- **No portar**: los dos cerrojos `flock`, la puerta AST, el hook de pytest ni `lsof`.
- **Por decidir**: `taskpolicy -b`/`nice` para que no se note en el equipo, y si la espera lleva un plazo.
