# D22E · Sockets Unix de context-mode

## Skills usadas

- `superpowers:test-driven-development`. Añadí la regresión antes de cambiar el perfil y ejecuté la prueba contra el perfil base.
- `superpowers:verification-before-completion`. Ejecuté la prueba focalizada, la suite de herramientas y el lint. Comprobé los códigos de salida, la limpieza del fixture y los límites de la evidencia.

## Bloqueado

- La sesión se ejecutó en macOS 27.2.1 (26B131), con `/usr/bin/sandbox-exec`, Node v24.22.2 y context-mode 2.2.20 disponibles. El entorno de ejecución del encargo devuelve `sandbox-exec: sandbox_apply: Operation not permitted` incluso con un perfil mínimo. El lanzador real se detiene antes de iniciar MCP tanto con el perfil base como con el candidato.
- Queda pendiente reproducir la conexión Unix bajo el perfil base y obtener el rojo por el acceso Unix permitido. También queda pendiente el verde completo con el candidato (EPERM, cero conexiones Unix del cliente aislado, eco TCP, MCP y permisos de escritura). El error de aplicación de Seatbelt deja la prueba en fallo explícito en macOS. El caso se omite con motivo en plataformas distintas de macOS.

## Cambiado

- `herramientas/ctx-aislado.sb` — deniega el tráfico saliente por defecto, con la excepción IP `localhost:*`.
- `herramientas/lib/ctx-aislado.test.mjs` — levanta servidores efímeros Unix y TCP, comprueba controles de acceso, negocia MCP por stdio mediante el lanzador real y comprueba eco, escrituras y limpieza con tiempos acotados.
- `docs/conocimiento/paginas/ganchos-codex.md` — documenta el bloqueo Unix, los puertos de loopback que siguen accesibles y el alcance de las comprobaciones.
- `tmp_codex/RESULTADO.md` — registra la evidencia y el bloqueo de la ejecución.

## Encontrado

- Base del worktree `13627993bf5c0ad67c3932d92b1967fc7d56c335`, rama `codex/d22e`. El perfil procede de `f75c170`. D22 y el evento `evt_ff672a0fd4dd49eab330` recogen el contexto y la autorización del refuerzo.
- Las huellas de las sondas adjuntas coinciden con el encargo. `coord-0162.py` dio `1209024a0eaf7cbe5f249560bc680a4d9ed2100fdf40fa10bdffc6a73aa4de31` y `coord-0162-mcp.py` dio `ee2a515970cf88908852d05d3462a18ee87b146190e27aabff6f8641708e68d0`. La respuesta de coordinación atribuye a sus sondas el bloqueo Unix con EPERM y la conexión TCP con el candidato. El log de coordinación consultado para MCP acredita la negociación y registra un fallo de la sonda al escribir antes de llegar al eco.
- En el arnés del encargo, el control tuvo eco Unix y el servidor registró exactamente una conexión. El control de escritura externa leyó lo escrito por el mismo usuario. La prueba cerró los servidores y eliminó el directorio incluso tras el fallo de aplicación del perfil. La búsqueda posterior devolvió cero fixtures.
- En una copia temporal de diagnóstico, el context-mode instalado negoció MCP por stdio y ejecutó `ctx_execute` como control directo. Confirmó eco Unix y TCP, las escrituras esperadas para ese control y la recogida de recursos. Ese ensayo permitió corregir la sonda JavaScript para que usara módulos ES en el repositorio. La prueba entregada invoca el lanzador real y exige las denegaciones.
- El permiso TCP de loopback abarca todos los puertos locales. El eco confirma el transporte en el control. Postgres, los servicios persistentes y los destinos externos quedaron fuera de los ensayos del encargo. La marca de auditoría queda en coordinación.

## Órdenes ejecutadas

| Orden | Salida |
|---|---|
| `git rev-parse HEAD`, `git status --short`, `sw_vers`, `command -v sandbox-exec node`, `node --version` | 0. Base, plataforma y ejecutables registrados. |
| Lectura de AGENTS.md, docs/README.md, D22, ganchos-codex, respuesta y diagnóstico de coordinación, perfiles y skills | 0 para las lecturas usadas. |
| `pjm brief`, `pjm search '0162'` desde el repo principal | 0. Autorización localizada. |
| `shasum -a 256 tmp_codex/salidas/coord-0162{,-mcp}.py` | 0. Ambas huellas coinciden. |
| `node -e` para resolver el servidor global y leer la versión de su paquete | 0. `server.mjs` de context-mode 2.2.20 disponible. |
| `sandbox-exec -p '(version 1)(allow default)' /usr/bin/true` y `sandbox-exec -f herramientas/ctx-aislado.sb -D TRABAJO=… -D DATOS=… /usr/bin/true` con el perfil base | 71 en ambas. `sandbox_apply: Operation not permitted`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/ctx-aislado.test.mjs` antes de editar el perfil | 1. 4 correctas y 1 fallo al aplicar Seatbelt. `tmp_codex/salidas/d22e-rojo.txt`. |
| `GIT_DIR=/nonexistent node --test` sobre la copia temporal del control directo por stdio | 1 en el primer intento por `require` en un módulo ES. 0 tras corregirlo, con 5 correctas. `tmp_codex/salidas/d22e-control-mcp.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/ctx-aislado.test.mjs` con el candidato | 1. 4 correctas, 1 fallo al aplicar Seatbelt y 0 omitidas. Control y limpieza comprobados. `tmp_codex/salidas/d22e-aislado.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1. 395 correctas, 1 fallo al aplicar Seatbelt y 0 omitidas. `tmp_codex/salidas/d22e-herramientas.txt`. |
| `node herramientas/saber.mjs lint` | 0. 28 páginas válidas, con los avisos de tope de CLAUDE.md (40/40) y DECISIONES.md (30/30). `tmp_codex/salidas/d22e-lint.txt`. |
| `git diff --check`, `git status --short` y `find tmp_codex -maxdepth 1 -name 'd22e-*'` | 0. Diff sin errores, solo cambios autorizados y cero fixtures restantes. |

Siguiente paso: ejecutar la regresión con el perfil base y el candidato desde una sesión macOS que permita aplicar Seatbelt, antes de resolver #0162 y A20-02.
