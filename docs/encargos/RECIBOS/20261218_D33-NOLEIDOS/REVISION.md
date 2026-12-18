# D33-NOLEIDOS · Revisión de coordinación

integrar la rama: SÍ

Entrega de nj-motor (OpenClaw, 18/12): rama `claude/d33-noleidos`, commit `11d0f786`, integrado en main como `129981e3`.
Decisión del propietario del 18/12: D33 deja de pasar a Opus los JSON de `docs/evidencia/`, solo su numstat.

## Evidencia y límites

- nj-auditoria: apto, con un P2 de ruta no ASCII (`tmp_codex/mesas-claude/revision/20261218-2200-d33-noleidos-nj-auditoria.md`).
- nj-calidad: APTA PARA INTEGRAR, sin P1 ni P2 (`…/20261218-2125-fecha-marco-p2b-y-d33-noleidos-nj-calidad.md`).
  - `node --test herramientas/lib/auditar-claude.test.mjs`: 44/44; `saber lint` ok.
  - Anexo de `bae4b8b`: de 444.194 a 2.719 bytes (tope 409.600).
  - Baja el P2 de la auditoría a P3: el camino principal (`git log -z`) va bien con rutas no ASCII (12/12); solo falla el de
    reserva (`--name-only` sin `-z`), y hoy hay 0 de 4588 rutas así.
- P3 abiertos: `-z` en el camino de reserva de `archivosDe`; el mutante `\.json` → `\.json?` sobrevive (falta una prueba con
  `a.jso`); exclusión por extensión, no por tamaño.

Aprendido: nada nuevo
