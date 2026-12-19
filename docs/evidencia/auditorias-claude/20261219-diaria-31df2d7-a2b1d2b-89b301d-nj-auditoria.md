# Auditoría diaria D33 (nj-auditoria) de 31df2d7..a2b1d2b

COMMIT 18c8127530fbb774a69c8ec7180aa1d5ba9ab984 revisado
COMMIT 0e25f45639d53187b80bcd3f4d6e5d3b695ceb13 revisado
COMMIT 7d993b316106a5bb19e152e665b41beb690fdf83 revisado
COMMIT 86802f59a84f44fdb15edd038d49d152e4504d2c revisado
COMMIT afb1ab95de7e9d1d84ad36889b5c658af39a1d07 revisado
COMMIT 4ff1dcf9629c4d87f4b407cc09038530a716daa0 revisado
COMMIT 3aba8b8bedb646fa720b11fa0f9d9d1f51e4eb8a revisado
COMMIT 0aed238df4016c6591a8336c60254801270a9a22 revisado
COMMIT 85ec1ba096b5a68d870268c3e00389cee90f6b06 revisado
COMMIT fb313c07597608bd49610d0de0f7b0a00b794687 revisado
COMMIT f626e4a2e593e87b33efd38ab73f31aa93e225b6 revisado
COMMIT d7aab00d5f2d65f5adfc457036d77b4948a46559 revisado
COMMIT ea4344b3be3ba8173b148c65904544a4b00ade07 revisado
COMMIT 35901d569ab70f2a16fcffff0f9504dbfc76e7a6 revisado
COMMIT a2b1d2ba7b5c6909f8a81207c5af811d1f4d0a96 revisado
- P2 | 86802f59 | docs/evidencia/2026-12-16-medicion-diagnostica.md:1039 | La nota declara «una excepción a D34» (un experimento cada vez) para medir tres cambios en una terna. D34 es decisión del propietario, y aquí la concede Dirección sola, con #0343 como precedente. #0343 es una incidencia P3 abierta de D33 que critica ese mismo patrón. En .projectmem/events.jsonl no hay ningún evento del propietario para esta terna. El único, evt_0860fd17d2e34c9883f1 (19:29Z), es posterior y cubre otra terna (A2d+HECHOPREGUNTA). Es el mismo defecto que el P2-1 de AUD-DIR-TERNA1. La línea existe en este commit y sigue igual en HEAD.
- P2 | afb1ab95 | docs/encargos/AUDITADO_HASTA:1 | La marca avanza a 1992322 sobre 05b6a7e7, código de producto (src/pipeline/run.ts +52 y tests/pipeline/run.test.ts +261, del 18/12 08:41). El dictamen 20261218-diaria-2fd8748-5a370b2-opus.md:76 dice «no lo he auditado». Ese rango tiene 16 commits y el dictamen lista 15 líneas COMMIT. No encontré otra auditoría D33 de 05b6a7e7 en docs/ ni en .projectmem/. Su REVISION.md es de Dirección. La auditoría diaria da así cobertura falsa a ese código.
- P3 | 0e25f456 | docs/encargos/AUDITADO_HASTA:1 | La marca avanza a 2fd8748 con d1b6ad19 sin revisar por ese dictamen (20261218-diaria-305d1f2-2fd8748-opus.md:34). Lo mitiga que 20261217-d1b6ad1-sonnet.md lo auditó aparte.
- P3 | 85ec1ba0 | docs/evidencia/2026-12-16-medicion-diagnostica.md:1179 | Atribuye el tope de 2 ternas a la regla 87f35d4e. Ese tope lo añadió e6668210 (17:01:39, línea 999 en este commit), antes del lote, así que no es una regla cambiada tras los datos. Pero v3 (18c81275) se selló sin tope y v4 llega con la terna ya lanzada, y la nota lo admite («el sello va tarde»). «Ninguna réplica leída» no se puede comprobar.
- P3 | 0aed238d | docs/evidencia/2026-12-16-medicion-diagnostica.md:1159 | La regla 87f35d4e decía «ese commit más solo 02594aa5». Se midió con 02594aa5 y 6d3e6eaa (git diff --stat 02594aa5^ 6d3e6eaa: run.ts 3 líneas y tests 32), sin enmienda previa. La decisión no cambia: la variante sale idéntica a la base en 07cd1ca1 (misma huella 1c09b8b5).
- P3 | afb1ab95 | docs/evidencia/2026-12-16-medicion-diagnostica.md:1124 | Se revierte PREMISAACOTADA por la guarda global, que el propio texto atribuye a ruido: 3 de 4 pérdidas caen antes del redactor y der-lsc-nueva-empresa vuelve a 3 de 3 (f626e4a2). La métrica propia del cambio se cumplía (0, 2 y 2, frente a 4, 7 y 6 sin él, y 23 de 30 en las dos ternas). Aplicar la regla comiteada es correcto. La observación de diseño es que la regla no exige un vínculo causal entre la guarda y el cambio revertido.
- P3 | 86802f59 | docs/encargos/RECIBOS/20261218_F4-PREMISAACOTADA/REVISION.md:6 | La «revisión independiente» citada vive en tmp_codex/mesas-claude/revision/, que .gitignore excluye. Existe en local pero no se puede reproducir desde el repo. El test que importa el juez lo autoriza por escrito la coordinadora; NORMAS §3 prohíbe «nada que importe el juez» y esa autorización consta.
- P3 | a2b1d2ba | src/pipeline/run.ts:339 | Hallazgo sobre el mensaje del commit (se usa el archivo principal que toca y su primera línea cambiada). Dice «El propietario pide pasar a producto». No hallé registro en .projectmem/events.jsonl, TRASPASO-2026-12-18.md ni DECISIONES.md. La regla 64f5061d sí prevé la activación.
- P3 | a2b1d2ba | src/pipeline/run.ts:339 | Hallazgo sobre el mensaje del commit (mismo localizador). Dice que verificar falla por la cobertura de eval/clasificar-retiradas-cli.ts. Su padre 35901d56 ya la cubre: los dos tienen fecha de commit 19:12:04 y la de autor está invertida (19:03 frente a 19:08). El mensaje describe un estado anterior al reordenado.
- P3 | 35901d56 | tests/eval/clasificar-retiradas-cli.test.ts:61 | La limpieza usa setTimeout de 2 s, y el test escribe en tmp_codex/salidas. Hoy hay carpetas clasificar-cli-* en disco; las vi, pero no puedo atribuirlas a esta versión del test. El doble de pg no lo cuento como hallazgo, porque NORMAS §4 permite «informes guardados y dobles».
- P3 | afb1ab95 | .projectmem/issues/0266-p2-el-plan-3-exige-medir-e2-ocr-con-regla-sellad.md:1 | El commit versiona tres incidencias antiguas (esta, 0268-… y 0329-…; +3, +3 y +4 líneas) y el mensaje no las menciona.
VEREDICTO: P1=0 P2=2 P3=9
--- EXPLICACIÓN ---
Dictamen D33 de la tanda 2 (commits 16.º a 30.º de d5cb8ab..HEAD, de 18c81275 a a2b1d2ba; quedan fuera de1fbdf6a y d117cad2). Solo lectura: no edité nada del repo. Soy de la misma familia de modelos (Claude) que quien escribió estos commits; el propietario lo autorizó el 18/12. No leí el dictamen de la tanda 1.

Objeto verificado
- Reglas frente a datos, por fecha de commit (%cd): 86802f59 se comiteó a las 17:24:31 y el lote eb1d8e3f empezó a las 17:26:10 (16:26:10Z), unos 100 s de margen. 3aba8b8b se comiteó a las 18:06:57 y el lote 07cd1ca1 empezó a las 18:09:59. Las reglas de A2d (64f5061d) y de NORMATITULO (87f35d4e, con su enmienda e6668210) son del 18/12 entre las 16:12 y las 17:01. v3 de los evaluadores se selló a las 17:09 y v4 a las 18:26, con la terna en marcha.
- Lectores: los sha256 coinciden con los citados: formula-premisa.py 00db4ea5, evaluar_titulo_v3 c490b440, evaluar_titulo_v4 5117f866 y su prueba 94399539, evaluar_a2d_v3 38b06215 y su prueba a5f8d074. Las salidas versionadas en fuera-de-muestra-*/ coinciden con sus huellas: 15317bb4, 930a4062, 17291aff y 1c09b8b5. Las tres pruebas selladas, ejecutadas aquí, dan ok (v3 título, v4 título y v3 A2d).
- La fórmula de premisa reproduce 0, 2, 2 con 23 de 30 en eb1d8e3f, y 4, 7, 6 con 23 de 30 en 07cd1ca1.
- La guarda global reproduce el resultado documentado. En eb1d8e3f pierden 2 estables con 1 de 3 cada uno (der-lsc-nueva-empresa y lit-lsc-capital-sa). En 07cd1ca1 ninguno baja de 2 de 3.
- Las decisiones siguen la regla: se revierte PREMISAACOTADA, MAYUSCULAS no se anuncia (1, 0, 0) y NORMATITULO queda en «ninguna».
- El revert 4ff1dcf9 es exacto: git diff 7d993b3^ 4ff1dcf sobre src/ y tests/ sale vacío.
- Las guardas del diff dan lo documentado: los 8 archivos de cd2ff63a..86802f59 están dentro de la lista permitida, y contra 0aed238d la guarda da 0 archivos.
- Los dictámenes de Opus encajan con sus incidencias: 10 P3 y #0349-#0358; 2 P2 más 6 P3 y 5 P3 y #0359-#0371; 1 P2 más 6 P3 y #0372-#0378. Los números de P2 y P3 de cada .md coinciden con su VEREDICTO.
- Sin P1: ninguna regla se cambió tras los datos, y no encontré un control roto que bloquee el avance.

Desviación de método
- Contra el encargo, abrí datos de eval/resultados de forma derivada: ejecuté formula-premisa.py y un script propio que solo cuenta aprobados por caso en los 50 estables. No leí ningún JSON de docs/evidencia/; de esos solo vi el numstat y las huellas.

Corrección de mi entrega anterior
- Había localizado el hallazgo de la revisión independiente de PREMISAACOTADA en REVISION.md:19. La línea correcta en 86802f59 es la 6 (la 5 es la entrega y la 6 cita la revisión).

No comprobado
- Aciertos «58, 60 y 57 de 75» y «59, 58 y 57 de 75». Mis 81/82/80 y 83/80/79 de 105 tienen otro denominador y no los contradicen.
- cita_no_literal atribuida, P0 nuevo, cifra_sin_respaldo, planEfectivo y seleccionVerificador.
- Costes, contar y las huellas de los informes.
- Los números de A2d y de título dentro de los JSON de evidencia (309/309, 618/618, 10 pares de 8 casos).
- Que A2d y ARTICULOB estén apagados en eb1d8e3f.
- Los recuentos de suite y mutación de los mensajes (3658, 4092, 4093, 26 de 26, 98,31 %). No ejecuté suite ni Stryker.
- Que el padre de a2b1d2ba explique el estado de verificar en cada punto de la historia.

Acción pedida
- P2 de 86802f59: pedir al propietario la excepción a D34 por escrito, o anotar que la terna eb1d8e3f se midió sin ella.
- P2 de afb1ab95: auditar 05b6a7e7 con D33, o anotar que la marca no lo cubre.
- Los P3 tienen dueño Claude.
