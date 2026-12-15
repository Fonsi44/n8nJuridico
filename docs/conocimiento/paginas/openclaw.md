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
- **Aprobaciones.**
  - `tools.exec.mode = ask` y `strictInlineEval = true`: cada orden nueva de Codex espera la aprobación del
    propietario.
  - El 15/12, en modo `auto`, una escritura pasó con la aprobación del revisor automático. Por eso se pasó a `ask`.
  - Las aprobaciones locales se guardan en `~/.openclaw/state/openclaw.sqlite` (allowlist y `on-miss`, con
    denegación por defecto).
  - Sin comprobar todavía: si el runtime Claude CLI pasa por estas aprobaciones.

## Pruebas del 15/12 (a través del servicio)

- `openclaw agent --agent main -m …` respondió con Codex (runtime «OpenAI Codex») y con
  `--model anthropic/claude-opus-5-5` (runtime «Claude CLI»).
- En modo `auto`, Codex leyó D1, ejecutó `pjm brief` y `node herramientas/tarjetas.mjs siguientes`, y creó un archivo.
- En modo `ask`, la escritura quedó en `openclaw approvals pending`. Al denegarla con
  `openclaw approvals resolve <id> deny`, no se creó el archivo.

## Deshacer

- Copias de la configuración: `~/.openclaw/openclaw.json.bak` (antes del onboarding) y
  `~/.openclaw/openclaw.json.antes-permisos-20261215` (antes de cambiar los permisos).
- Para quitar el servicio: `openclaw gateway uninstall`.
- Para desinstalar: `npm uninstall -g openclaw` y borrar `~/.openclaw` y el wrapper. Antes, mira
  `install/uninstall.md` en la documentación local.

## Pendiente

- El propietario tiene que decir si OpenClaw reemplaza las mesas de `tmp_codex/` o trabaja a través de ellas.
  Comparten la cuota de ChatGPT.
- También tiene que confirmar que el «extra usage» está desactivado y aprobar, si lo quiere, el parte diario. El
  latido está desactivado.
- El piloto aislado antiguo (`../n8nJuridico-trabajo/direccion-openclaw`, sin comitear) usa el mismo puerto: no hay
  que abrir su `Iniciar.command`.
- El prompt de configuración está en `tmp_codex/openclaw/PROMPT.md`, que es local y git lo ignora.
