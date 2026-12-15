---
titulo: OpenClaw dirige el proyecto (instalación y permisos)
fuentes: [docs/DECISIONES.md, https://docs.openclaw.ai/providers/openai/setup, https://docs.openclaw.ai/providers/anthropic, https://docs.openclaw.ai/tools/permission-modes, https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan]
actualizado: 2026-12-15
---

## Qué hay (D7, 15/12)

- **Instalación.** OpenClaw 2026.12.11 (MIT), instalado con `npm install -g openclaw@2026.12.11 --allow-scripts=openclaw`
  bajo fnm Node v24.22.2.
  - El estado y la configuración están en `~/.openclaw`.
  - El chat se abre en `http://127.0.0.1:18796/chat` y solo escucha en local (`gateway.bind` loopback). La ruta
    `/chat/main` da 404.
- **Servicio.** Es un LaunchAgent, `ai.openclaw.gateway`, que arranca mediante `~/.local/bin/openclaw-gateway-wrapper`.
  - El wrapper añade `~/.local/bin` al PATH: sin él, el servicio no encuentra `claude` ni `codex`.
  - También quita `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` y `CODEX_API_KEY`.
  - Fija Node v24.22.2: si esa versión desaparece de fnm, el servicio no arranca.
- **Gestor.** Usa Codex con `agents.defaults.model.primary = openai/gpt-6-astra` y el inicio de sesión nativo de
  `~/.codex` (`plugins.entries.codex.config.appServer.homeScope = user`).
  - `openclaw models status` muestra «Codex native login | status=usable».
  - Hereda los MCP de `~/.codex/config.toml`.
- **Claude.** Va por `anthropic/claude-opus-5-5` en el runtime «Claude CLI», con el inicio de sesión de Claude Code
  (Max). OpenClaw no lee los tokens.
  - Según el soporte de Anthropic, `claude -p` y las aplicaciones de terceros cuentan dentro del límite del plan.
    Esa página llama «paused» a los cambios anunciados.
  - Las condiciones de servicio no se han leído.
- **Aprobaciones.** Las de OpenClaw por defecto (perfil `full`, `tools.exec` sin fijar): el propietario quiere
  OpenClaw en modo normal (15/12). La configuración del 15/12 por la mañana (modo `ask`) quedó en
  `~/.openclaw.respaldo-20261215`.

## Pruebas del 15/12 (a través del servicio)

- `openclaw agent --agent main -m …` respondió con Codex (runtime «OpenAI Codex») y con
  `--model anthropic/claude-opus-5-5` (runtime «Claude CLI»).
- En modo `auto`, Codex leyó D1, ejecutó `pjm brief` y `node herramientas/tarjetas.mjs siguientes`, y creó un archivo.
- En modo `ask`, la escritura quedó en `openclaw approvals pending`. Al denegarla con
  `openclaw approvals resolve <id> deny`, no se creó el archivo.

## Deshacer

- Copia de la instalación anterior: `~/.openclaw.respaldo-20261215`.
- Para quitar el servicio: `openclaw gateway uninstall`.
- Para desinstalar: `npm uninstall -g openclaw` y borrar `~/.openclaw` y el wrapper (ver `install/uninstall.md`).

## Pendiente

- OpenClaw propone su organización de agentes y qué conservar de las mesas de `tmp_codex/` (prompt en
  `tmp_codex/openclaw/PROMPT.md`).
- También tiene que confirmar que el «extra usage» está desactivado y aprobar, si lo quiere, el parte diario. El
  latido está desactivado.
- La instalación privada del piloto (`~/.cache/n8njuridico/direccion-openclaw`) se borró el 15/12. Su código sin
  comitear sigue en `../n8nJuridico-trabajo/direccion-openclaw`.
- El prompt de configuración está en `tmp_codex/openclaw/PROMPT.md`, que es local y git lo ignora.
