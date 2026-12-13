# Revisión de A10-AUDITORIA-WEB y auditoría D7 de la rama web

integrar la rama: NO (barrido de solo lectura; la rama web se fusiona aparte; fusionada después en `daf9142`)
verificado: SÍ

Auditado por Claude el 2026-12-13 sobre el ensayo de fusión (`main` + `codex/web-workspace` en `f6871cc`).

- **Barrido de Codex (A10):** NO FUSIONABLE por un P1 de integración (el lint de la raíz entra en `web/` y falla sin sus
  dependencias); cinco P2 de datos (historial del chat guardado por defecto, sin borrado de expedientes ni correos,
  actividad y consumo sin plazo, test de PDF débil, recorrido móvil sin contar reenvíos) y tres P3.
- **Auditoría D7 del coordinador** (dos subagentes de seguridad, informes en `docs/empresa/fuentes/2026-12-13-seguridad-web-*.md`):
  - P1 confirmados en el código, que impiden datos reales y exponer la web fuera del Mac, no fusionar en local:
    pre-secuestro de cuenta (#0017: alta sin verificar el correo y enlace de Google o Microsoft a esa cuenta) y entrada
    en otro despacho (#0018: «incorporar» por correo sin verificar).
  - Sin IDOR ni fugas en la revisión acotada de los dos informes (`2026-12-13-seguridad-web-auth.md` y `-datos.md`) entre
    despachos o asuntos; SQL parametrizado; archivos con tipo por bytes, límites, rutas sin
    traversal y cifrado con AAD; CSP con nonce; sesiones con cookie `__Host-`, HttpOnly, Secure y SameSite=Strict;
    conexión de servicios con state, PKCE, nonce y id_token verificado.
  - P2: sin límite de intentos ni de altas; enumeración de cuentas; sin revocación global de sesiones; sin RLS ni
    roles en la base (aislamiento solo en el código); sin borrado (RGPD art. 17); sin topes por cuenta; validación del
    id_token de la entrada con @auth/core sin prueba propia.
  - Los informes son de lectura y no acreditan una garantía general ni autorizan abrir el servicio.
- **Dictamen:** fusionable en `main` para seguir en local, con el P1 de integración arreglado en la propia fusión
  (`web/**` fuera del lint de la raíz y trabajo «web» en la CI) y los P1 y P2 de seguridad y datos asignados al Plan 8
  (P1-CUENTA), al Plan 6 (D1-PLANTILLAS: test de PDF) y al Plan 5 (F4-ALCANCE: recorrido móvil que cuenta los reenvíos)
  antes de cualquier dato real (D2); cada uno con su comprobación en la tarjeta.

- **Sin cubrir en la fusión:** los recorridos de Playwright no se pasaron (puertos fijos 3100 y 3199; los resuelve H04-CARRILES) y
  osv solo miraba el lockfile de la raíz (lo amplía H02).

Aprendido: [[encargos-codex]]
