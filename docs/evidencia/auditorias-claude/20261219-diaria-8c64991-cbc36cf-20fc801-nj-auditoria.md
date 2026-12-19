# Auditoría diaria D33 (nj-auditoria) de 8c64991..cbc36cf

COMMIT f44419f revisado
COMMIT fe1ab36 revisado
COMMIT 534d75a revisado
COMMIT b8ad9f4 revisado
COMMIT 2b64359 revisado
COMMIT d92ad81 revisado
COMMIT eb0ea69 revisado
COMMIT 8435413 revisado
COMMIT 5257e4a revisado
COMMIT db2f831 revisado
COMMIT 7912235 revisado
COMMIT 4b36ef1 revisado
COMMIT 3df966b revisado
COMMIT 6bb16a5 revisado
COMMIT 52c1ddc revisado
COMMIT 0aafe95 revisado
COMMIT cbc36cf revisado
- P3 | 3df966b | herramientas/auditar-claude.mjs:299 | el nombre del dictamen del agente lleva hoy() (UTC), así que un reintento otro día no encuentra las incidencias registradas y las duplica en pjm, contra el comentario de esa línea y la página auditoria-diaria-d33 («no duplica»)
- P3 | cbc36cf | docs/DECISIONES.md:35 | el arreglo del P3 de 7bd1ee4 deja en la fila D33 la frase «La herramienta aún no avanza AUDITADO_HASTA por esa vía» (incidencias 0373 y 0390 sin arreglar) y fecha el paso a nj-auditoria por tandas en el 18/12, cuando 3df966b lo fija el 19/12
- P3 | b8ad9f4 | docs/evidencia/2026-12-19-lectores/base-c10/REGLA-terna-base-c10.md:3 | la regla sellada dice «Estado: sin commit» y que la ficha está «(vacía)»; el texto comiteado ya no es cierto y no se puede corregir sin volver a sellar
- P3 | 2b64359 | docs/evidencia/2026-12-19-lectores/base-c10/FICHA-terna-base-c10.md:16 | la ficha declara ANTHROPIC_BUDGET_EUR en 212 como tope de D3 decidido por el propietario, pero docs/DECISIONES.md:10 sigue en 165 provisional; la decisión solo consta en pjm y el tope efectivo (.env.local) no es comprobable
- P3 | 4b36ef1 | docs/evidencia/2026-12-16-medicion-diagnostica.md:1345 | la nota decide solo N305; la línea anterior agrupaba N305 con N501-N504 como pendientes del propietario y esos cuatro ya no aparecen en las dos notas editadas, sin decir si la decisión del 01:38 los alcanza
- P3 | 0aafe95 | docs/conocimiento/paginas/agentes-nj.md:20 | el arreglo de la incidencia 0412 niega ToolSearch y cuatro MCP por nombre, pero la página sigue diciendo «Sin red» de nj-fuentes y nj-laboratorio, que conservan Bash (sin deny ni tools:) y pueden usar curl
VEREDICTO: P1=0 P2=0 P3=6
--- EXPLICACIÓN ---
Declaración. Soy nj-auditoria, un agente de la misma familia de modelos (Claude) que quien escribió estos commits; el propietario lo autorizó el 18/12. He superado los 40 turnos del encargo (unas 55 llamadas) para cerrar los controles; lo declaro.

Independencia limitada. Cinco commits implementan o registran la vía con la que se avanza este dictamen o los hallazgos de nj-auditoria: 3df966b (tramo y avanzar --dictamen-md), 6bb16a5 (sus pruebas), 52c1ddc, 0aafe95 y cbc36cf (registran y arreglan hallazgos de tandas previas). Una instancia previa de nj-auditoria escribió las tandas 1 a 4; esta lectura las verifica, no las repite.

Alcance. Tramo 8c64991..cbc36cf, 17 commits, todos con su línea COMMIT en el orden del INDICE. Sin suite, sin Stryker, sin pesado.mjs, sin pnpm eval y sin API. Solo ejecuté pruebas de un archivo (advisor, ganchos y auditar-claude, de herramientas/lib), los lectores sellados sobre informes ya guardados y sondas del gancho con un HOME vacío; git status quedó limpio.

Lo que verifiqué
- Regla antes de datos (terna base a concurrencia 10). La regla se comitea en b8ad9f4 (01:11:07); su sha256 en ese commit y en HEAD empieza por 142430eb, el que cita eb0ea69. La ficha va en 2b64359 (01:13:28), añade solo ese archivo, y entre b8ad9f4 y 2b64359 no cambia nada más. El lote 7ec9b0c7 arranca a las 00:15:20Z (01:15:20 CET) con revisionGit 2b643594 y concurrencia 10; sus tres informes se comitean en d92ad81 (01:20:03) con los mismos sha256 que hay en disco (00772fdf, 26cc2e4c, 0a2f2f6c) y no se tocan después. Los 12 sellos de la regla coinciden con los archivos de HEAD. git diff de src, tests, eval (sin resultados), package.json y pnpm-lock entre f4f768c y 2b64359 sale vacío.
- Lectura con los lectores sellados. base-c10.py --decidir con la base 66b31d05 y el lote nuevo da usable: aciertos 59, 57, 63 frente a 59, 64, 57, rango conjunto 7 (tope 13), medias 59,67 y 60,0, guarda sin 429 y sin errores técnicos, peor réplica de la base 57. El embudo v2 con --concurrencia 10 da lote_valido true. prueba_base_c10 da ok. Control: base-c10.py --antes con un SHA que cambia src (5257e4af) da no_lanzar por código; con 2b643594 da lanzable. norma-titulo.py --decidir sobre 7ec9b0c7 da no_lanzar («los dos casos ya tienen la norma en las tres réplicas»), como dice eb0ea69. La decisión usa los lectores sellados; el rango conjunto incorpora lo peor de las réplicas.
- N305 y reversiones. git diff entre 5257e4af~1 y db2f8312, y entre 84354135~1 y 7912235, sale vacío en todo el árbol: los dos reverts restauran los bytes anteriores. plan.ts, plan.test.ts y run.test.ts de HEAD son idénticos a los de 0b70e59 (el candidato de la tanda 4). Ningún informe de eval/resultados lleva como revisionGit 5257e4af, 84354135, db2f8312 ni 7912235: no se midió nada con esa regla y no hay datos sobre ella. La fila P1-5 de run.test.ts (2027-01-01 conserva su fecha) sostiene lo que dice 4b36ef1. Los reverts no llevan motivo ni prueba en su mensaje; el porqué está en 4b36ef1. No lo cuento como hallazgo.
- D32 versión 3 (534d75a). Leí el diff de gancho.mjs y advisor.mjs. Sondas con el gancho real y HOME vacío: un subagente (agent_id) con pnpm eval da deny; con Write en docs/evidencia del principal da deny; en un worktree de trabajo con la misma ruta da «consulta antes al advisor», igual que el hilo principal; Bash ls pasa. La disposición <sesión>/subagents/agent-<id>.jsonl existe en este equipo. advisor.test (66), ganchos.test (14) y auditar-claude.test (55) pasan en HEAD. Una sonda con sh -c «pnpm eval» pasa: es el límite de los envoltorios que gancho-advisor.md:35 ya declara, no lo cuento. eval/judge.ts no entra en RUTAS_ADVISOR (normas.mjs:117), así que mi sonda sobre esa ruta no prueba nada de la v3 y la descarto.
- Retirada de nj-d33 y D33 por tandas (3df966b, 6bb16a5). El archivo nj-d33.md no existe en HEAD; las menciones que quedan dicen que se retiró. No hay launchd de D33 activo (solo sincronizar-boe). La ruta --dictamen-md no acredita autoría ni modelo: está declarado en el código y en la página, y lo ampara la decisión del propietario del 19/12; no es un hallazgo, pero conviene que Dirección lo tenga presente (esta misma vía avanza este dictamen). 3df966b y 6bb16a5 se escribieron a las 01:23 y 01:28 y se comitearon a las 01:44:48 sobre 4b36ef1 (rebase): las cifras de su mensaje (458/458, 100 % de mutación) son de antes; yo ejecuté el archivo en HEAD, 55/55, y no pude comprobar Stryker.
- Tandas 1 a 4 (52c1ddc, 0aafe95, cbc36cf). La marca es a2b1d2ba, b0dc6797 y 8c64991f en cada commit, y cada dictamen cubre sus commits. Los sha256 de los mensajes (0949e660, 36ce63f7, 7561b1fc, 28f86566) son los del archivo de tmp_codex; las copias versionadas llevan en el nombre el sha del texto recortado (25b8392, 89b301d, 85c524a, ffb885f) y una cabecera, así que no se pueden casar por nombre. Los hallazgos P2 y P3 arriba de los cuatro dictámenes suman 47 (12, 11, 15 y 9) y las 47 tienen su incidencia versionada en .projectmem/issues (por nivel y sha7); los commits añaden 23, 15 y 9 archivos de incidencia, que casan. Los «- P2» de más que cuenta grep en las tandas 2 y 3 están bajo el separador y son plan de acción, no hallazgos.
- Arreglos verificados (D33: el auditor verifica el arreglo).
  - Incidencia 0426 (P2 de ca531d9, nj-d33 con model opus): resuelta al borrar nj-d33.md en 3df966b; agentes-nj.md:16 dice sonnet para todos y coincide con los frontmatter. Se puede cerrar con pjm fix --issue 0426.
  - Incidencia 0425 (P2 de 7bd1ee4, «el push la sigue exigiendo»): arreglo documental correcto en fe1ab36 y cbc36cf (ganchos.md:53, auditorias-claude.md, ganchos-codex.md). No hay sustituto mecánico: verificar.mjs, lefthook.yml y .github no contienen «audit». Se puede cerrar como corrección de texto; el control retirado sigue sin sustituto.
  - Incidencia 0427 (P3 de ca531d9, nj-terna y nj-herramientas sin lista cerrada): los cinco agentes sin tools: llevan ToolSearch, Gmail, Slack y los dos de publicación de artifacts en disallowedTools en HEAD. Ver el límite abajo.
  - Incidencia 0413 (P2 de c261bad, relanzamiento «autorizado»): la nota de la terna 1 dice ahora «ratificó a las 21:09, ya en marcha (se lanzó a las 20:58:51)»; el lote 9822d9af empieza a las 19:58:57Z (20:58:57 CET), coherente. Se puede cerrar.
  - Incidencia 0412 (P2 de 176a334, «Sin red» falso por configuración): cerrada solo en parte (ver el P3 de 0aafe95); la página no cambió.
  - Incidencias 0429 (P3 de 7bd1ee4, fila D33) y la de fc sin usar: ganchos.test.mjs ya no importa fast-check ni usa fc (14/14); la fila D33 se corrigió a medias (ver el P3 de cbc36cf). Incidencias 0428 y 0416 (ruta absoluta del home en los agentes): siguen: los 8 agentes la llevan en HEAD.
  - Ninguna de las incidencias D33 del 19/12 tiene evento fix en .projectmem/events.jsonl, incluidas las dos cuyo arreglo está comiteado; Dirección debe cerrarlas con pjm fix --issue <n> (nunca sin número).
- 0aafe95, límite. Los cuatro MCP denegados por nombre son solo una parte de lo que cuelga de la sesión; lo que cierra el resto es ToolSearch denegado. No pude sondear las herramientas efectivas de esos cinco agentes desde mi sesión, y mi propio prompt de esta sesión aún dice «nj-d33 (Opus)» en el arranque: el arreglo está en el archivo del repo, no en el prompt ya cargado.
- Ficha y 212 €. La ficha de 2b64359 declara que ANTHROPIC_BUDGET_EUR pasó de 50 a 212 y que no entra en la configuración que compara el lector; la regla exige «ninguna variable» y la ficha lo declara en vez de ocultarlo. La decisión consta en pjm (evento del 19/12 00:55, «230 $ en la consola»), no en DECISIONES. Es la misma deriva que la incidencia de 35524c4 (tanda 4), con otra cifra.

Lo que no pude comprobar
- Gasto de 0,6393 € de eb0ea69 y el de 0,6417 € de tandas previas; la suite completa y las cifras 451, 458 y 807; la mutación (Stryker 100 % de 6bb16a5, 91,67 % de 5257e4a); la sonda de herramientas efectivas de los cinco agentes; el contenido de .env.local (no lo abrí); las citas del propietario (00:53, 01:07, 01:38, 01:00) y que no se abriera el log de eval antes de comitear los informes (d92ad81): salen de los mensajes de Dirección, sin fuente independiente en el repo.
- Los JSON de eval/resultados no los leí enteros: solo ejecuté los lectores sobre ellos. Las notas de nj-calidad citadas en los mensajes están en tmp_codex (ignorado por git).
- El detalle línea a línea de base-c10.py, lote_sintetico.py y azar-rango.py: ejecuté su prueba y sus decisiones, no los leí enteros.
