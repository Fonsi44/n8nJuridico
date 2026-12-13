# Revisión de T63-STRYKER-RAPIDO

integrar la rama: SÍ
verificado: SÍ en tiempos y mutantes reutilizados (worktree `n8nJuridico-wt-stryker-rapido` sobre `main` en `aac72c2`); PENDIENTES la calibración de `costeMB` con el árbol completo, el control con cuatro procesos y los agotados, en la tarjeta H07-CALIBRAR; la tabla por archivo se comparó después desde los logs (aceptación declarada abajo)

Auditado y medido por Claude el 2026-12-13.

- Codex no pudo medir (las reglas de `lanzar` prohíben el Stryker global y las órdenes de más de 5 minutos); lo midió el
  coordinador con la cola sola sobre `main` actual, con un incremental temporal en el scratchpad:

| Pasada | Tiempo | Mutantes reutilizados | Puntuación |
|---|---|---|---|
| Completa (`mutaciones-completas`) | 924 s (15 min 24 s) | 0 de 5.889 | 88,70 % |
| Incremental sin cambios | 102 s | 5.432 de 5.889 | 88,70 % |
| Incremental, cambio real en `vincularCitas` (`src/core/citas.ts`) | 103 s | 5.427 de 5.894 (1 archivo) | 88,64 % |
| Incremental, cambio en un test | 94 s | 5.432 de 5.889 | 88,70 % |

- Siempre se repiten unos 460 mutantes: Stryker ve 6 archivos de tests cambiados aunque no cambien. No afecta al
  resultado; queda como mejora posible.
- Memoria: pico de 11,4 GB de Node en la pasada completa con 13 procesos (7 comprobadores y 6 ejecutores), unos
  875 MB por proceso. *Corrección (auditoría D33 A10):* decía que el `costeMB` de 1.024 MB «queda del lado seguro», y
  estaba mal: el encargo pedía un 25 % de margen (875 × 1,25 ≈ 1.094 MiB, solo Node y sin el árbol completo). La
  calibración de `costeMB` queda pendiente, con muestreo de todo el árbol de procesos, en la tarjeta de carriles de
  `codex.mjs`; hoy, tarjeta H07-CALIBRAR del Plan 8. La tabla por archivo no se comparó al integrar; se comparó después desde los logs (las 37 filas, idénticas entre la
  pasada 1 y la 2, `docs/evidencia/2026-12-13-tanda-0.md`). Siguen sin hacer el control con cuatro procesos y los
  agotados: aceptación
  pendiente, declarada.
- El sello se respeta: con sello de menos de 24 horas el push usa el incremental; caducado, ilegible o futuro, la
  pasada completa (tests de Codex con dobles).
- `node --test herramientas/lib/*.test.mjs` 207/207 en el worktree.
- *Cerrado el 13/12/2026:* push real de mediodía (`3964ea3`) 1.040 s, pasada completa y sello escrito en
  `~/.local/state/n8njuridico/stryker/`; la verificación de push siguiente, incremental, **126 s en total** (Stryker
  94 s, 5.432 de 5.889 mutantes reutilizados, 88,67 %). Lo de debajo era el estado antes de probarlo. El recibo no conserva la tabla por archivo ni el log de las dos pasadas (1.040 s y 126 s): la cifra es del coordinador y queda sin respaldo reproducible hasta que se guarde (`~/.local/state/n8njuridico/stryker/` y el log del push). El 88,67 % no prueba por sí solo ausencia de regresión (la completa dio 88,70 %).
- P2: el camino real del push con el `verificar.mjs` nuevo (copia temporal, OID, ruta del incremental y sello) solo lo
  probaron dobles, y la integración no lo ejercita (ver abajo). Se prueba antes de la tanda 2: dos pushes seguidos desde
  `main` por `pesado.mjs`, el primero completo con sello y el segundo incremental (cerrado arriba con la medición del
  13/12/2026, sin log en el recibo).
- El incremental no ve todos los cambios: según la documentación de Stryker
  (https://stryker-mutator.io/docs/stryker-js/incremental/, «Limitations», consultada el 13/12/2026) solo detecta
  cambios en archivos mutados y en tests (con Vitest, con su ubicación), no en otros archivos, dependencias, variables de
  entorno ni fixtures. El 85 % de una tarjeta es provisional hasta la siguiente pasada completa diaria.
- La base de datos de las pasadas fue la del proyecto (`chat`), sin migraciones nuevas (árbol de `main`).

- Integración (`989d510`): verificación en modo push 958 s, puntuación 88,70 %. La lanzó el `verificar.mjs` anterior de
  `main`, que no conoce el sello: hizo la pasada completa sin sello. El primer push con el nuevo hará la completa y dejará
  el sello en `~/.local/state/n8njuridico/stryker/`; desde ahí, incremental.

- Pruebas versionadas (tablas, logs resumidos y líneas de `pmset`): `docs/evidencia/2026-12-13-tanda-0.md`.

Aprendido: [[ganchos]]

## Commit

T63-STRYKER-RAPIDO: Stryker incremental con sello diario en el push

Por qué: la verificación completa tardaba unos 17 minutos por integración y es el cuello de botella de los carriles
paralelos (decisión del propietario, 13/12/2026).
Qué: verificar.mjs ejecuta Stryker con --incremental y un sello de 24 horas; mutaciones-completas regenera el
incremental y el sello; el push reutiliza los mutantes de lo que no cambió.
Prueba: medición del coordinador sobre main (completa 924 s; incrementales 94-103 s reutilizando unos 5.430 de 5.889);
node --test herramientas/lib/*.test.mjs 207/207.
