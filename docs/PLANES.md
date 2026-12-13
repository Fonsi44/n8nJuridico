# Mapa de planes

Todos los planes del proyecto, cómo se relacionan y en qué estado están. Si se crea, cierra o cambia de rumbo un plan,
se actualiza esta tabla en el mismo commit. Estado a 13/12/2026.

## Cómo encajan

```text
Plan de empresa (qué se vende, a quién y con qué garantías)
│   docs/empresa/plan-de-empresa.md · §5 catálogo de la beta · §28 orden de trabajo
│
└── Hoja de ruta operativa (qué se hace ahora, casillas)
    │   .projectmem/plan.md · Plan 4 «Beta completa» y Plan 2 «Corpus y chat»
    │
    ├── Plan 1 · Núcleo verificable con BOE ── diseño: specs/2026-12-11-chat-juridico-design.md
    │       superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md (hecho)
    ├── Plan 2 · Corpus y chat (en .projectmem/plan.md; evoluciona el Plan 1)
    ├── Plan 3 · Motor de expedientes ── diseño: specs/2026-12-12-motor-expedientes-design.md
    │       superpowers/plans/2026-12-12-motor-expedientes.md (sin empezar)
    └── Web y workspace (rama codex/web-workspace; encargos en docs/web/)
```

El plan de empresa fija el destino (la beta completa) y el orden por dependencias. La hoja de ruta operativa lo baja a
casillas y dice qué plan de implementación cubre cada parte. Los planes de implementación tienen las tareas TDD que se
encargan a Codex. Los diseños (`specs/`) explican el porqué de cada plan de implementación.

## Tabla

| Plan | Archivo | Dueño | Estado | Cubre del catálogo de la beta (plan de empresa §5) |
|---|---|---|---|---|
| Plan de empresa | [empresa/plan-de-empresa.md](empresa/plan-de-empresa.md) | Claude (propietario, 13/12/2026) | v3.1: beta completa, sin fechas | Todo: define el catálogo, las garantías y el orden |
| Hoja de ruta operativa | [.projectmem/plan.md](../.projectmem/plan.md) | Claude | Plan 4 activo; Plan 2 en pausa salvo lo que pida el Plan 4 | Reparte el catálogo entre los planes de implementación |
| Plan 1 · Núcleo BOE | [superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md](superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md) | Claude coordina, Codex implementa | Hecho (T1-T12) | Base del chat, la vigencia y la auditoría de citas |
| Diseño del chat | [superpowers/specs/2026-12-11-chat-juridico-design.md](superpowers/specs/2026-12-11-chat-juridico-design.md) | Propietario aprueba | Implementado; la búsqueda pasó del BOE en directo a la copia local | Fuentes: chat y citas |
| Plan 2 · Corpus y chat | [.projectmem/plan.md](../.projectmem/plan.md) (bloques A-F) | Claude | Medición hecha; mejoras y fuentes pendientes | Fuentes: v1.2, EUR-Lex, doctrina, convenios, verificador |
| Plan 3 · Motor de expedientes | [superpowers/plans/2026-12-12-motor-expedientes.md](superpowers/plans/2026-12-12-motor-expedientes.md) | Claude coordina, Codex implementa | Sin empezar (fases 0, G y 1-5) | Asuntos: documentos, seudonimización, revisión tabular, cronología, dictamen; Garantías |
| Diseño del motor | [superpowers/specs/2026-12-12-motor-expedientes-design.md](superpowers/specs/2026-12-12-motor-expedientes-design.md) | Propietario aprueba | v4 con revisiones incorporadas; umbrales por sellar | Asuntos y garantías |
| Web y workspace | Rama `codex/web-workspace`: `web/README.md`, `web/INTEGRACIONES.md`, `web/ESTUDIO.md`; encargos en [web/](web/) | Codex de escritorio | Construido en rama, sin integrar en `main` | Asuntos, agenda, despacho, integraciones, web pública |
| Medición | [../eval/PRERREGISTRO.md](../eval/PRERREGISTRO.md) | Claude | Reglas selladas; v1.2 pendiente | Condición de las funciones del chat |

## Reglas

- Una función del catálogo de la beta tiene un solo plan de implementación responsable; si ninguno la cubre, se añade al
  Plan 4 de la hoja de ruta como tarea pendiente de plan.
- Al integrar una tarea se marca su casilla en su plan y, si cambia el estado de un plan, esta tabla.
- Los diseños no se cambian sin aprobación del propietario; su estado y relación sí se anotan aquí.
