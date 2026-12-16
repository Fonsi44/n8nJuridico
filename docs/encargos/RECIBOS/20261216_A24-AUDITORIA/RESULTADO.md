# A24-AUDITORIA · Dictamen D33

**Recomiendo avanzar la marca hasta 49976a4.** En los 90 pendientes no encuentro P1 ni P2 nuevos. Identifico tres P3. A23-01 queda verificado de extremo a extremo. Para A23-03 considero satisfecha ahora la condición de A19 sobre el acceso a sockets Unix, por cotejo del código y de la evidencia de macOS. El entorno de esta auditoría impidió repetir la ejecución completa de Seatbelt. El permiso de TCP local permanece.

Rango exacto `579705314179245a02b3a2abcf563848805874f7..49976a42a6d4dc3ad226b74744b06782d8798492`. HEAD coincide con el extremo superior. De 136 commits, 90 solicitados y 46 fuera de la lista. Examiné los mensajes y diffs de los 85 listados también en A23 y de los cinco posteriores. En fc5096d solo revisé herramientas/lib/codex.test.mjs y en 0419255 ese test y docs/conocimiento/paginas/encargos-codex.md. La marca sigue en 5797053. D33, docs/DECISIONES.md:35, reserva el avance y el registro de incidencias a coordinación.

## Skills usadas

- superpowers:requesting-code-review para fijar extremos, contrastar motivación y parches y pedir una segunda lectura independiente de D22E. Cotejé sus resultados.
- superpowers:verification-before-completion para repetir los controles, contrastar códigos, bytes y huellas y separar la ejecución propia de las pruebas archivadas.

## Bloqueado

- La ejecución propia de D22E llegó al control positivo Unix y a la limpieza por CLI. Al aplicar un segundo perfil macOS devolvió `sandbox_apply: Operation not permitted`. Desde context-mode el propio control Unix recibió EPERM. Ninguno de estos fallos prueba el bloqueo del candidato. Las cuatro pasadas CLI dieron 4/5, un fallo y cero omitidas. Conservo el detalle en salidas. La evidencia de ejecución completa procede de la revisión D22E.
- Sin pruebas sobre servicios reales, credenciales, despliegue, visibilidad remota ni datos privados. No se repitieron las llamadas de EUR-Lex, asesores, la base de desarrollo ni la suite global. El encargo pide pruebas locales con fixtures. Las comprobaciones de censos usan las salidas versionadas. No se necesitó conectar a Postgres. Sin cambios de producto, TDD de implementación ni mutación.

## Cambiado

- `tmp_codex/RESULTADO.md` recoge el dictamen.
- `tmp_codex/salidas/` contiene únicamente los auxiliares de auditoría, copias de prueba y salidas. Los dos bancos de cierre por versión se eliminan después de observar el resultado. No hay cambios en archivos versionados.

## Encontrado

### A23-01 · #0255 · P1 reparado en 34a2c65

`herramientas/codex.mjs:362-387`, `herramientas/lib/codex.mjs:236`. La revisión NO entra en cerrarDevuelto. Si los diagnósticos previos permiten continuar, la línea 387 termina con error y exige conservar rama y worktree para revisión manual. El predicado sigue admitiendo un índice coincidente. Su valor aislado no decide la retirada.

`python3 -IB tmp_codex/salidas/cierre.py` y la misma orden con `GIT_DIR=/nonexistent` dieron 0 y salidas idénticas. Cada caso usa Git local y un worktree desechable bajo salidas, rama en main, último recibo, revisión NO con CRLF, sin cambios fuera del índice, `codex.diff` igual a `git diff --cached <base>`. Se ejecuta `node herramientas/codex.mjs cerrar T01-CAJA`. El control usa el CLI de 34a2c65^ con la misma biblioteca, cuyo cambio en ese commit fue solo de comentario. Los ficheros de cierre de HEAD coinciden con 34a2c65.

| Caso | Original en disco | Índice o representación del parche | CLI anterior | CLI de HEAD |
|---|---|---|---|---|
| core.autocrlf=input | 610d0a620d0a | índice 610a620a | 0, desaparecen rama, árbol y archivo | 1, rama y árbol registrados, 610d0a620d0a |
| diff.resumen.textconv con wc -c | 00010203040506 | índice binario intacto, parche «7 dato» | 0, desaparecen rama, árbol y archivo | 1, rama y árbol registrados, 00010203040506 |

En ambos casos actuales el diagnóstico fue «conservar rama y worktree devueltos; se requiere revisión manual». Se comprobó el registro con worktree list, la rama con branch --list y el archivo por lectura binaria antes de la limpieza. El código 1 es el rechazo esperado.

### A23-03 · #0256 y #0162 · Comprobación focal de 01f9d2f y 7ffc450

- `docs/encargos/RECIBOS/20261214_A19-AUDITORIA/REVISION.md:4,11-16` acreditó la tanda antes de resolver la condición de su RESULTADO.md:3,37. La corrección de atribución ya distingue el uso directo de la CLI. El evento evt_ff672a0fd4dd49eab330 autoriza limitar Unix y comprobar los servicios necesarios. No atribuyo al propietario una aceptación general del riesgo. El avance antiguo fue prematuro. A24 aporta la verificación posterior.
- `herramientas/ctx-aislado.sb:5-8` deniega la salida por defecto y exceptúa IP localhost. Desaparece el permiso general Unix. `.codex/config.toml:44-47` apunta al lanzador del repo principal. Los dos módulos del lanzador y el perfil coinciden byte a byte con los del worktree. El blob de perfil 4c73219 coincide con la línea 35 de codex.diff. El SHA-256 de ese parche es 851a4b0e0fc76c08847705b4da2aac871006ba7fd0be015ac6d300b6ea5bdfdd, igual al consignado en la revisión, línea 14.
- `docs/encargos/RECIBOS/20261215_D22E/REVISION.md:3-5,46-257` conserva la devolución de la rama y un contraste técnico independiente. Las tres ejecuciones anteriores registran 4/5 por eco Unix donde se esperaba EPERM. Las tres posteriores y d22e-actual.log registran 5/5 sin saltos. Verifiqué las siete huellas y la de SHA256SUMS. Frente al test del recibo (14bc7b2), la versión incorporada cambia la ubicación y limpieza del socket. Mantiene las aserciones de `herramientas/lib/ctx-aislado.test.mjs:185-220` sobre control positivo, stdio y ctx_execute, EPERM, cero conexiones Unix adicionales, eco TCP 127.0.0.1, escrituras permitidas y archivo externo intacto.
- Considero verificada la reparación Unix con ese alcance. El NO de la rama y el resultado bloqueado del primer ejecutor son compatibles con una prueba posterior del perfil incorporado. Registrar en #0256 la conciliación y en #0162 el alcance del cierre. Mantener explícito el riesgo residual de loopback en cualquier puerto (ganchos-codex.md:25-33). No se acredita aislamiento frente a intermediarios TCP, IPv6, resolución por nombre ni servicios reales. No observé fuga.

### A24-01 · P3 · Huella del texto de Dirección no reproducible

`docs/encargos/RECIBOS/20261215_D22E/REVISION.md:9,12-18,26` en 7ffc450. Desde la raíz, `sed -n '12,18p' docs/encargos/RECIBOS/20261215_D22E/REVISION.md | shasum -a 256` → 0, 2c3ec97849f9464068abbcc25f643cf9b3e126a596e13ab23569d00c44750ba7. Encabezado y manifiesto declaran e27a267397bdd2308cd4be10241b322f215e36a250fba9b91c4221361b09d5e6. El bloque publicado no permite reconstruir esa huella. Documentar si es una transcripción y dar su huella propia. Se desconoce la causa de la diferencia con el original privado. Las salidas de prueba sí se verifican.

### A24-02 · P3 · Un TMPDIR largo impide iniciar la regresión

`herramientas/lib/ctx-aislado.test.mjs:164-166,180`, 01f9d2f. `sh tmp_codex/salidas/d22.sh` → supervisor 0, cuatro hijos 1. Con la copia bajo salidas y su propio TMPDIR en tmp_codex, la ruta real de eco.sock ocupa 110 bytes. Se obtiene `listen EINVAL` en ambos perfiles, antes del control. `sh tmp_codex/salidas/corto.sh` usa la propia carpeta salidas como temporal del hijo (100 bytes), supera listen y llega por CLI al límite de Seatbelt descrito arriba. El cambio a os.tmpdir() reduce la longitud en el entorno del autor, pero sigue dependiendo del directorio heredado. Conviene comprobar la longitud en bytes y usar una ruta corta dentro del área autorizada. Es un fallo de portabilidad del test.

### A24-03 · P3 · Las búsquedas de publicación dejan rutas de usuario en recibos

`docs/DECISIONES.md:19`, `docs/encargos/RECIBOS/20261215_D22E/META.json:4` y `docs/encargos/RECIBOS/20261216_A23-AUDITORIA/INICIO.json:4` en fa69af9 y 7ffc450. `git show --format= 7ffc450 | grep -Fc '+  "worktree": "/Users/'` → 0, siete campos. `python3 -IB tmp_codex/salidas/cotejo.py` → 0, 24 líneas en 18 ficheros con rutas de usuario. La inspección del diff contó 23 apariciones del directorio del usuario local. Estas rutas revelan el identificador de cuenta y estructura local. Gitleaks no señala secretos. El patrón ya existía en el segundo padre. Es una cuestión de minimización para D16. Que el identificador tenga carácter privado es una **sospecha**. No infiero identidad civil ni una exposición nueva de credenciales. Revisar la necesidad de rutas absolutas en copias públicas y emplear rutas relativas donde sea compatible con la recuperación.

### Resto del alcance

- Sin cambios de dictamen para A23-02 (P2, #0257) y A23-04 a A23-09 (P3, #0258 y #0211). A23-09 sigue como sospecha.
- 37d9f1a, 518c545 y be33d3c ajustan anexos, acreditación y comparación. Las pruebas locales de auditar-claude pasan con datos sintéticos. 20bbca0 introdujo la retirada de devueltos que sustituye 34a2c65. En fc5096d la prueba usa el PID vivo y en 0419255 el fixture aporta un mutante Killed y aísla las variables de Git. La documentación de la puerta coincide con el requisito por ruta puntuable. La guía de encargos:41-43 conserva una referencia antigua a «Sin MCP» ajena a esas líneas modificadas. Para D22 rigen DECISIONES.md:24 y el lanzador.
- El inventario de los commits incluye 74 ENCARGO, 46 META y 43 revisiones (34 NO, nueve SÍ) en las rutas revisadas. Los 46 contadores coinciden con la definición de lineasDiff. Las nueve aprobaciones tienen resultado y bloque de commit. Las devoluciones y nuevas tarjetas de medición, reservas, juez, fechas, recuperación y ganchos documentan reparaciones solicitadas. Una tarjeta preparada por sí sola no acredita su ejecución. El detalle por commit está en salidas/ordenes-show.txt y salidas/rango.txt.
- Los validadores reproducen la evolución procesal de 1ef63f4, b8f329d y 09405c5. El inicial de 825a3b3 da tres documentos, seis bloques estables y uno parcial. Con la separación de rúbricas y coincidencias quedan dos documentos, tres estables, cinco parciales y dos coincidencias únicas. Vigencias acredita un bloque estable con varios inicios entre 54 284 elegibles. Los documentos distinguen propuesta de reparto, custodia, medición y autorización de la mitad ciega. Las enmiendas de beta y cero errores son requisitos. La sonda EUR-Lex queda como evidencia declarada del autor. La sucesión D7 sustituye el piloto H19 por la instalación estándar al llegar a 4ecf93e.
- fa69af9 concuerda con las dos decisiones D16 en projectmem, incluida la ampliación evt_54b70e61d6fd47868db1. En 7ffc450 se confirman 38 archivos y siete incidencias. Las IP detectadas son de loopback. La evidencia Sonnet declara que no ejecutó tests y registra #0260 y #0261. `tests/sources/local.db.test.ts:17,28-29` confirma la condición de Postgres y los límites 4 y 2.
- ac3584f tiene padres 7ffc450 y c4bcbf1. Su árbol 8d5ae06ffa071c5560f411e77c6892eb31507ab2 es idéntico al del primero. El segundo tiene padre acce0d7 y árbol f4c5e47518b2bea15d172e964cd0633aa2ad3ddf, los de D16. Los tres archivos BOE coinciden entre la unión y el segundo padre. c4bcbf1 y 7a1f683 comparten patch-id estable c6950364252496fc0a7ff8c789f65632815cddf3. La unión conserva la implementación ya presente.

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex"` y `s=tmp_codex/salidas`. Códigos de las órdenes de prueba y consulta agrupados por tanda. Los auxiliares se pueden leer en salidas. Las pruebas largas se filtraron con context-mode.

| Orden o grupo | Código y resultado |
|---|---|
| ctx_resume, mkdir -p "$s", pwd, uname -s, which, node -p, git rev-parse HEAD, git status --short | 0. Darwin, Node 24.22.2, HEAD fijado, limpio |
| Lectura con awk, grep, sed, head, tail, wc y nl de AGENTS.md, mapa, D33, encargos-codex, skills, A19, A23, D22E, guion de A23 y rutas citadas | 0. ls del recibo A24 en este HEAD dio 1, aún ausente. Se usó la lista entregada |
| Desde el principal, pjm search "D22E", pjm search "0162", pjm search "D16" | 0 cada una. Solo consulta |
| git log --first-parent, git rev-list, git ls-tree, git show -s, git show --stat, git diff --stat y git diff-tree sobre el rango | 0. Historial e inventario |
| python3 -IB "$s/rango.py" y git show por cada hash | 0. 90/90, órdenes individuales, restricciones, códigos y motivos en ordenes-show.txt |
| git show 34a2c65^:herramientas/codex.mjs y printf del OID raíz cb034e5 completo a git pack-objects --stdout --revs | 0. CLI anterior y base local reutilizable sin crear commits |
| python3 -IB "$s/cierre.py" y GIT_DIR=/nonexistent python3 -IB "$s/cierre.py", cmp de salidas | 0, 0, 0. Cada ejecución registra los cuatro hijos 0, 0, 1, 1. Git de preparación y comprobación del fixture 0 |
| sh "$s/d22.sh", sh "$s/corto.sh" en context-mode y sh "$s/corto.sh" por CLI | 0 supervisores. Hijos node --test herramientas/lib/ctx-aislado.test.mjs con y sin GIT_DIR=/nonexistent, antes y después, 1 cada uno por EINVAL, EPERM del control y sandbox_apply respectivamente |
| cmp -s de perfil y dos módulos con principal, git diff 14bc7b2 HEAD:herramientas/lib/ctx-aislado.test.mjs, git diff 807ced8 HEAD:docs/conocimiento/paginas/ganchos-codex.md, git rev-parse --short 01f9d2f:herramientas/ctx-aislado.sb | 0 en cada caso. Cambios del test y alcance documental cotejados |
| python3 -IB "$s/cotejo.py", sed y shasum -a 256 del bloque y del parche | 0. Ocho de nueve bloques coinciden. Un intento de combinar lecturas con sustitución de proceso en sh dio 2, repetido con tubería ordinaria, 0 |
| sh "$s/foco.sh" | 0. node --test de auditar-claude, mutacion-web y selección D22 y predicado de codex, 0 cada orden, 15/15, 13/13 y 3/3 por modo. Vigencias validar 0 salió 0. Usar el validador actual con el formato antiguo dio 1 «forma del lote» en ambos modos |
| git show 825a3b3:docs/evidencia/2026-12-15-lotes-procesal.py > "$s/historico.py", python3 -IB "$s/historico.py" validar 0 con recuento-procesal.jsonl y python3 -IB docs/evidencia/2026-12-15-lotes-procesal.py validar 0 con recuento-corregido.jsonl | 0 cada una, también sin .git. shasum -a 256 de los tres JSONL, 0 |
| gitleaks git --log-opts='fa69af9^..7ffc450' --redact=100 --no-banner . | 0. Dos commits, sin secretos detectados. grep -Fc de worktree, 0. git diff --check canalizado a grep -c de espacios finales, 42 coincidencias, grep 0 |
| git rev-parse de árboles y padres, git diff de ambos parches a git patch-id --stable, git diff --quiet ac3584f^1 ac3584f y contra el segundo padre en las tres rutas BOE | 0 cada una. Coincidencias indicadas arriba |
| git diff --quiet de cierre desde 34a2c65 y de perfil y test desde 01f9d2f, git status --porcelain | 0. Sin diferencias en esas rutas ni cambios versionados |

Siguiente paso: Coordinación puede avanzar D33, registrar la verificación de #0255 y la conciliación de #0256 y #0162 con su alcance Unix, y asignar los tres P3 al autor para verificación posterior.
