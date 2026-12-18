# H16-GANCHOSO — Conservar las bajas del arnés hasta la última limpieza

Complejidad: alta (seguridad y ciclo de vida de procesos concurrentes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0153 según REVISION.md y RESULTADO.md de `docs/encargos/RECIBOS/20261215_H16-GANCHOSN/`. Lee la regla aprobada `tmp_codex/mesa-resto/regla-corpus-0153-arnes-n.md` SHA256 d5e30a6647c8b2336f13a91aeb5e2391ffc7da34c0a48c187e99c0d11a6dd0a3 y `tmp_codex/salidas/resto16-H16-GANCHOSN-d32.md` SHA256 f0cb4416e823b6f68e393407a7352671662ca93629ff41792ec27036d18e9440. Coordinación facilita ambas. PENDIENTE DEL PROPIETARIO: integración de controles.

## Lo que hay que hacer

1. Comprueba SHA256 f161abcf6930f65773a5600bd4d812a93c060f1e535d110cb39b07d8d5f5469b de `docs/encargos/RECIBOS/20261215_H16-GANCHOSN/codex.diff`. Ejecuta `git apply --check docs/encargos/RECIBOS/20261215_H16-GANCHOSN/codex.diff` y luego `git apply docs/encargos/RECIBOS/20261215_H16-GANCHOSN/codex.diff` solo en tu worktree. N incluye L. Modifica exclusivamente el arnés respecto de N.
2. **Antes de cualquier prueba real**, extrae la salvaguarda externa de las líneas 1070–1086 del test en una función con inventario y envío inyectados. Prueba su recorrido real de finally con el doble puro de la regla, sin ejecutar procesos del arnés ni usar señales reales. Nombre exacto del test «salvaguarda simulada». Primero reproduce el envío erróneo de N. Comparte las retiradas de crearInventario (295–321) y del observador con la salvaguarda incluso si hay excepción, cancelación o error al recoger. Una baja por ESRCH, también al enviar, impide todo sondeo y envío posterior a esa identidad. Un número en marca o historial no prueba pertenencia. Exige cero intentos al retirado y uno al otro grupo propio simulado. No ejecutes casos reales hasta que pase este doble y hayas eliminado la segunda ruta insegura de N.
3. Aísla NODE_OPTIONS heredado al construir el entorno de cada hijo desde el primer arranque (41, 124, 385, 831, 1017). Solo admite precargas locales explícitas del corpus, incluidas las de 400–516. Comprueba con entorno sintético y marcador inocuo la exclusión antes del observador y del alta. Conserva barreras, cancelación y diagnóstico saturado de N. En 1049–1059 toma tiempo monótono al observar EOF antes de toda espera posterior. Registra aparte la extinción. Exige 70 y 120 ms con reloj simulado según D32 y verifica los dos órdenes respecto del alta.
4. Confirma la retirada de temporales propios, recogida de tareas y ausencia de grupos propios antes de la salvaguarda. Coteja bases temporales antes y después del verificador, incluso al agotar tiempo, según herramientas/lib/postgres.mjs:35–53. Identifica solo las propias por PID y tiempo. Pide en RESULTADO el cotejo de coordinación si falta atribución de la base previa de N. No borres bases ni intervengas en colas ajenas. Registra como bloqueo toda limpieza no confirmada.

## Comprobación previa

En 12db0a0 pasó git apply --check. En vm aislada con doble, líneas 1064 y 1073–1078 de 28af682, simular baja y reutilización del 39739 registró un intento SIGKILL al retirado. Sin señales reales. Precargas y tiempos cotejados por lectura. N agotó verificar y no confirmó la retirada de su base.

## Archivos que puedes tocar

- `herramientas/gancho.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `herramientas/lib/gancho-pretool.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

Solo el primer comando para el rojo y el verde simulados. Los demás tras cumplir la barrera y aislar precargas. Máximo cinco minutos por ejecución.

- `env -u NODE_OPTIONS GIT_DIR=/nonexistent node --test --test-name-pattern='^salvaguarda simulada$' herramientas/lib/gancho-pretool.test.mjs`
- `env -u NODE_OPTIONS GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs`
- `env -u NODE_OPTIONS GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs`
- `env -u NODE_OPTIONS GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U chat -d postgres -c "SELECT datname FROM pg_stat_database WHERE left(datname,6)='verif_' ORDER BY 1"` antes y después de `pnpm verificar --sin-mutantes` por la cola vigente.

## Aceptación

Aporta rojo y verde aislados, corpus íntegro, tiempos, estado de temporales y verificación global. Comprueba con `shasum -a 256 herramientas/gancho.mjs docs/conocimiento/paginas/ganchos.md` la identidad con L según RESULTADO de N, líneas 36–37. Sin cambios incrementales de producción ni relajación de puertas.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
