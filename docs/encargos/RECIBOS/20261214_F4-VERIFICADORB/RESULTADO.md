# F4-VERIFICADORB

## Skills usadas

- superpowers:systematic-debugging para rastrear la fuga hasta el registro de la excepción y distinguir el método efectivo del generador.
- superpowers:test-driven-development para reproducir ambos defectos antes de modificar la fuente.
- superpowers:verification-before-completion para contrastar el guion independiente, las puertas y los bytes de Stryker.

## Bloqueado

Sin bloqueo funcional. La cola compartida devolvió EPERM dos veces al crear el ticket. Usé N8N_PESADO_DIR="$PWD/tmp_codex/pesado" en todas las puertas que se ejecutaron. Esta cola local no coordina la carga con otros worktrees. No hubo agotados ni fue necesaria una repetición exclusiva. El cotejo conjunto con PALANCASEC queda pendiente de un árbol con ambas entregas.

## Cambiado

- eval/diagnostico-verificador.ts — Dos observadores con rutas independientes por escenario, reserva de V previa a la delegación, lectura protegida y marca irreversible de fallo.
- tests/eval/diagnostico-verificador.test.ts — Espías antes de las barreras, registros reales con stderr interceptado, proyecciones ordinarias, rechazos, lectura fallida, reintentos, concurrencia, duplicados ocultos y aislamiento entre invocaciones.
- tmp_codex/RESULTADO.md — Recibo de la reparación.

## Encontrado

- HEAD bf75413 con el acumulado ya preparado en el índice. La entrega original sobre 11ada24 y el diff preparado coinciden en SHA-256 c87d9c0b80d539acc86a3444b07b92e42d299096f2d61420bda3e12659bf1116. Sin tocar el índice.
- #0143. El registro leía el nombre antes de la captura exterior. Cada frontera ahora descarta la excepción sin inspeccionarla y emite un Error fijo nuevo sin causa. La marca compartida por ambas fronteras impide aceptar una recuperación aparente.
- #0144. La respuesta reutilizada omitía el contador del generador. Cada frontera reserva la entrada antes del primer await. Solo esa llamada puede observar una devolución, una vez. leer exige las rutas efectivas y la del generador, el estado íntegro, texto incluso vacío y parada admitida.
- Guion independiente antes y después. Base intacta con 1 llamada, 0 fugas, 6/3 y end_turn. Error con 1 llamada y rechazo fijo en ambos, fuga de 1 a 0. Doble de 2 llamadas al delegado e informe 6/3 con max_tokens a 1 delegada y rechazo fijo sin informe. El espía previo cuenta los 2 intentos. Cero marcadores en las salidas de prueba.
- Nominal de seis inválidas con 5 end_turn, 1 max_tokens, 3 json_invalido y 3 esquema_invalido. Dos controles sin_evidencia y una respuesta positiva auditada. Evaluación privada sintética, gasto 0 €, sin llamadas externas, datos reales ni cambios en producción. #0009 sigue abierta. Para atribuir una causa histórica faltan observaciones originales vinculadas a la misma llamada y su recorrido.
- Núcleo con 87 archivos, 1976 pruebas aprobadas y 3 omitidas por condiciones de plataforma y aislamiento en trabajador-aislado. Cobertura global en sentencias, ramas, funciones y líneas de 99,69 %, 98,52 %, 99,60 % y 99,94 %. En la fuente del encargo, 98,09 %, 94,33 %, 96,42 % y 98,86 %.
- tmp_codex/salidas/mutacion.json contiene únicamente eval/diagnostico-verificador.ts. Coincidencia byte a byte con SHA-256 e614926b19dea8676c7fff756f7fd1681b38164cb98b49f7ff814f21b4dc6f7a. 258 mutantes, Killed 127, Timeout 0, Survived 4, NoCoverage 2, Ignored 0, CompileError 125, RuntimeError 0. D27 da 100 × 127 / (127 + 4 + 2) = 95,49 %. Añadiendo Timeout y RuntimeError solo al denominador también da 95,49 %.

## Órdenes ejecutadas

- ctx_resume, pwd, mkdir -p tmp_codex/salidas, git status --short, git log -1 --oneline, git diff --cached --stat y git diff --cached | shasum -a 256, rc 0. Lecturas locales con sed, head, grep, rg, wc, ls y nl de reglas, skills, documentación, recibo, revisión, código, configuración y logs, rc de los bloques 0. Guía Next consultada en web. El diff del recibo se cotejó desde el principal con shasum -a 256, rc 0.
- Desde el principal, pjm brief, pjm search "verificador_invalido" y pjm precheck para cada fuente y test, rc 0. Avisos #0143 y #0144 en la fuente.
- export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 y guarda de ausencia de archivos y enlaces .env.local en raíz y web, rc 0. Se usó verificar_diagnostico del recibo con timeout -k 8 280 por separado y las bases temporales del envoltorio.
- apply_patch del arnés y de los casos, rc 0 ambos.
- sed -n '66,127p' /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/verificador-independiente.md | bash, rc 0 antes de reparar, tras reparar y al cierre.
- verificar_diagnostico rojo node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-verificador.test.ts, rc 1 dos veces por EPERM. node herramientas/pesado.mjs estado y mv de ambos logs a rojo-cola.txt y rojo-cola2.txt, rc 0. Tras export N8N_PESADO_DIR="$PWD/tmp_codex/pesado", misma orden rc 1 esperado con 10 fallos y 21 pases. Fuga observable, informe aceptado ante duplicado y segunda delegación indebida.
- apply_patch de la fuente, rc 0.
- verificar_diagnostico focal node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-verificador.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts tests/salida/arquitectura.test.ts, rc 0 con 385 pases en 6 archivos, 31 del diagnóstico.
- verificar_diagnostico nucleo env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes, rc 0.
- verificar_diagnostico mutacion node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-verificador.ts, rc 0.
- cp reports/mutation/mutation.json tmp_codex/salidas/mutacion.json, node para comparar bytes, estados y tasas, shasum -a 256 eval/diagnostico-verificador.ts, rc 0. grep -cE de marcadores, rc 1 esperado por cero coincidencias. git diff --check y git diff --cached --check, rc 0. Logs en tmp_codex/salidas/.

Siguiente paso: auditar #0143 y #0144 y repetir el control conjunto cuando esté disponible el árbol con PALANCASEC.
