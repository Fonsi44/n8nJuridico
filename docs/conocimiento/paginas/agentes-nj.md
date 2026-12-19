---
titulo: Agentes nj de Claude Code (relevo de OpenClaw)
fuentes: [.claude/agents/, https://code.claude.com/docs/en/sub-agents.md]
actualizado: 2026-12-18
---

## Qué son
- El 18/12 el propietario pidió montar en Claude Code los seis agentes fijos de OpenClaw («sí, móntalo en claude code»).
  Viven como subagentes del proyecto en `.claude/agents/nj-*.md`.
- La sesión principal de Claude Code hace de Dirección:
  - los lanza en paralelo y en segundo plano;
  - integra sus entregas en `main` y hace el push;
  - lanza las ternas.

  OpenClaw queda en pausa, con su configuración y sus perfiles intactos ([[openclaw]]).
- Todos usan `model: sonnet` y un esfuerzo por defecto según su papel (`high` en nj-fuentes, nj-laboratorio y nj-auditoria; `medium` en el resto),
  y Dirección lo ajusta en cada encargo según la tarea (propietario, 19/12), y ninguno puede lanzar otros agentes (`disallowedTools: Agent`).

## Papeles y restricciones por configuración
- **nj-motor:** cambios de código del chat con TDD, en su worktree y su rama `claude/<slug>`.
- **nj-fuentes:** diagnóstico sobre la copia local del BOE. Sin red (`WebFetch` y `WebSearch` denegados).
- **nj-laboratorio:** reglas de medición, lectores y el «super script», probados con informes sintéticos. Sin red.
- **nj-calidad** y **nj-auditoria:** revisión independiente.
  - Lista cerrada (`tools:`): `Bash`, `Read`, `Grep`, `Glob`, `Skill` y context-mode. Con `disallowedTools` heredaban Gmail, Slack y artifacts.
    `tools:` no cierra lo que entra por `ToolSearch` ni los MCP que el arnés añade (sonda 22:15): se niegan en `disallowedTools`.
  - Conservan `Bash` para reproducir lo revisado, así que no escribir en el repo depende de su instrucción.
  - nj-auditoria audita también a Claude y lo declara (propietario, 18/12).
  - nj-auditoria hace la auditoría diaria D33 por tandas (propietario, 19/12): Dirección le da el tramo de `auditar-claude.mjs tramo`
    y, con su dictamen, ejecuta `avanzar --dictamen-md` ([[auditoria-diaria-d33]]). Ningún gancho la exige.
- **nj-publicacion:** solo `Read`, `Grep` y `Glob`. Dictamina el expediente de un push y nunca empuja.
- **Dos más, aprobados por el propietario el 18/12 (23:27):**
  - **nj-herramientas** (Sonnet): `herramientas/`, ganchos, `lefthook.yml` y `.claude/settings.json`, con TDD en su worktree; relajar un control exige el visto bueno del propietario.
  - **nj-terna** (Sonnet): ficha, comprobación previa, ensayo en seco de toda la cadena de lectores con un lote de la misma configuración, y lectura con la regla. No lanza `pnpm eval`.
  - **nj-d33** se retiró el 19/12: la D33 la hace nj-auditoria, sin la CLI de claude.
- **Advisor (propietario, 18/12):** una sola consulta por tarea, con todo junto; nadie repite la consulta que otro agente ya hizo.

## Cómo se lanzan
- Con la herramienta Agent: `subagent_type: nj-<papel>`, `model: 'sonnet'` (D29) y un briefing que nombra sus skills
  (D23). El briefing trae la base, el objetivo, el plazo, las rutas y las pruebas; si falta algo, el agente devuelve
  BLOQUEADO.
- Un agente lanzado se continúa con `SendMessage` y conserva su historial.
- **Un agente nuevo tarda un poco en estar disponible.** Recién escrito el archivo, Agent devolvió «Agent type
  'nj-publicacion' not found». Unos minutos después, en la misma sesión y sin reiniciar, el arnés ya listaba los seis.
  (Antes escribí aquí que hacía falta reiniciar: estaba mal.)

## Ganchos
- Los ganchos de `.claude/settings.json` también se disparan dentro de los subagentes (documentación oficial).
- **Advisor:** los agentes sí lo tienen, aun con `tools:` cerrado (sonda del 18/12 en nj-calidad y nj-publicacion).
  Antes escribí aquí que no lo tenían: estaba mal.
- **D32 y su consulta:** hasta el 18/12 el gancho leía la transcripción de la sesión principal y les denegaba
  `docs/evidencia/` y `herramientas/` aunque consultaran (agente sin-txt y nj-laboratorio). Ahora lee la suya, con el
  criterio y los límites de [[gancho-advisor]] (antes decía «siempre denegados»: estaba mal).

## Consumo y agentes fijos (propietario, 19/12 03:39)
- 53 encargos de la noche del 18/12: 426 M tokens de entrada (97 % lectura de caché), 3,1 M de salida, 2492 turnos.
  Antes escribí 844 M (mal: doble cuenta del streaming). Caro: las llamadas; leer y probar en un `ctx_batch`.
- Agentes fijos: uno por rol siempre activo, que autocompacta cerca del tope de contexto como la sesión de Dirección;
  Dirección le pasa la tarea siguiente con SendMessage al terminar la anterior. Registro en `tmp_codex/mesas-claude/AGENTES-FIJOS.md`.
  Sin conectores de claude.ai (`disableClaudeAiConnectors`) y caché de subagentes a 1 h (`subagentPromptCacheTtl`, por defecto 5 min).
