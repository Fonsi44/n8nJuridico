# Auditoría diaria D33 (Opus) de 38a63ab..d5cb8ab

COMMIT bae4b8b revisado
COMMIT 33451a7 revisado
COMMIT 0e3f39e revisado
COMMIT dcebb2c revisado
COMMIT 64f5061 revisado
COMMIT e4a6bf3 revisado
COMMIT 663440a revisado
COMMIT d94bf15 revisado
COMMIT e54da6f revisado
COMMIT 8648d32 revisado
COMMIT e5d5354 revisado
COMMIT d5cb8ab revisado
- P2 | 663440a | docs/evidencia/2026-12-16-medicion-diagnostica.md:970 | la regla de A2d exige 2 casos distintos, pero evaluar_a2d.py, sellado, decide «adoptar» sin esa condición y su prueba fija lo contrario
- P3 | 663440a | docs/evidencia/2026-12-16-medicion-diagnostica.md:969-974 | el mensaje solo anuncia la REVISION y no dice que cambia la regla de adopción de A2d
- P3 | 64f5061 | docs/evidencia/2026-12-16-medicion-diagnostica.md:964 | el resultado dentro de muestra (5 pares metidos, «adoptar») y la paridad 309/309 de e4a6bf3 no se versionan
- P3 | 64f5061 | docs/evidencia/2026-12-18-lectores/reejecucion/reejecutar_v2.ts:123 | la salida guarda process.cwd(), una ruta absoluta local, en un JSON pensado para versionarse en un repo público
- P3 | 33451a7 | herramientas/lib/auditar-claude.mjs:245 | plegar no quita invisibles ni guiones Unicode: un nivel con guion U+2010 o con un carácter de anchura cero no se detecta
- P3 | 8648d32 | src/pipeline/premisa.ts:28-38 | el extractor de cifras copia a mano el de src/core/audit.ts; es la duplicación aprobada y la vigila una tabla
- P3 | 8648d32 | src/pipeline/run.ts:461 | activa por defecto un segundo cambio de producto antes de medir el del prompt de 0e3f39e, contra D34
- P3 | e5d5354 | src/pipeline/premisa.ts:48-52 | contradice quita un «Sí» correcto cuando la pregunta trae una cifra legítima distinta de la citada, y ningún test lo cubre
VEREDICTO: P1=0 P2=1 P3=7
--- EXPLICACIÓN ---
Alcance: solo he leído los parches y el árbol actual del repo. No he ejecutado tests, ni mutación, ni huellas sha256. Ninguna cifra de los mensajes (36/36, 251, 157/157, 88,40 %, 309/309, 5 disparos en 66 informes) está comprobada por mí. El árbol de trabajo va por delante de d5cb8ab: los números de línea que cito son los del commit según su parche, que en premisa.ts y en la nota coinciden con el árbol actual. En run.ts esa línea hoy es la 492. En auditar-claude.mjs el archivo ya está reescrito.

Sobre la independencia: una búsqueda sin filtro en docs/evidencia me sacó una línea de una auditoría anterior en la carpeta auditorias-claude. No la he usado para ningún hallazgo y después excluí esa carpeta.

bae4b8b: los dos JSON no se me dan, así que no afirmo nada de su contenido. La tabla de la nota es coherente con la regla que cita (ninguna variante cumple «cero oros sacados»).

Regla de A2d (el hallazgo de nivel medio):
- 663440a añade a la nota «al menos 3 pares de al menos 2 casos distintos». También promete informar los oros sacados de pares no aprobados.
- El script sellado en 64f5061 no implementa ninguna de las dos cosas. evaluar_a2d.py:73 adopta con 3 pares de cualquier caso. prueba_evaluar_a2d.py:29-30 afirma que tres pares del mismo caso dan «adoptar». Y la salida no tiene ningún campo de oros sacados de no aprobados.
- La nota resuelve el conflicto diciendo que la lista prevalece sobre el campo decision. Eso deja la misma regla en dos sitios con resultados opuestos, y la lectura manual se hace después de ver los datos.
- En el árbol actual existen evaluar_a2d_v2.py y evaluar_a2d_v3.py, que lo corrigen, pero no están en el tramo. e54da6f reconoce que el mensaje de 663440a mezcló los cambios. No puedo comprobar que entraran «antes de ningún dato».

Ruta absoluta en reejecutar_v2.ts: la línea es la de writeFile, que guarda raizRevision con process.cwd(). Puede llevar el nombre de usuario local a un repo público (D16). No sé si alguna salida versionada la contiene.

33451a7: endurece el analizador y no lo debilita. Aun así, la versión del commit no quitaba los caracteres de formato ni los guiones de la categoría Pd. La versión actual del archivo sí lo hace (línea 322), lo que confirma el hueco.

Extractor de cifras de 8648d32: CARDINALES, DIGITOS, PREFIJO_COMPUESTO y CIFRA son idénticos a src/core/audit.ts:19-30. Es una decisión explícita, para no cambiar la huella del instrumento, y la vigila la tabla de equivalencia. Lo anoto solo porque el encargo pide señalar toda duplicación de una regla.

Contrato de la respuesta: run.ts tiene una sola salida de respuesta, y pasa por corregirConfirmaciones. finalText es la unión con saltos de línea de las frases aprobadas (src/core/audit.ts:109 y run.ts:398). Por eso rehacerlo línea a línea casa con las frases, salvo que una frase contenga un salto de línea interno.

D34: el propietario pidió «un experimento cada vez, con control y variante». 0e3f39e (prompt) y 8648d32 (posproceso) entran en main activos y ninguno se mide por separado antes del otro. La medición conjunta posterior está fuera del tramo.

contradice: el fallo lo deduzco leyendo el código, sin ejecutarlo. Un ejemplo: «Llevo diez años, ¿puedo…?» contestado con «Sí, …«…cinco años…»». En años, la pregunta y la cita no comparten ninguna cifra, así que dispara y quita el «Sí». Las cifras que da el commit sugieren que hoy el impacto es bajo.

e5d5354: «pnpm verificar --sin-mutantes» más Stryker focal es el modo previsto (herramientas/lib/codex.mjs:19), y el 88,40 % supera el corte del 85 %. Según su propio mensaje, el estado de 8648d32 estaba por debajo del 85 % (56,73 % y 82,32 %). No puedo comprobar si esos números se refieren a ese commit ni si la puerta del push se aplicó al rango.

dcebb2c: autoriza por escrito que un test del pipeline importe el juez. No encuentro la regla que exige esa autorización, así que no la evalúo.

No he visto secretos ni datos personales en los parches.
