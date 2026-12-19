# Auditoría diaria D33 (nj-auditoria) de d5cb8ab..31df2d7

COMMIT e861d5e97293364de34d5386572bc4fadb3355a0 revisado
COMMIT 48358c7214f60bbe4262b763fa3c628268cc7e46 revisado
COMMIT 5f0cce09e9e23b90a15e173702993cc73847ce6a revisado
COMMIT 87f35d4e328fb1da3aa42781746bec355039a3ee revisado
COMMIT 1fc092ad9bcc1390418ad41529217f0c898697ac revisado
COMMIT 599500c12ab1b1618d0c22ba47b48bae1d78cf3a revisado
COMMIT 16b1c19a3d9d24d83968f994f282def11cf42936 revisado
COMMIT e66682101b29add06723f149538272e4ab3fa605 revisado
COMMIT 6ec73c07e5639a7e46ed0d68ac14a40464bf3245 revisado
COMMIT f5c58c0b274b74738561afdf27f384f0063d6de3 revisado
COMMIT 7749a80399671a9e9200f66ba5dc362b3dd43528 revisado
COMMIT af3ba0110526cd73372738a906c0d32cbd23a207 revisado
COMMIT 8fe125ca0d8cd33257d86a5662e2e18e7f7f444c revisado
COMMIT f024ce7c2c5d3c85bbfa29609d473a7ec971bc38 revisado
COMMIT 31df2d7ae45bec4589073d2774f0d3c4458fc8df revisado
- P2 | 6ec73c0 | docs/evidencia/2026-12-16-medicion-diagnostica.md:1014 | afirma que evaluar_titulo_v2.py ya sigue la regla de e666821, pero el script no la implementa entera (ver explicación)
- P3 | 6ec73c0 | docs/evidencia/2026-12-16-medicion-diagnostica.md:972 | la nota conserva el texto de los v1 («prevalece sobre su campo decision», líneas 972 y 993) junto al de los v2, contra D25
- P3 | 6ec73c0 | docs/evidencia/2026-12-16-medicion-diagnostica.md:1008 | un solo commit sella los evaluadores de dos experimentos (NORMATITULO-artículos y A2d), contra «un experimento cada vez» de D34
- P3 | 5f0cce0 | docs/DECISIONES.md:35 | la fila D33 sigue diciendo «La herramienta aún no avanza AUDITADO_HASTA por esa vía» y este commit ya la avanza con avanzar
- P3 | 5f0cce0 | herramientas/saber.mjs:36 | exención de la regla de historial D25 para los dictámenes sin prueba nueva, mezclada con el avance de la marca y el registro de la auditoría
- P3 | 5f0cce0 | docs/conocimiento/paginas/auditoria-diaria-d33.md:53 | la viñeta nueva quedó suelta tras la línea «Ver [[auditorias-claude]]…», fuera de la lista numerada
- P3 | 599500c | herramientas/auditar-claude.mjs:267 | --explicacion-leida es una bandera autodeclarada: no comprueba que se leyera la explicación y compensa la guarda de e861d5e que se quitó
- P3 | 1fc092a | .projectmem/issues/0331-p2-juez-pre-lgt-plazo-r2-de-ea1bea78-responde-la.md:1 | el registro de la segunda auditoría arrastra dos incidencias ajenas (#0330 y #0331), una de ellas un P2 sobre el juez
- P3 | 16b1c19 | .projectmem/issues/0338-p3-d33-dictamen-f42a73e-ab1e791-no-usado-para-av.md:1 | la prueba cita unas notas que amplían #0333 y #0337 y el commit no las contiene
- P3 | 7749a80 | eval/clasificar-retiradas.ts:1 | «343 de 598» se atribuye a tres ternas aquí y a una sola en af3ba01, sin la orden que lo produce
- P3 | af3ba01 | eval/run.ts:24 | modifica un archivo que importa el juez (norma 3 de las mesas) y el commit no cita la autorización, que consta después en 8fe125c
- P3 | 8fe125c | docs/encargos/RECIBOS/20261218_F4-SELECCION-Y-CLASIFICADOR/REVISION.md:6 | el SÍ se apoya en revisiones de tmp_codex/mesas-claude/revision/, que el .gitignore deja sin versionar
VEREDICTO: P1=0 P2=1 P3=11
--- EXPLICACIÓN ---
Declaración: soy una instancia de Claude, de la misma familia de modelos que escribió estos commits. El propietario lo autorizó el 18/12. No soy una auditoría independiente por modelo.

Alcance. Audité la primera tanda de 15 commits de `git log --reverse d5cb8ab..HEAD`, que son los de main. Leí el parche y el mensaje de cada uno. No abrí los JSON de `docs/evidencia/` ni de `eval/resultados/`, de los que solo usé el nombre y el numstat. No leí la prosa de los dictámenes de `docs/evidencia/auditorias-claude/` ni abrí informes de eval posteriores a la 01:15. No escribí en ningún checkout; este archivo es el único que escribo, en tmp_codex.

Objeto verificado (comprobaciones propias).
* La marca `AUDITADO_HASTA` de HEAD es d5cb8ab, y esos 15 commits son los primeros posteriores a ella.
* Los 15 commits son ancestros de HEAD. 771c745, 96e982e y 305d1f2 también lo son.
* Los ocho prefijos de huella sellados en 87f35d4 y 6ec73c0 coinciden con el SHA-256 real de cada archivo en su commit: busqueda.ts d5d419ff, evaluar_titulo.py ea65a4de, su prueba 50618d11, busqueda_v2.ts adfbaf1f, evaluar_titulo_v2.py 4af5df87, su prueba abbc3a82, evaluar_a2d_v2.py 7a63d2df y su prueba 9eb12dd9.
* Los hash citados en mensajes (7646b302, baefa415, cf1f1f86, 3b9134a4, c44a91de) existen en el repo.
* Regla antes de los datos. Las fechas de autor y de committer de 87f35d4 (16:55), e666821 (17:01) y 6ec73c0 (17:02) son del 18/12, hora CET. Los tres informes de la terna eb1d8e3f llevan en el nombre 2026-12-18T16-26-10Z, que son las 17:26 CET. Las reglas son anteriores a esos datos. La limitación es que las fechas de git son metadatos editables y no cotejé otra fuente.
* Mecánico, sin leer prosa: los tres dictámenes versionados traen 2, 4 y 9 líneas de hallazgo. Sus VEREDICTO dan P3=2, P3=4 y P2=2 más P3=7. Casan con las 2, 4 y 9 incidencias que cuentan los mensajes de 5f0cce0, 1fc092a y 31df2d7 (#0332-#0333, #0334-#0337, #0340-#0348).
* Ejecuté en el checkout principal, de solo lectura, `node --test` de `herramientas/lib/auditar-claude.test.mjs` y `herramientas/lib/auditoria.test.mjs`. Dan 44/44 y 13/13 en HEAD. Eso no reproduce los 37, 38 y 40 de cada commit, y lo dejo como no reproducido. Los 13 de f024ce7 sí casan con su mensaje.
* Los siete hashes reales de la prueba de f024ce7 son ancestros de HEAD, así que la prueba no se salta en un clon completo.

Por qué es P2 el hallazgo de 6ec73c0. En e666821 la regla de NORMATITULO-artículos queda así: el estado pendiente acumula como máximo 2 ternas, el umbral se cuenta sobre la unión de sus pares y, tras la segunda sin umbral, la decisión es «ninguna». El commit 6ec73c0 sella `evaluar_titulo_v2.py` y la nota (línea 1014) dice que «la decisión del script sigue ya la regla». Eso es falso en dos puntos.
* Las líneas 99-106 del script solo devuelven «pendiente» si no hay oros sacados ni umbral. No tienen tope de ternas, así que nunca dan «ninguna» tras la segunda.
* La línea 83 falla con «las salidas no cubren los mismos pares» si se concatenan las filas de dos ternas, porque `(caseId, replica)` se repite. La unión de pares no se puede calcular con el script sellado.

Es una afirmación falsa sobre un instrumento de decisión. Queda acotada: la nota de resultados de la terna eb1d8e3f cita después v3 y v4, sellados antes de leer la terna de revert (07cd1ca1), y v4 aplica el tope de 2 ternas. No revisé v3 ni v4, que no son de esta tanda. Con ellos la defensa llega en el mismo día y antes de leer esa terna, y por eso no es P1. Pero el v2 sellado en 6ec73c0 no sirve para decidir, y el commit dice lo contrario.

Los P3, con la evidencia de cada uno.
* 6ec73c0, línea 972. Las líneas 972 y 993 describen los v1 como vigentes («prevalece sobre su campo decision») mientras el mismo commit añade los v2 y la línea 1022 dice que los v1 no valen. D25 pide documentos que digan solo lo vigente.
* 6ec73c0, línea 1008. Por D34 (un experimento cada vez), este commit une el sello de dos experimentos. Es débil, porque son evaluadores y no variantes, y cada uno se compara solo con su base.
* 5f0cce0, `docs/DECISIONES.md:35`. La frase «aún no avanza» ya estaba en 5f0cce0^ y sigue en HEAD. Ese commit es el primero de la tanda que usa `avanzar`, y la fila D33 no se actualizó.
* 5f0cce0, `herramientas/saber.mjs:36`. La exención `LITERALES` no tiene prueba propia: `rg` solo la encuentra en el propio `saber.mjs`, y el mensaje habla de pruebas existentes. Además va en un commit que también registra una auditoría y avanza la marca.
* 5f0cce0, página `auditoria-diaria-d33.md:53`. La viñeta añadida cuelga tras la línea «Ver [[…]]», fuera de la lista.
* 599500c, `auditar-claude.mjs:267`. El paso humano que añade (`--explicacion-leida`) es una bandera que cualquiera puede pasar. Compensa la guarda automática que e861d5e quitó, por decisión de la coordinadora: un P1 descrito solo en prosa ya no frena. El riesgo está documentado, pero la bandera no lo cierra. Fuera de esta tanda hay un problema parecido: en el orden de main, 5f0cce0 y 1fc092a quedan antes de 599500c, y sus mensajes dicen «la coordinadora leyó la explicación» sin que pueda comprobarlo.
* 1fc092a. Mezcla el registro de la segunda auditoría con #0330 y #0331, que no vienen del dictamen. #0331 es un P2 sobre el juez, un hallazgo ajeno.
* 16b1c19. La prueba dice que #0333 y #0337 quedan «ampliados en una nota». El commit solo toca los dos ficheros nuevos (#0338 y #0339), así que esa nota no consta en lo versionado. No pude comprobarla.
* 7749a80. «343 de 598 refs» se atribuye a e975eb40, b64091cb y 05cb1c0f en 7749a80, y solo a e975eb40 en af3ba01. Ninguno da la orden que lo produce. Lo dejo como cifra sin prueba reproducible citada.
* af3ba01. `eval/run.ts` importa `./judge` (línea 24), y la norma 3 de las mesas prohíbe tocar «nada que importe el juez». El mensaje dice «no cambia el juez», lo cual es cierto en el diff, pero no cita la autorización. Esta consta en 8fe125c, escrito después.
* 8fe125c. Apoya su «SÍ» en `tmp_codex/mesas-claude/revision/…`, que `.gitignore` deja sin versionar (`git check-ignore` da la regla de la línea 10). Quien lea el repo no puede verificarlo. Tampoco pude cotejar sus «197/197» con los «195/195» de af3ba01.

Sin hallazgos de mi parte en e861d5e, 48358c7, 87f35d4, e666821, f5c58c0, f024ce7 ni 31df2d7.
* e861d5e y 48358c7. Leí el código de `leerDictamen` y no encontré un error lógico: el orden de comprobación y los casos límite del separador son coherentes. El cambio de formato lo decidió la coordinadora.
* Las dos instrucciones de formato de la herramienta casan con lo que acepta el analizador.
* 87f35d4. Su regla es de validación fuera de muestra y declara que e975eb40 «no cuenta». Su umbral se calibró mirando esa terna, y lo dejo anotado.
* f5c58c0 y 7749a80. La lógica del clasificador es coherente con sus tipos. Los criterios de salida no se comprobaron sin API.
* f024ce7. Su prueba trata los hashes ausentes con `skip`, no con éxito silencioso.
* 31df2d7. Solo avanza la marca y registra incidencias, y el mensaje coincide con el recuento.

Lo que no pude comprobar.
* Todos los números de pruebas, de mutación y de «suite completa» de los mensajes, por la prohibición de ejecutar la suite, Stryker o `pesado.mjs`.
* Las cifras que salen de informes de eval (3 y 5 pares, 343 de 598, 3464 y 3498 pasan), porque no se abren.
* Que la coordinadora leyera las explicaciones de los dictámenes antes de avanzar.
* Que Opus conste en `modelUsage` en los JSON de los dictámenes.
* La corrección de los scripts de reejecución sobre datos reales: solo leí `evaluar_titulo_v2.py`, `evaluar_a2d_v2.py` y `busqueda_v2.ts`. No leí `reejecutar_v2.ts` ni las pruebas.
* El estado de las incidencias abiertas #0340 y #0341 (los dos P2 que registra 31df2d7). Su verificación corresponde a una tanda posterior.
* La razón por la que la marca está en d5cb8ab y estos commits van detrás de ella. Los commits rehechos por cherry-pick cambian la topología respecto a las marcas 771c745, 96e982e y 305d1f2 que escriben tres de los commits de la tanda. No la analicé.

Archivos relevantes.
* `/Users/fonsi/Documents/n8nJuridico/docs/evidencia/2026-12-16-medicion-diagnostica.md`
* `/Users/fonsi/Documents/n8nJuridico/docs/evidencia/2026-12-18-lectores/titulo/evaluar_titulo_v2.py`
* `/Users/fonsi/Documents/n8nJuridico/docs/DECISIONES.md`
* `/Users/fonsi/Documents/n8nJuridico/herramientas/saber.mjs`
* `/Users/fonsi/Documents/n8nJuridico/herramientas/auditar-claude.mjs`
* `/Users/fonsi/Documents/n8nJuridico/eval/run.ts`
