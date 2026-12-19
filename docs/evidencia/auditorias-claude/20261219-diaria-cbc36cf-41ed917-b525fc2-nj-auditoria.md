# Auditoría diaria D33 (nj-auditoria) de cbc36cf..41ed917

COMMIT cdd5cb5 revisado
COMMIT 4d74cfe revisado
COMMIT 9be6397 revisado
COMMIT 8fd7a3e revisado
COMMIT 957128d revisado
COMMIT 285356c revisado
COMMIT 7a8122b revisado
COMMIT 9962440 revisado
COMMIT 60e9b79 revisado
COMMIT 4b663de revisado
COMMIT feb8949 revisado
COMMIT f66721d revisado
COMMIT d8cfb92 revisado
COMMIT a64a342 revisado
COMMIT a185765 revisado
COMMIT 593a807 revisado
COMMIT 5ebfa29 revisado
COMMIT 158ec2f revisado
COMMIT b4aeeb6 revisado
COMMIT 3f8cb50 revisado
COMMIT 7dd5d99 revisado
COMMIT 874bca7 revisado
COMMIT fd67030 revisado
COMMIT 50fbcaa revisado
COMMIT 41ed917 revisado
- P3 | f66721d | docs/evidencia/2026-12-19-lectores/dos-planes/FICHA-terna-dos-planes.md:44 | la ficha del lanzamiento 1 se comiteó con las filas de resultados desplazadas una posición y una cifra dentro de la frase inicial («Una ficha con un campo …»); d8cfb92 lo corrige, lo declara por escrito y toca de paso dos filas del bloque «Antes» (el tope de lanzamientos y esa frase) después de ver datos, contra «no se toca después de ver datos»; no cambia ninguna decisión, pero el bloque «Antes» ya no es el sellado
- P3 | 874bca7 | src/pipeline/hecho.ts:20 | main pasó por 3f8cb50, 7dd5d99 y 874bca7 con las fugas que nj-auditoria halló en cada ronda (hechos del caso con verbos de norma o de plazo que dejaban de disparar); solo el estado final 50fbcaa está verificado, así que ningún commit intermedio es un punto seguro para un bisect ni para un revert parcial
VEREDICTO: P1=0 P2=0 P3=2
--- EXPLICACIÓN ---
Declaración. Soy nj-auditoria, un agente de la misma familia de modelos (Claude) que quien escribió estos commits; el propietario lo autorizó el 18/12. Lo hice sin suite completa, sin Stryker y sin API; solo pruebas de un archivo, lectores sobre informes ya guardados y el código real con tsx.
Alcance. Tramo cbc36cf..41ed917, 25 commits (cdd5cb5, el primero, es la tanda 5 con sus incidencias en pjm). Todos están en la lista de COMMIT.
Independencia limitada. Verifiqué como auditor el HEAD de la rama hecho-plazos (tercera y cuarta pasada) antes de integrarla; aquí reviso su integración, no la repito. nj-auditoria escribió las tandas 1 a 5.
HECHOPREGUNTA (3f8cb50, 7dd5d99, 874bca7, fd67030, 50fbcaa). src/pipeline/hecho.ts, hecho.test.ts y los dos archivos del corpus de HEAD son idénticos a la rama claude/hecho-plazos (diff vacío). Con la función real en HEAD: las 25 fugas de mis dos pasadas anteriores disparan; las 12 formas de plazo o de norma sin hecho del caso no disparan; 0 de 219 hechos del corpus quedan sin disparar y 0 de las jurídicas disparan. Mis formas del P2 de plazos contractuales («¿Se cumplió el plazo de entrega?», «¿Venció el plazo de cumplimiento?», «¿Venció el plazo de garantía?», «¿Expiró el plazo de la opción de compra?», «¿Se ha publicado el decreto?») disparan como en main tras 50fbcaa; el P2 queda cerrado. Vitest de hecho.test.ts y hecho-corpus.test.ts: 1647 pruebas pasan. disparos-hecho.ts sobre 7ec9b0c7 dio lo mismo que main en la rama (9ab06138): sin-et-acta y sin-lsc-firma; no lo repetí sobre 50fbcaa. La mutación 85,97 % no la reejecuté.
ramas.mjs (a185765, 593a807, 5ebfa29). node --test herramientas/lib/ramas.test.mjs: 79 pruebas pasan, sin alcanzar el repo real. Leí el código de cierre: solo cierra lo que merge-tree --write-tree prueba contenido en main (mismo árbol) o lo que el registro de integración prueba; un conflicto o un árbol distinto lo deja abierto; antes de borrar deja la etiqueta archivo/<rama> en la punta, archiva eventos y tmp_codex, retira el worktree sin --force y borra la rama con update-ref sobre el sha evaluado (si alguien la movió, lo niega); revisa sucios (con skip-worktree), ignorados no regenerables, .lanzar.lock, procesos con su cwd dentro y 120 min de inactividad. El gancho solo lo lanza con tmp_codex/ramas-auto.on y espera 10 min entre ejecuciones; el fallo del spawn no tumba el inicio. No se pierde nada irrecuperable: la etiqueta conserva la punta. Límite: no sondeé el gancho real en una sesión nueva.
DOS_PLANES (957128d a a64a342, 158ec2f, b4aeeb6). La regla y los lectores se comitearon antes de los datos: la regla queda con sha256 649b614c desde 4b663de (19/12 03:54), el mismo hash en feb8949, f66721d, d8cfb92 y a64a342; dos-planes.py 39508835 desde 60e9b79. El lote 1 (c333818a) empieza a las 03:15:30Z (04:15:30 CET) y el lote 2 (9a6bad49) a las 03:26:11Z (04:26:11 CET), con revisionGit 8bcf1c5f. Los sha256 de r1 a r3 de la ficha coinciden con los archivos. dos-planes.py --decidir con la base 7ec9b0c7 y los dos lotes da no_integrar con los vetos de la ficha: P0 0/4/1 frente a 1/1/0 (máximo por réplica 3) y abstenciones correctas 25/21/24 frente a 24/24/25 (suelo 22); el lote 1 da repetir sin vetos; coste x1,24 y x1,27. prueba_dos_planes.py: ok. Los números de la ficha (aciertos 64/60/65 y 60/65/64, P0 0/1/3 y 0/4/1) coinciden con la salida del lector. Las correcciones de 7a8122b y 60e9b79 son anteriores a los datos y se declaran como errores propios. Las líneas sin atribuir de 158ec2f y b4aeeb6 son más prudentes que la versión anterior y coherentes con que el informe no guarda el plan de origen de cada bloque: no reconstruí la atribución por caso.
Agentes y caché (4d74cfe, 9be6397, 8fd7a3e, 41ed917). Los topes maxTurns y autoCompactWindow se añaden y se retiran con la página agentes-nj.md alineada (hoy sin topes, agentes fijos por rol, sin conectores). 41ed917 solo cambia la regla de gasto de los nueve agentes (ctx_batch). No pude comprobar que subagentPromptCacheTtl sea una clave que lea la versión instalada de Claude Code.
cdd5cb5. Registra las incidencias de la tanda 5 en pjm; sin hallazgo.
Lo que no pude comprobar. La mutación y la suite completa, que el planificador convierta a deber las formas de HECHOPREGUNTA, la atribución de los 9 P0 de DOS_PLANES a un plan, y la clave subagentPromptCacheTtl.
