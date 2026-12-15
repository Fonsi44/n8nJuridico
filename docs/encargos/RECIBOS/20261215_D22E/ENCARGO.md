# D22E — Restringir sockets Unix del context-mode aislado

Complejidad: media (perfil Seatbelt y prueba de integración por stdio)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0162 P1 y aporta evidencia para A20-02. El perfil procede de `f75c170`, base funcional D22. La autorización del propietario consta en `evt_ff672a0fd4dd49eab330`. Lee D22, `docs/conocimiento/paginas/ganchos-codex.md` y las respuestas de coordinación a `20261215-075230-0162-DIAGNOSTICO-SOCKETS.md`. Usa como evidencia de partida las sondas con servicios desechables de `tmp_codex/salidas/coord-0162.py` (SHA256 `1209024a0eaf7cbe5f249560bc680a4d9ed2100fdf40fa10bdffc6a73aa4de31`) y `tmp_codex/salidas/coord-0162-mcp.py` (SHA256 `ee2a515970cf88908852d05d3462a18ee87b146190e27aabff6f8641708e68d0`). Si coordinación adjunta esas fuentes en rutas homólogas, coteja huellas. Las pruebas deben poder ejecutarse con los fixtures autocontenidos del encargo.

## Lo que hay que hacer

1. En `herramientas/ctx-aislado.sb` deniega `network-outbound` por defecto y conserva como excepción el permiso existente de `remote ip "localhost:*"`. Retira la regla general que permitía AF_UNIX. Es la combinación ya cotejada por coordinación. La variante que solo cambiaba el permiso de socket Unix por una denegación también bloqueó TCP durante su prueba. Conserva todos los límites de escritura y el lanzador vigente.
2. Prueba en macOS con servidores y rutas desechables. Un cliente de control debe poder conectar al socket Unix que efectivamente escucha. La misma conexión desde el proceso aislado debe quedar bloqueada con `EPERM` y el servidor debe registrar cero conexiones de ese intento. Confirma conexión TCP a un servidor de eco efímero en `127.0.0.1` por el mismo camino. Usa un puerto asignado por el sistema. Todo el tráfico del ensayo se limita a esos servicios propios y locales. El eco acredita el transporte TCP que usa el Postgres documentado.
3. Por `herramientas/ctx-aislado.mjs`, negocia MCP por stdio y ejecuta una llamada inocua real de context-mode. Confirma escritura en la raíz de trabajo y en la de datos del fixture y denegación en una ubicación de fixture que el perfil vigente no permite. Controla que la prueba negativa es alcanzable para el mismo usuario fuera del perfil. Distingue error del protocolo, ausencia de servicio y denegación del perfil. Acota el tiempo de cada proceso y recoge los recursos incluso cuando falle una aserción. En una plataforma sin Seatbelt deja explícita la condición de ejecución y acredita el caso en macOS antes de solicitar el cierre. Sin contacto con servicios sensibles, configuración privada, instancias persistentes ni destinos externos.
4. Actualiza el párrafo de aislamiento de `ganchos-codex.md` para reflejar el bloqueo de sockets Unix y el riesgo residual de TCP de loopback, cuyo permiso abarca los puertos locales. Documenta qué se confirmó con el servidor de eco y con el MCP, y qué servicios quedaron fuera del ensayo. La decisión sobre la marca de auditoría permanece en coordinación.

## Comprobación previa

Registra commit base, versión de macOS y disponibilidad de `sandbox-exec`, Node y context-mode. Acredita primero que el Unix fixture conecta bajo el perfil vigente y después la denegación con el candidato. Usa la configuración del lanzador apuntada a los temporales de la prueba sin editar la configuración del proyecto ni del usuario. No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.

## Archivos que puedes tocar

- `herramientas/ctx-aislado.sb`
- `herramientas/lib/ctx-aislado.test.mjs`
- `docs/conocimiento/paginas/ganchos-codex.md`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/ctx-aislado.test.mjs` en macOS con el perfil real.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`.
- `node herramientas/saber.mjs lint`.

El perfil Seatbelt se verifica mediante la prueba de comportamiento de macOS. El encargo no modifica fuentes JavaScript de producción a las que se aplique Stryker.

## Aceptación

El cliente aislado recibe EPERM en el socket Unix que acepta el control, conecta al eco TCP de loopback y conserva negociación MCP y ejecución por stdio. El caso de escritura demuestra los límites del perfil. La prueba es autocontenida, deja evidencia de su limpieza y no accede a servicios reales del host. El resultado identifica el permiso TCP residual y los límites de la comprobación de Postgres.
