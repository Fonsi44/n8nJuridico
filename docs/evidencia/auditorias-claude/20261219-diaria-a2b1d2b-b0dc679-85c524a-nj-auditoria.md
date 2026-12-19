# Auditoría diaria D33 (nj-auditoria) de a2b1d2b..b0dc679

COMMIT de1fbdf6a82b8a7415e0e37ddd41f218721bff00 revisado
COMMIT d117cad2fcecb7af1b7ceeb6da24441e60ba4688 revisado
COMMIT 4faba51cf9c5c1905504e92a92aaf74180453593 revisado
COMMIT db812915d44a5ef3244d67680f060fe14d1ef1bc revisado
COMMIT e0943cfd65a7a295d1b9546235d650f368012136 revisado
COMMIT 109e1977ad77566139781c4fa00cfea1f9b824a0 revisado
COMMIT 02b519257a4f96b7e464192cc9a18de0357dbde6 revisado
COMMIT 176a334b0805f854b944a7f970bb4c877fb423c6 revisado
COMMIT e6b21e475fac9326d5644c16bfbba11618d9752f revisado
COMMIT ac0325a9cd5adc2a9fd4c1fea864b9225db8157b revisado
COMMIT c261bad5907006ebc7b62a57289b9b328511dfbc revisado
COMMIT 243e85d87bb64561a887bfc8ebb97ef1b10f6353 revisado
COMMIT 9e6ca8e0a8346e882c2bd0bd89986bca0a8998bb revisado
COMMIT 129981e38f5f8d27810f945c471de6bde39b8891 revisado
COMMIT 035a9418afc66db8b077356b9e4224a31a50c4c3 revisado
COMMIT b0dc6797172576daf07a7ad2a649092ed6e680b1 revisado
- P2 | d117cad | src/pipeline/hecho.ts:6 | PREGUNTA_DE_HECHO trata como hecho del caso preguntas jurídicas de plazos y el chat se abstiene: con la función real, «¿Caducó la oferta si pasaron 3 meses?» frente a «¿Puede aceptarse la oferta tras 3 meses?» da true, y el test de 4faba51 fija como positivo «¿Ha caducado ya la acción para impugnar ese acuerdo?»; sin medir fuera de la batería
- P2 | 4faba51 | src/pipeline/hecho.ts:11 | HECHO_DE_LA_NORMA solo cubre el pretérito simple: «¿Ha entrado en vigor la reforma?», «¿Se ha derogado el artículo 38?», «¿Se ha publicado…?» y «¿Ha sido modificada la ley?» con autónoma de validez siguen disparando (true, reproducido), aunque el mensaje dice que el P3 de la revisora queda cerrado
- P2 | 176a334 | .claude/agents/nj-fuentes.md:6 | «Sin red» (docs/conocimiento/paginas/agentes-nj.md:20-21) es falso por configuración: nj-fuentes, nj-laboratorio y nj-motor solo usan disallowedTools y heredan los MCP de la sesión (Slack, Gmail, firecrawl), la misma herencia que el mensaje corrige solo para nj-calidad y nj-auditoria
- P2 | c261bad | docs/evidencia/2026-12-16-medicion-diagnostica.md:1279 | la nota da por autorizado el relanzamiento tras el «paralo todo» de las 20:43, pero la única constancia (evt_a9934aa5, 21:09 CET) es posterior al lanzamiento de las 20:58:51 CET y la nota no lo dice
- P3 | d117cad | src/pipeline/hecho.ts:6 | el detector no reconoce paráfrasis naturales del mismo hecho: «¿Fueron firmadas las cuentas…?», «¿Hizo el arrendador las obras?», «¿Han suscrito…?», «¿Se ha inscrito…?» y «¿Están firmadas…?» dan false con autónoma «¿Deben…?», así que el P0 de sin-lsc-firma solo se cierra para la redacción «Firmaron»
- P3 | 02b5192 | docs/evidencia/2026-12-18-lectores/a2d-hecho/REGLA-terna-a2d-hechopregunta.md:200 | la regla sellada dice «las 8 de e975eb40, 0,1 €» y la suma real son 0,0265 € (8 filas) y 0,0279 € (9 filas); e6b21e4 corrige 8 a 9 en su nota pero no dice que el 0,1 € estaba mal
- P3 | 176a334 | .claude/agents/nj-publicacion.md:28 | la ruta absoluta del home del propietario entra en los seis agentes (líneas 28 a 42 según el archivo) en un repo público, y nj-publicacion exige en la línea 24 «ni rutas privadas nuevas»: el commit añade seis archivos con esa ruta
- P3 | 176a334 | .claude/agents/nj-motor.md:26 | el bloque «Reglas comunes» está copiado en los seis agentes y ya diverge (cinco con la misma huella y uno distinto) y remite a NORMAS.md y TRASPASO en tmp_codex, ignorado por git (.gitignore:10), no versionado
- P3 | 035a941 | docs/encargos/RECIBOS/20261218_D33-NOLEIDOS/REVISION.md:10 | el mensaje dice «con el visto bueno de nj-auditoria y nj-calidad (sin P1 ni P2)», pero el archivo recoge un P2 de nj-auditoria que nj-calidad, revisora del trabajo del propio motor, rebajó a P3 en la línea 14 sin arreglo
- P3 | 129981e | herramientas/lib/auditar-claude.test.mjs:523 | sobrevive el mutante \.json a \.json? de NO_LEIDO (reproducido: «docs/evidencia/a.jso» pasa a no leído y ningún test lo detecta) y 035a941 lo deja abierto, contra la norma 10 (matar los supervivientes a mano antes de comitear)
- P3 | de1fbdf | docs/encargos/RECIBOS/20261218_F4-COBERTURA-CLASIFICADOR/REVISION.md:11 | la cobertura del CLI se sube con Postgres simulado y la revisión es solo de la coordinadora (línea 5), contra la preferencia del propietario de datos reales y sin dobles que solo suben cobertura (memoria del repo, no consta en DECISIONES)
- P3 | 9e6ca8e | docs/evidencia/2026-12-16-medicion-diagnostica.md:1307 | «de los 14 que hoy caen en verificador o auditoría» no cuadra con el embudo reproducido (verificador 3+1+2 y auditoría 1+3+5 suman 15); el cruce por par viene de un super script no versionado
- P3 | 9e6ca8e | docs/evidencia/2026-12-16-medicion-diagnostica.md:1308 | la nota atribuye a variación entre ternas lo que sube después de selectBlocks, pero anuncia la bajada en artículo (28 a 14 pares) como mejora de A2d sin control de esa misma variación; la regla lo permite, el texto debía decir que es por mecanismo
- P3 | 9e6ca8e | docs/evidencia/2026-12-16-medicion-diagnostica.md:1315 | el lote se midió en c1e77182, que no es ancestro de main; la equivalencia con e6b21e4 depende de una etiqueta y una rama de respaldo locales, no versionadas, y un tercero no puede repetir ese git diff
- P3 | 243e85d | docs/conocimiento/paginas/ganchos.md:58 | la viñeta «hora» queda truncada («inyecta TZ=Europe/Madrid date») sin decir qué inyecta ni dónde se prueba, y el archivo queda justo en 6144 bytes, el tope que el mensaje cita
VEREDICTO: P1=0 P2=4 P3=11
--- EXPLICACIÓN ---
Declaración: soy nj-auditoria, un agente de la misma familia de modelos (Claude) que quien escribió estos commits; el propietario lo autorizó el 18/12. Además nj-auditoria ya intervino antes sobre 02b5192, 9e6ca8e y 035a941, así que mi independencia sobre esas tres piezas es limitada. Tramo: a2b1d2b..b0dc679, 16 commits, todos con su línea COMMIT. Audito lo que hay en main, no los hashes anteriores a la reescritura.

Qué verifiqué (órdenes reproducibles, sin API, sin suite ni Stryker)
- Huella de la regla y de los lectores. La regla de la terna 1 tiene sha256 4e3db959… y los 13 lectores coinciden con los sellos que lista (comprobado con shasum sobre e6b21e4: acf17b76, 942cb310, 3608b157, 36ca84b5, 00db4ea5, ece5ca44, a47f54a9, c1842ce1, 1e98d026, 5f4c566c, 39ad195d, daf99ab7, 8918c946).
- Orden temporal. Regla 109e197 (20:23 CET) y enmienda 02b5192 (20:35) son anteriores al lanzamiento (20:58:51) y a los informes (21:37 y commit 21:42). La excepción a D34 queda registrada en evt_0860fd17 (20:29:38 CET): posterior a 109e197 y anterior a la enmienda 02b5192, que es la que la cita; por tanto la regla se enmendó antes de los datos. Los informes están intactos desde ac0325a (git diff --quiet sin salida) y sus sha256 empiezan por d8acc81e, 7383a426 y c5d6d646, como dice la nota.
- Lectura con los lectores sellados. Repetí articulo-casos.py, disparos-hecho.ts con firma-hecho.py, el embudo de réplicas y p0-historial.py sobre el lote 9822d9af y la base 07cd1ca1. Reproduzco: pares perdidos en artículo 6, 4 y 4 (base 8, 9 y 11; peor réplica 6, umbral 8); firma de HECHOPREGUNTA en sin-lsc-firma en 3 de 3 y sin firma ni disparo fuera de los dos casos; sin-et-acta aprobado; estables perdidos 0 (los no aprobados son disjuntos entre réplicas); P0 nuevo ninguno; suelo 59, 60 y 57; tabla de aciertos, cobertura, abstenciones indebidas y P0 idéntica a la de la nota; prueba_firma_hecho.py dice ok. La decisión de c261bad se sostiene frente a su regla y decide con lo peor de 3.
- Árbol medido. git diff --stat entre c1e77182 y e6b21e4 sobre src, eval, tests y docs/evidencia está vacío (solo difieren .claude/agents, .agents/skills y una página de conocimiento). La guarda del diff da exactamente hecho.ts y run.ts tanto en db81291 como en e6b21e4.
- Gasto. 13,7950 menos 13,1564 son 0,6386 €, como dice carga.md.
- Hora inyectada (243e85d). Mi propio arranque de subagente recibió «Fecha y hora reales… sábado 19/12/2026 01:49:08 CET», que coincide con date; la salida es JSON válido. El gancho UserPromptSubmit no lo pude observar.
- Código de HECHOPREGUNTA. Ejecuté la función real con casos propios (sin red): los resultados de los P2 y P3 de hecho.ts salen de ahí. Sin cambios posteriores: hecho.ts de 4faba51 es igual al de HEAD.
- Marcas D33 (e0943cf y b0dc679). El rango cc6aab5..38a63ab tiene 1 commit y el dictamen lista 1; el de 38a63ab..d5cb8ab tiene 12 y el dictamen lista 12. Con P2=1 la marca avanza según D33 (solo P1 bloquea); no encontré incumplimiento. No comprobé que las incidencias #0379 a #0386 existan en pjm.
- 129981e: la expresión NO_LEIDO y su prueba con git real son coherentes; el mutante que sobrevive está reproducido con node.

Notas sobre los hallazgos
- Los dos P2 de hecho.ts son de producto, no de la batería: HECHOPREGUNTA se aplica a todo usuario. La regla de la terna solo exige que no dispare en casos respondibles de la batería (0 de 927 pares), y eso se cumple; no mide la tasa de falsos positivos con preguntas reales. Aceptar la regla es correcto, pero la nota debería declarar el límite.
- P2 del relanzamiento: el tiempo de un evento de pjm es el del registro, no necesariamente el de la frase del propietario. Lo marco porque la propia nota de nj-auditoria del 18/12 (evt de las 21:15) decía que faltaba constancia escrita y la constancia es posterior al lanzamiento. Si Dirección tiene la hora del «sí» anterior a las 20:58, baja a P3.
- P2 de agentes: no hice sonda sobre las herramientas efectivas de nj-fuentes, nj-laboratorio y nj-motor; me baso en que el mensaje de 176a334 reconoce que sin lista tools los agentes heredan Gmail, Slack y artifacts. En mi propio caso la lista cerrada sí funciona.
- Duplicación de reglas: el bloque común está seis veces (no es la duplicación aprobada de otras piezas).

Lo que no pude comprobar
- Cifras de suites, de mutación (96,36 %, 89,71 %, 98,31 %), 4093 pruebas, 872/872 y el recuento «35» y «43» de tests de hecho: no ejecuté suites ni Stryker.
- Los lectores y el test de 109e197 y 02b5192 los ejecuté y reproduje, pero no los leí línea a línea.
- Que el propietario dijera lo que cada evento de pjm le atribuye (excepción a D34, autorización del relanzamiento, retirada de la lectura de JSON): son registros de Dirección, sin fuente independiente en el repo. DECISIONES.md no recoge ninguna de las tres.
- Las revisiones independientes citadas en los REVISION.md y las salidas crudas de la lectura están en tmp_codex (ignorado por git); no las usé como prueba de nada y un tercero no puede verlas.
- Cómo se reescribió main (76d9a2ad a 176a334b) no se ve desde el árbol; solo comprobé la equivalencia de árboles que indica la nota.
- Que el lanzamiento abortado de las 20:37 a las 20:43 no dejó informes: confío en la nota, no hay archivos en eval/resultados con esa fecha.
- Las incidencias existentes #0399 y #0379 a #0386 no se duplican aquí.
