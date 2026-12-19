# Auditoría diaria D33 (nj-auditoria) de b0dc679..8c64991

COMMIT 199bdcb revisado
COMMIT 286db67 revisado
COMMIT 1218dc3 revisado
COMMIT 701fe9f revisado
COMMIT 0b70e59 revisado
COMMIT 871041c revisado
COMMIT f4f768c revisado
COMMIT c912d86 revisado
COMMIT 7b0590e revisado
COMMIT 7bd1ee4 revisado
COMMIT 35524c4 revisado
COMMIT ca531d9 revisado
COMMIT cb697b1 revisado
COMMIT 31a736a revisado
COMMIT 9b3012d revisado
COMMIT 8c64991 revisado
- P2 | 7bd1ee4 | docs/conocimiento/paginas/ganchos.md:53 | «el push la sigue exigiendo» (también en el mensaje) no tiene código detrás: verificarPush (herramientas/verificar.mjs:292) y lefthook.yml:16-20 no consultan AUDITADO_HASTA ni ninguna auditoría, y el commit borra el único aviso y bloqueo mecánico de D33 (Stop) sin sustituto
- P2 | ca531d9 | .claude/agents/nj-d33.md:4 | nj-d33 declara model: opus, pero herramientas/lib/normas.mjs:98 deniega todo Agent con model distinto de sonnet y agentes-nj.md:16 y :35 siguen diciendo «Todos usan model: sonnet» y «model: 'sonnet'» (:31 dice Opus): el agente no se puede lanzar como Opus según la documentación ni según el gancho
- P3 | ca531d9 | .claude/agents/nj-terna.md:6 | nj-terna y nj-herramientas nacen con disallowedTools sin tools: y heredan los MCP de la sesión (Gmail, Slack, artifacts), el defecto que 286db67 acababa de documentar para otros dos agentes; arreglado después en 0aafe959 (HEAD), se anota para no perderlo
- P3 | ca531d9 | .claude/agents/nj-terna.md:33 | la ruta absoluta del home del propietario entra también en nj-d33, nj-herramientas y nj-terna (misma línea de «Reglas comunes»), repitiendo el P3 de 176a334 sobre un repo público; ya son nueve copias del bloque
- P3 | 7bd1ee4 | docs/DECISIONES.md:35 | la fila D33 sigue diciendo que se audita en cada tanda antes de cerrarla y no recoge la retirada del aviso y del bloqueo de cierre que el mensaje atribuye al propietario (18/12, 23:43): solo consta en ganchos.md y en el mensaje
- P3 | 7bd1ee4 | herramientas/lib/ganchos.test.mjs:3 | el commit borra el único uso de fast-check en el archivo (fc.assert) y deja import fc sin usar; eslint.config.mjs:25 ignora herramientas y nada lo detecta
- P3 | 0b70e59 | src/pipeline/plan.ts:156 | el mensaje dice que «una repregunta que pide otra versión no hereda el marco», pero solo se cumple con dos fechas distintas: con una sola fecha y «¿Y tras la reforma?» validarFechaDelPlan devuelve 2017-03-02 (igual que antes del commit, no es regresión)
- P3 | cb697b1 | docs/encargos/RECIBOS/20261219_F4-FECHAMARCO/REVISION.md:9 | cita la auditoría de nj-auditoria a las «00:40» (y la nota de medición lo repite) pero el commit es de 00:30:06 y el dictamen citado tiene mtime 00:30:05 (el nombre del archivo lleva 0040): la hora está mal escrita
- P3 | 35524c4 | docs/DECISIONES.md:10 | D3 y el mensaje dicen que ANTHROPIC_BUDGET_EUR pasa de 50 a 165 €, pero esa variable vive en .env.local (no versionado, no leído) y el commit no la toca: el tope efectivo no se puede comprobar desde el repo, y el cambio de 0,825 €/$ es un supuesto
VEREDICTO: P1=0 P2=2 P3=7
--- EXPLICACIÓN ---
Declaración: soy nj-auditoria, un agente de la misma familia de modelos (Claude) que quien escribió estos commits; el propietario lo autorizó el 18/12. Mi independencia es limitada en 701fe9f, 7b0590e y cb697b1: una instancia previa de nj-auditoria ya intervino sobre la rebaja de N305 (23:03) y la lectura de la terna 3 (dictamen 0040), y esos tres commits recogen sus correcciones.

Alcance. Tramo b0dc679..8c64991, 16 commits, todos con su línea COMMIT. El encargo menciona D32 v1 a v3, N305 con su reversión y el resultado de la base a 10: ninguno está en este tramo. N305 (5257e4af) y su reversión (db2f8312) van después de 8c64991, y D32 v1 a v3 y la base a 10 no figuran entre estos 16 commits; quedan para la tanda 5 y no los he auditado ni citado. Lo que sí hay: reglas de cita-corta y fecha-marco con guarda de concurrencia (199bdcb), fecha-marco v2 (1218dc3, 701fe9f), candidato 0b70e59, ficha y concurrencia 1 (871041c, f4f768c), informes y resultado de la terna 3 (c912d86, 7b0590e, cb697b1), embudo v2 con --concurrencia (31a736a), regla de norma-título (9b3012d) y los agentes (286db67, ca531d9, 8c64991). He superado los 40 turnos del encargo para cerrar los controles; lo declaro.

Qué verifiqué (sin API, sin suite, sin Stryker, sin pesado.mjs, sin pnpm eval)
- Orden regla y datos. Regla de fecha-marco en 199bdcb (22:27), v2 en 1218dc3 (22:57) y 701fe9f (23:04), ficha en 871041c (23:14), concurrencia 1 en f4f768c (23:19:48; fecha de autor igual a la de commit). El lote 66b31d05 arranca a las 23:24:57 CET (nombre 22-25-03Z) y sus informes se comitean en c912d86 a las 00:02:37. El sha256 de la regla en f4f768c empieza por 3e6aded5, el que cita el resultado; la regla solo cambia después (84354135, 7912235b), fuera del tramo. La regla de norma-título (9b3012d, 00:38:53) es anterior al primer lote posterior a 66b31d05 (7ec9b0c7, 01:15 CET). Los 11 sellos de la regla de fecha-marco coinciden en f4f768c y en HEAD; los 11 de norma-título coinciden en HEAD.
- Lectura con los lectores sellados. Repetí fecha-marco.py --decidir 9822d9af 66b31d05: veredicto integrar, F de 2/2/2 a 0/0/0, ref_distintas vacío, estable perdido pre-lsc-capital no atribuible, P0 de los objetivos 0. El embudo congelado sobre 66b31d05 con revisión f4f768cc da lote válido y aciertos 59, 57 y 63; indebidas 7, 13 y 8; P0 1, 1 y 3, y p0-historial.py no da P0 nuevo. Con el mismo embudo sobre eb1d8e3f, 07cd1ca1, 9822d9af y 66b31d05 la peor réplica es 57 en los cuatro lotes, como dice la corrección de cb697b1. Base 9822d9af: 59, 60 y 57 y indebidas 9, 11 y 14, como dice la nota. La decisión de 7b0590e decide con lo peor de 3 y se sostiene frente a su regla; el total no cambia y la nota lo dice.
- Guarda del diff: git diff --name-only c1e77182 f4f768c sobre src, tests y eval da plan.ts, bateria.test.ts y plan.test.ts, la lista máxima de la ficha. Gasto: 14,4367 menos 13,7950 son 0,6417 €, como dice c912d86.
- Rebaja de N305 (1218dc3, 701fe9f). La corrección de 701fe9f es honesta: reconoce que no se puede fijar qué se supo primero (319648ba medido a las 22:38, rebaja a las 22:45) y que la rebaja hace apta la rama solo P2-C. La terna no ve esa clase y se anuncia como límite. No la cuento como hallazgo nuevo porque la auditó antes nj-auditoria y la regla lo declara.
- Pruebas de los lectores nuevos, ejecutadas: prueba_lineas_citas, prueba_guarda_concurrencia, prueba_fecha_marco y prueba_norma_titulo dan ok; prueba_embudo_v2 da ok (6). Embudo v2 sobre 66b31d05 es idéntico byte a byte al v1 (cmp), y su diff con v1 es solo el docstring, argumentos() y el bloque principal, como dice el README; sellos 17fbea52, a4430403 y 44246e37 correctos.
- Concurrencia 10. Leí guarda-concurrencia.py entero. Sobre 68040639 (concurrencia 10): aplica true, 0 causas 429, un error técnico en la réplica 2 sobre 100 (1 por ciento no invalida: es la decisión ratificada), invalida false. Control: sobre 66b31d05 (concurrencia 1) aplica false. norma-titulo.py --decidir 66b31d05 66b31d05 da no_integrar por N (2, 2 y 1), como dice 9b3012d. lineas-citas.py --decidir 9822d9af 9822d9af da no_lanzar (M 0, 4 y 0: solo 1 de 3 réplicas con M al menos 1), como dice 199bdcb.
- plan.ts (0b70e59). plan.ts no cambia entre 0b70e59 y HEAD (git diff --quiet). Ejecuté la función real con casos propios, contra HEAD y contra el plan.ts de 0b70e59~1: con marco y año de atributo da la fecha del marco; marco futuro con dos fechas, comparación con hoy y año no atributo dan null; con una sola fecha y «¿Y tras la reforma?» da la fecha, igual que antes. Por eso es un P3 de mensaje y no una regresión. Una repregunta que no tenga forma retrospectiva («¿y el plazo para presentarlas?») da null (pide la fecha): conservador y declarado en el código.
- Gancho de cierre (7bd1ee4). Leí el cuerpo de verificarPush y git grep sobre herramientas/verificar.mjs, lefthook.yml, .claude/settings.json, normas.mjs y gancho.mjs: ninguno llama a pendientesDeAuditar, a leerMarcaAuditoria ni a AUDITADO_HASTA fuera de auditar-claude.mjs, auditoria.mjs y codex.mjs (la vía de Codex). La retirada la pidió el propietario, según el mensaje (no verificable); lo que no se sostiene es la frase que dice que el push compensa.
- Agentes. La sonda que cuenta es la de mi propia sesión: tengo tools cerrada y las herramientas diferidas no incluyen Gmail ni Slack, así que la lista cerrada con ToolSearch negado de 286db67 funciona en mi caso. En HEAD nj-terna y nj-herramientas ya llevan ToolSearch y los envíos de Gmail, Slack y artifacts negados (0aafe959), por eso el P3. El P2 de nj-d33 se sostiene en tres lecturas (nj-d33.md:4, normas.mjs:98 y agentes-nj.md:16/:35); no sé si el parámetro model del lanzamiento pisa el frontmatter, así que no afirmo cuál es el modelo efectivo. El commit 3df966b8 retiró nj-d33 después. f44419f1 corrigió el esfuerzo por defecto de 8c64991 (medium para todos): por eso no lo cuento.
- Privacidad: grep de claves (sk-ant, ghp, AKIA, xox, Bearer) sobre lo añadido: sin resultados; los tres informes de c912d86 no contienen la ruta del home. Las rutas del home están solo en los agentes.

Lo que no pude comprobar
- Cifras de suites (793/793, 4562, 445/445), de mutación (98,53 por ciento de plan.ts) y que pnpm verificar diera rc 0: no ejecuté suites ni Stryker.
- ANTHROPIC_BUDGET_EUR, que vive en .env.local (no lo abrí), y las citas del propietario (excepciones, 23:27, 23:43, 23:49, 23:52), que son registros de Dirección sin fuente independiente en el repo.
- Que el arnés listara los agentes nuevos (ca531d9) y que el propio gancho deniegue pnpm eval a nj-terna.
- Las revisiones de nj-calidad y los informes citados están en tmp_codex (ignorado por git): un tercero no puede verlos. Los 88 archivos sin .pendiente y que no se abriera el log antes de comitear los informes (c912d86) los tomo de la nota.
- El detalle línea a línea de los lectores nuevos (cita-corta, norma-título) y de plan.test.ts (534 líneas): ejecuté sus pruebas y sus decisiones sobre lotes reales, pero no los leí enteros.
- Los JSON de eval/resultados no los leí; solo ejecuté los lectores sobre ellos.
