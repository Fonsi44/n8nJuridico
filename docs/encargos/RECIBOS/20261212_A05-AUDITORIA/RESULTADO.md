Arreglos de la reapertura: NO CONFORME
Se cierran los tres P1 técnicos y la puerta manual por archivo. Sigue incompleta la regla de recuperación del conjunto de artículos, quedan dos P2 de interpretación de la evidencia y persisten textos incompatibles con D3 y D12.

Reapertura 2 de A05 (D33). Alcance exclusivo de `8eb6e6d` y `e47b4e8`. Revisé sus diffs y la motivación del autor. Los blobs de contexto y los recibos se consultaron como evidencia. La revisión de recuperación verifica el contrato documental. Su instrumentación y la comparación entre brazos requieren su propio prerregistro.

## Skills usadas

- `superpowers:using-superpowers`, selección de las guías aplicables.
- `superpowers:requesting-code-review`, dos revisiones independientes, una de recuperación y otra de integración y D3/D12. Cotejé sus conclusiones con las fuentes y sondas locales.
- `superpowers:verification-before-completion`, reproducción focal con y sin Git, comparación de los dos blobs, lint documental y comprobación del recibo por bytes.
- `cierre-de-sesion`, comprobación del árbol y cierre en este recibo. Git y el registro en projectmem quedan a cargo del coordinador.

## Bloqueado

- El resultado local previo faltaba. Recuperé el recibo histórico versionado en `e47b4e8` y lo conservé byte por byte al final del archivo.
- arXiv y Ley Abierta se cotejaron con las capturas locales de los originales guardadas en A05. Los recibos de CorpusHonduras y el informe de la réplica se abrieron directamente. No se repitieron mediciones ni se hicieron solicitudes de red.
- Las pruebas de esta reapertura son focales. El lint se ejecutó en el árbol Git porque enumera sus páginas versionadas. La vía manual se verificó con una sonda de la puerta, sin ejecutar una integración.

## Cambiado

- `tmp_codex/RESULTADO.md` — antepuesto el dictamen de la segunda reapertura al recibo conservado.
- `tmp_codex/salidas/reapertura2-dictamen.md` — bloque antepuesto al resultado.
- `tmp_codex/salidas/reapertura2-regla.py` — sonda de las dos métricas de artículo, el sellado ciego y la tabla del artículo polaco.
- `tmp_codex/salidas/reapertura2-*` — diffs, versiones de referencia y salidas de comprobación de las órdenes indicadas abajo.

## Encontrado

### Hallazgos anteriores cerrados

| Hallazgo del recibo anterior | Arreglo y prueba fresca |
| --- | --- |
| P1, corte antes del verificador | `docs/conocimiento/paginas/recuperacion.md:30–32` separa los bloques recuperados del veredicto y la cita. `reapertura-sonda.mjs`, rc 0, mostró `antesDelVerificador=["a1","a2"]`, `antesDelRedactor=[]` y `razon="sin_evidencia"` tras el rechazo simulado. |
| P1, ranking de artículos | `recuperacion.md:33–35` reserva `search` para el ranking de normas y exige que el ranking de artículos de cada brazo llegue a la selección de bloques, con vigencia y topes comunes. La misma sonda, rc 0, mostró que inyectar los dos órdenes opuestos en `search` produjo `[["a1"],["a1"]]` antes del redactor. |
| P1, caché entre brazos | `recuperacion.md:36–39` exige separar o desactivar la caché de búsquedas. La sonda, rc 0, devolvió `["A","A"]` con caché compartida y `"B"` con caché separada. |
| P2, alcance de 25/30 | `recuperacion.md:7–9` identifica la réplica inválida como orientativa. `verificar-recuperacion.py`, rc 0, devuelve 25 abstenciones respondibles por `sin_evidencia` sin ninguna norma esperada entre las candidatas y 5 con alguna. El informe nocturno, líneas 12–25, registra 12 abstenciones técnicas de causa indeterminada. |
| P2, vía manual | `docs/conocimiento/paginas/encargos-codex.md:49–51` la reserva a fallos de Git o D21 y exige el 85 % de cada archivo puntuable antes de avanzar `main` y cerrar. Coincide con la skill de integración, líneas 25–28, y con `herramientas/codex.mjs:428–440,513–519`. La sonda `reapertura-puerta.mjs`, rc 0, mostró que con 90 % agregado la puerta rechaza `b.ts: 0.00 %`. |

### Hallazgos anteriores pendientes

- **P1 · Regla de recuperación completa**. `recuperacion.md:33–41` conserva el recall de artículos necesarios. Al abreviar el plan retiró la cobertura explícita del conjunto completo, que A05 pedía además del recall. También retiró «mitad ciega medida una vez», cuando ya quedaba por concretar su relación con las tres réplicas. La sonda de la regla, rc 0, confirmó ambas supresiones frente al padre de `e47b4e8` y obtuvo `recall=1/3, conjunto completo=0` en la misma pregunta sintética. El prerregistro debe fijar ambos resultados y la fase de apertura ciega antes de medir.
- **P2 · Alcance de F0.421**. `recuperacion.md:13–19` elimina las inferencias genéricas sobre la reescritura y el híbrido, documenta el empate a 77/84 y conserva correctamente las diferencias Haiku–Qwen3. «Ningún reordenador gana por su regla» sigue siendo demasiado amplio para el veredicto que A05 pedía aclarar. El cotejo local, rc 0, devuelve `Reordenador local: qwen3 (c)`, +10 puntos de recall@10 en investigación y unos 80 s de cadena, inviable tal cual para servir. Haiku queda fuera de propuesta al dar +5,6 en recall@10 y −3,4 en recall@K. El resultado registra 154 de 894 llamadas de reordenado de Haiku que volvieron al orden de fusión. LX.RET1 confirma 72,2 % frente a 47,2 % para la cadena y comparte la descomposición entre brazos. [F0.421](</Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS/20261122_F0421/RESULTADO.md:17>) · [LX.RET1](</Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS/20261122_LX-RET1/RECIBO.md:8>)
- **P2 · Alcance del estudio polaco**. `recuperacion.md:20–26` ya atribuye correctamente DTF al resumen y limita el perjuicio de la reescritura a su uso aislado en cabeza. Distingue la pérdida de 6,1 puntos de pseudo-relevancia en Hit@1 de la ganancia de 6,1 en Hit@20. Sigue faltando el contrapunto que pidió la reapertura sobre la transferencia a citas y el efecto del análisis integrado. El cotejo de arXiv, rc 0, recupera +9,9 puntos de pseudo-relevancia en Hit@100, +7,5 puntos de Hit@1 del análisis integrado y exactitud de cita ASCR-H 67,3 % frente a DTF 70,3 %, p=0,19. La ficha de Ley Abierta conserva el carácter de caso de terceros y coincide con el original guardado. [Artículo original](https://arxiv.org/html/2608.30929v1) · [Caso Ley Abierta](https://alexmj.dev/cases/leyabierta/)

### Fidelidad de la actualización D3/D12

- **P2 · D3**. `8eb6e6d` actualiza las menciones generales de diseño, plan y plataforma. El plan `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md:485,494` aún fija 5 € para el paso de evaluación y la verificación final. El grep del blob, rc 0, devuelve ambos pasos vigentes. La decisión D3 y `pjm search 'tope de gasto'`, rc 0, registran 50 € autorizados en `evt_5a8b3e1c81704821b919`. La mención de 5 € en la definición original del evaluador de la spec, línea 232, queda identificada como histórica.
- **P2 · D12**. El §3 del diseño ya reproduce el permiso condicionado. El §10 de `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:239` sigue atribuyendo a D12 «sin modelo local». El mismo grep devuelve esa frase y `pjm search 'modelos locales'`, rc 0, devuelve el permiso para embeddings, reordenado y un LLM local si se mide que sirve, `evt_e97cede8cf68454589f7`. La página de plataforma describe Haiku como modelo en uso y recoge el permiso para embeddings y reordenado. D12, en DECISIONES.md:19, sigue fiel a la decisión del propietario.

### Observaciones nuevas para la auditoría del prerregistro

- Al citar Hit@20 en `recuperacion.md:22`, expresar la convergencia con el comparador. La tabla 2 da DTF 86,0 % y ASCR-H 84,5 %. La sonda da +1,5 puntos y el contraste pareado del artículo da p=0,45.
- En `recuperacion.md:19`, precisar que LX.RET1 carece de un brazo con un reordenador local alternativo como Qwen3. El recibo incluye una línea base bge-base.
- Fijar en el prerregistro los cortes de normas y bloques y la política para resultados más cortos. El instrumento documental todavía debe materializar la traza antes del verificador por caso.

## Órdenes ejecutadas

- `git status --short --branch`, `git rev-parse HEAD main` y `git merge-base --is-ancestor 8eb6e6d HEAD`, rc 0. HEAD y main coinciden en `e47b4e8`. `ls -l tmp_codex/RESULTADO.md`, rc 1, archivo local inicialmente ausente.
- `git show 8eb6e6d`, `git show e47b4e8` y `git show e47b4e8^:docs/conocimiento/paginas/recuperacion.md`, rc 0. Diffs guardados, 76 y 2.776 líneas. Lectura de AGENTS.md, docs/README.md, D3/D12/D33, páginas del encargo, skills y recibo anterior.
- `node --experimental-transform-types --disable-warning=ExperimentalWarning tmp_codex/salidas/reapertura-sonda.mjs`, `node tmp_codex/salidas/reapertura-puerta.mjs` y `python3 -I tmp_codex/salidas/verificar-recuperacion.py`, rc 0 con y sin `GIT_DIR=/nonexistent`. `cmp` de cada par de salidas, rc 0.
- `python3 -I tmp_codex/salidas/reapertura2-regla.py < tmp_codex/salidas/reapertura2-padre-recuperacion.md`, rc 0 con y sin `GIT_DIR=/nonexistent` y `cmp` rc 0. Salidas de la fixture y de la tabla citadas arriba.
- `rg -n` de cifras y método en los cuatro recibos de CorpusHonduras, rc 0, nueve coincidencias en `reapertura2-cifras-locales.txt`. `rg -n` de DTF, pseudo-relevancia, análisis de consulta y exactitud de cita en `web-arxiv-html.txt`, rc 0, extracto `reapertura2-arxiv.txt`. `sed -n '151,160p;379,382p'` añade tamaños, cobertura y p=0,45. `rg -ni 'citizen|ciudadan|hybrid|híbrido' tmp_codex/salidas/web-source-1.txt`, rc 0.
- `git grep -n -Ei 'sin modelo local|no hay modelo local|tope de 5 €' 8eb6e6d -- docs/superpowers/plans docs/superpowers/specs`, rc 0, cuatro coincidencias guardadas. Desde el principal, `pjm search` para «modelos locales», «50 euros» y «tope de gasto», rc 0. «50 euros» sin resultados, la tercera consulta sí recuperó D3.
- `node herramientas/saber.mjs lint`, rc 0, 18 páginas y avisos 40/40 en CLAUDE.md y 30/30 en DECISIONES. `git diff --check 8eb6e6d^ 8eb6e6d` y el equivalente de `e47b4e8` acotado a las dos páginas auditadas, rc 0. El chequeo completo de `e47b4e8` dio rc 2 por espacios en parches archivados y una línea vacía en un log de recibo.
- `git show e47b4e8:docs/encargos/RECIBOS/20261212_A05-AUDITORIA/RESULTADO.md`, `python3 -I` para anteponer el dictamen y comprobar el sufijo por bytes, y `git status --short`, rc 0. Árbol versionado limpio.

Siguiente paso: El autor corrige los puntos pendientes y el coordinador somete el prerregistro de comparación a su propia auditoría antes de ejecutar cualquier brazo.

---

Arreglos A05: NO CONFORME
El plan ya exige trazas por caso y una regla previa, pero permite medir después del verificador, comparar brazos con resultados de caché cruzados y evaluar un índice por artículo mediante una interfaz que devuelve normas. Quedan además afirmaciones sin respaldo en el resumen de evidencia y una vía manual que omite explicitar la puerta por archivo.

Reapertura D33 · `858b298..2af823d`. Se inspeccionaron los dos commits con `git show`. `1708fc6` registra D12 y adapta el plan al permiso del propietario. `2af823d` revisa la evidencia, el diseño de medición y el ciclo de integración, y versiona el recibo histórico de A05. La auditoría se limita a este rango.

## Skills usadas

- `superpowers:using-superpowers`: selección de instrucciones para la reapertura.
- `superpowers:requesting-code-review`: segunda revisión independiente y contraste de sus hallazgos con fuentes y sondas locales.
- `superpowers:verification-before-completion`: reproducción con y sin Git, lint documental y comprobación de la conservación del recibo.
- `cierre-de-sesion`: lint, estado del árbol y cierre en este resultado. El encargo reserva al coordinador los cambios en Git y projectmem.

## Bloqueado

- Se cotejó el artículo de arXiv con la copia de su fuente original guardada en A05. La reapertura no hizo peticiones externas. El cotejo anterior de Ley Abierta se conserva íntegro y su texto permanece igual en este rango.
- El lint documental necesita listar archivos versionados con Git. En el árbol real dio rc 0. Con `GIT_DIR=/nonexistent` dio rc 1, con `fatal: not a git repository: '/nonexistent'`. Las reproducciones focales sí corren sin Git y dan la misma salida.
- El encargo excluye la actualización posterior de la spec. Las sondas usan fixtures y no acreditan resultados de ningún brazo futuro.

## Cambiado

- `tmp_codex/RESULTADO.md`: dictamen de reapertura antepuesto a la copia exacta del recibo anterior versionado, recuperada porque el archivo local faltaba.
- `tmp_codex/salidas/reapertura-dictamen.md`: bloque de reapertura usado para ensamblar y comprobar el resultado.
- `tmp_codex/salidas/reapertura-sonda.mjs`: sonda local para los dos cortes de evidencia, el contrato de `search` y la caché.
- `tmp_codex/salidas/reapertura-puerta.mjs`: sonda local que contrasta el umbral agregado y la función de la CLI que comprueba archivos.
- Los demás archivos `reapertura-*.txt` de `tmp_codex/salidas/` conservan salidas de las órdenes de abajo.

## Encontrado

### Qué se corrigió

- **Regla de comparación del P1 original**. `recuperacion.md:40–54` ya manda fijar antes de medir las referencias por fecha, los faltantes, el denominador, recall de artículos necesarios y cobertura del conjunto, controles emparejados, umbral, réplicas y guardas. Separa el descarte por búsqueda de la adopción con respuesta completa. La batería conserva sellado y mitad ciega. Al concretar el prerregistro queda por asignar las tres réplicas y la única apertura ciega a sus fases respectivas.
- **Precisión de las cifras y fuentes**. El 25/30 se refiere ahora a normas candidatas en casos respondibles, antes de T44. F0.421 ya describe +5,6 y −3,4 puntos y que su regla no da ganador. Polonia ya declara 264 de 300 recuperables y el desequilibrio de anotaciones (27 % del corpus frente al 100 % de las referencias). El P3 de Qwen3 y la unidad del 83/84 se cierran: el prerregistro F9-4-rerankb:12 fija Qwen3-Reranker-0.6B y el recibo F9-4-confirmacion3 mide documento y norma.
- **Ciclo principal de integración**. `encargos-codex.md:43–50` ya pide `REVISION.md`, deja lo aprendido para después de integrar y usa la CLI de lotes partiendo de main limpio. La comprobación de main limpio y del avance después de puntuar se ve en `herramientas/codex.mjs:485–487,513–519`.
- **D12 fiel a lo registrado por el propietario**. `docs/DECISIONES.md:19` conserva el permiso para los modelos locales sujeto a evidencia real y el presupuesto mensual previsto de 100 USD para OpenAI y 200 USD para Claude. `recuperacion.md:55–58` recoge el permiso de usar los créditos a criterio de Claude. `pjm search` devolvió las citas del propietario en `evt_e97cede8cf68454589f7` y `evt_5325150b259446498bcb`. El registro distingue esas cifras previstas del tope operativo de D3.

### Hallazgos pendientes

- **P1 · `docs/conocimiento/paginas/recuperacion.md:37–39`**. El instrumento ya se exige para todos los casos, pero «previos al redactor» admite tomar el corte después del verificador. En `src/pipeline/run.ts:240–254`, el corte de recuperación precede a la verificación, que puede filtrar bloques o abstenerse antes de redactar. La sonda `node --experimental-transform-types --disable-warning=ExperimentalWarning tmp_codex/salidas/reapertura-sonda.mjs`, rc 0, obtuvo `antesDelVerificador: ["a1","a2"]`, `antesDelRedactor: []`, `razon: "sin_evidencia"`. Contar esa segunda lista como recuperación convertiría un rechazo del verificador en dos fallos del buscador. El contrato de medición necesita declarar el corte de recuperación antes del verificador y registrar aparte lo que llega a redacción cuando interese medir esa etapa.
- **P1 · `recuperacion.md:49–58`**. La página propone un índice por artículo y mide cada brazo como conector `search` del chat. El contrato actual devuelve `NormaMeta[]` (`src/sources/types.ts:4–15`) y el chat vuelve a leer los bloques de cada norma y los ordena con `selectBlocks` (`src/pipeline/run.ts:118–166`). La misma sonda, rc 0, pasó dos rankings de artículo opuestos en el resultado sintético de `search` para la misma norma, con tope de un bloque para hacer visible el orden. Ambos enviaron `["a1"]` al redactor. El conector de normas basta para la primera métrica. La de artículos necesita que cada brazo entregue su ranking al punto de selección de bloques, con vigencia y topes comunes.
- **P1 · `recuperacion.md:43,57–58`**. «Misma caché» debe fijar el mismo régimen de caché con claves independientes por brazo o excluir la caché de búsquedas. El conector de chat usa `withCache` (`src/server/deps.ts:63–65`), cuya clave es fuente y hash de consulta y límite (`src/cache/cached-connector.ts:19–20,58–64`). La misma sonda, rc 0, reprodujo `cacheCompartida: ["A","A"]` y `cacheSeparada: "B"`. Con caché compartida, el segundo brazo puede devolver el resultado del primero sin consultarse, sesgando recall, latencia y coste.
- **P2 · `recuperacion.md:7–9`**. La proporción se reproduce, pero se sigue omitiendo que proviene de una réplica inválida, de uso orientativo. `python3 -I tmp_codex/salidas/verificar-recuperacion.py`, rc 0, devuelve 25 abstenciones `sin_evidencia` sin ninguna norma esperada y 5 con alguna. `nl -ba docs/evidencia/2026-12-12-informe-nocturno.md | sed -n '12,25p'`, rc 0, identifica 12 abstenciones técnicas de causa indeterminada e invalida la réplica. El 25/30 describe ese subconjunto y no establece la causa de la baja cobertura general.
- **P2 · `recuperacion.md:17–22,32–33`**. Se corrigió el veredicto de F0.421, pero la conclusión «la reescritura con LLM ayuda» no está aislada en el contraste y «el híbrido simple empeora» carece del comparador. El cotejo local de abajo, rc 0, muestra las mismas subpreguntas en los cuatro brazos de F0.421, 154/894 llamadas Haiku que volvieron al orden de fusión y empate a 77/84 entre denso e híbrido en F9.4. LX.RET1 mide la cadena descompuesta con RRF y reranking, sin un brazo que aísle el efecto de reescribir. La caída frente a la cadena reordenada no demuestra caída frente a denso.
- **P2 · `recuperacion.md:25–33`**. Se corrigió el denominador polaco, pero la atribución de DTF contradice el resumen y las conclusiones de las ablaciones siguen siendo demasiado generales. El extracto de arXiv de abajo, rc 0, devuelve «using no model call before generation» en el propio resumen. La pseudo-relevancia cae 6,1 puntos en Hit@1 y sube 6,1 en Hit@20 y 9,9 en Hit@100. La reescritura aislada empeora en la cabeza, pero el análisis integrado en la cascada aporta 7,5 puntos en Hit@1. Tampoco se observó una mejora significativa de exactitud de cita con ASCR-H frente a DTF (67,3 % frente a 70,3 %, p=0,19). [Artículo original](https://arxiv.org/html/2608.30929v1)
- **P2 · `docs/conocimiento/paginas/encargos-codex.md:49–51`**. El camino manual queda habilitado cuando la CLI se detiene «a medias», incluso si se detuvo al rechazar un archivo puntuable. La frase «verificación de la punta» admite tomar como suficiente el umbral global y pasar a `merge --ff-only` y `cerrar`. `node tmp_codex/salidas/reapertura-puerta.mjs`, rc 0, muestra 90 % agregado frente al mínimo de 85 %, mientras la función real de `herramientas/codex.mjs:428–440` rechaza `b.ts: 0.00 %`. La prueba es sintética y no hace operaciones Git. La ruta de recuperación debe conservar esa puerta antes de avanzar main, o seguir la skill de integración (:25–28) y diagnosticar el fallo o reducir el lote.

Observación del recibo incorporado: el `diff --check` del rango completo señala una línea vacía al final de `codex_salida.log:100`. El mismo chequeo limitado a los tres documentos corregidos devuelve rc 0.

## Órdenes ejecutadas

- `git status --short`, `git rev-parse --short HEAD`, `git log --oneline 858b298..2af823d`, `git show --stat 1708fc6`, `git show --stat 2af823d`, `git show 1708fc6 -- docs/DECISIONES.md docs/conocimiento/paginas/recuperacion.md`, `git show 2af823d` y `git diff --unified=2 858b298..2af823d -- docs/DECISIONES.md docs/conocimiento/paginas`: rc 0. HEAD `2af823d`, dos commits, árbol versionado limpio. Se guardaron ambos shows y el diff documental.
- `node herramientas/saber.mjs lint`: rc 0, «ok: 18 páginas» y avisos de topes 40/40 y 30/30. Con `GIT_DIR=/nonexistent`: rc 1 porque el lint enumera páginas con Git.
- `git diff --check 858b298..2af823d`: rc 2 por el log del recibo. `git diff --check 858b298..2af823d -- docs/DECISIONES.md docs/conocimiento/paginas/encargos-codex.md docs/conocimiento/paginas/recuperacion.md`: rc 0.
- `python3 -I tmp_codex/salidas/verificar-recuperacion.py`: rc 0 en ambas ejecuciones, con y sin `GIT_DIR=/nonexistent`. `cmp tmp_codex/salidas/reapertura-replica{,-sin-git}.txt`: rc 0. 105 casos, 38 respuestas sin candidatas visibles y 67 abstenciones sin bloques visibles.
- `node --experimental-transform-types --disable-warning=ExperimentalWarning tmp_codex/salidas/reapertura-sonda.mjs`: rc 0 con y sin `GIT_DIR=/nonexistent`. `cmp tmp_codex/salidas/reapertura-sonda{,-sin-git}.txt`: rc 0. El primer intento sin transformación requirió habilitarla por un parámetro de propiedad TypeScript (rc 1). El siguiente requirió completar la ficha sintética conforme al esquema de caché (rc 1).
- `node tmp_codex/salidas/reapertura-puerta.mjs`: rc 0 con y sin `GIT_DIR=/nonexistent`. `cmp tmp_codex/salidas/reapertura-puerta-{normal,sin-git}.txt`: rc 0.
- `node herramientas/codex.mjs --help`: rc 0. Confirma la sintaxis de lotes y `--autor-claude`. Se contrastó con `nl -ba .agents/skills/integrar-encargo/SKILL.md | sed -n '10,55p'` y las líneas de la CLI indicadas en los hallazgos.
- Con `base=/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS`, `rg -n 'mismas subpreguntas|154 de 894|5,6|−3,4|5 puntos|57 de 84|2,38' "$base"/{20261029_F9-4-confirmacion3/DECISION.md,20261122_F0421/{PRERREGISTRO,RESULTADO}.md,20261122_LX-RET1/RECIBO.md}` y `rg -n -i 'qwen3|bge.m3' "$base"/{20261028_F9-4-rerankb,20261029_F9-4-confirmacion3}/PRERREGISTRO.md`: rc 0 en ambas órdenes. Salidas `reapertura-cotejo-local.txt` y `reapertura-qwen.txt`.
- `sed -n '23p;156p;334p;451p;455p;459p;504p' tmp_codex/salidas/web-arxiv-html.txt`: rc 0, salida `reapertura-arxiv.txt`. `nl -ba docs/evidencia/2026-12-12-informe-nocturno.md | sed -n '12,25p'`: rc 0, réplica inválida.
- Desde `/Users/fonsi/Documents/n8nJuridico`: `pjm brief` y `pjm search` para «modelos locales», «100 dólares», «200 dólares», «créditos de OpenAI» y «D12». Todos rc 0, con salidas en `tmp_codex/salidas/reapertura-pjm-*.txt` del worktree.
- Comprobación final por bytes con `python3 -I`: dictamen al principio y recibo de A05 íntegro al final, rc 0. `git status --short`: rc 0 sin cambios versionados.

Siguiente paso: Que el autor corrija los puntos pendientes del plan y del ciclo de integración, y devuelva el arreglo para verificación D33.

---

Recuperación: NO CONFORME

**A05 · Auditoría cruzada D33.** Revisé `6df996b..858b298e26aba8d842115a2eff07c7b0f9a755fd`, según la delimitación de A04 y el último SHA indicado. El rango real contiene diez commits, incluidos T50 de Codex como contexto de integración y la última corrección de la página de recuperación. Apliqué las restricciones de ruta de los trailers. El archivo `AUDITADO_HASTA` del árbol todavía apunta a `cb034e5`. El corte `6df996b` es el alcance de este encargo. T48 (reapertura) y T52 quedan para la enmienda 3.

El 25/30 se reproduce en un subconjunto de una réplica inválida. El plan propone dos métricas que los informes actuales no observan simultáneamente y deja abiertos los controles que harían comparables los brazos.

## Skills usadas

- `superpowers:using-superpowers`, selección de las guías aplicables.
- `superpowers:requesting-code-review`, revisión delegada de fuentes originales y del lote sobre SHAs fijados. Contrasté los resultados con las extracciones, el árbol y las salidas locales.
- `superpowers:verification-before-completion`, reproducción independiente del 25/30, verificación de fuentes y comprobaciones de cierre.
- `cierre-de-sesion`, comprobación del estado del árbol, lint y recibo. Apliqué las reglas de solo lectura del encargo.

## Bloqueado

- La evidencia de Ley Abierta sobre la regresión se pudo leer en el caso original. Esa página carece del banco, los resultados y el arnés necesarios para reproducirla.
- La cifra de créditos y su fecha constan en projectmem como parte de una propuesta. Su saldo y caducidad en la cuenta carecen de verificación independiente en este encargo.
- El arnés de medición propuesto requiere una batería sellada, trazas de las dos etapas y un prerregistro concreto. La auditoría cotejó los datos ya guardados.
- No había herramienta `ctx_resume` expuesta. El trabajo se hizo con CLI a partir del árbol fijado y projectmem en lectura.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, comprobaciones y pendientes de A05.
- `tmp_codex/salidas/contraste-arxiv.txt` — Extracto de comprobación de una afirmación.
- `tmp_codex/salidas/contraste-f0421.txt` — Extracto de comprobación de una afirmación.
- `tmp_codex/salidas/diff-check-a05.txt` — Salida de la comprobación de whitespace.
- `tmp_codex/salidas/lint-a05.txt` — Salida de lint.
- `tmp_codex/salidas/local-20261029_F9-4-confirmacion3-DECISION.md.txt` — Extracto numerado del recibo original.
- `tmp_codex/salidas/local-20261029_F9-4-confirmacion3-PRERREGISTRO.md.txt` — Extracto numerado del recibo original.
- `tmp_codex/salidas/local-20261122_F0421-RESULTADO.md.txt` — Extracto numerado del recibo original.
- `tmp_codex/salidas/local-20261122_LX-RET1-RECIBO.md.txt` — Extracto numerado del recibo original.
- `tmp_codex/salidas/lote-huella-repetida.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-huella.mjs` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-huella.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-marca-sin-git.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-marca.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-pesado-sin-git.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-pesado.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/lote-pjm.txt` — Evidencia de Git, marca o pruebas focales del lote.
- `tmp_codex/salidas/pjm-15% de margen.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-Objetivo final.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-OpenAI.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-Sonnet.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-Stryker incremental.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-T47.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-T50+T51.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-T50.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-T51.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-brief.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-créditos de OpenAI.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-etapa barata.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-rebase.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/pjm-tope de DECISIONES.txt` — Salida de consulta de projectmem.
- `tmp_codex/salidas/plan-medicion.txt` — Extracto numerado del plan auditado.
- `tmp_codex/salidas/politica-diff.txt` — Diff de política de recursos y decisiones delegadas.
- `tmp_codex/salidas/reproduccion-recuperacion-sin-git.txt` — Salida de la reproducción del 25/30.
- `tmp_codex/salidas/reproduccion-recuperacion.txt` — Salida de la reproducción del 25/30.
- `tmp_codex/salidas/show-04a057a.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-05e0b85.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-5e16b71.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-858b298.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-9e364b1.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-9eb7419.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-bf834d8.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-e09e9a6.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-f73737e.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/show-f8ee5c3.txt` — Diff del commit y motivación.
- `tmp_codex/salidas/verificar-recuperacion.py` — Script local de reproducción.
- `tmp_codex/salidas/web-arxiv-html.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.
- `tmp_codex/salidas/web-firecrawl-help.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.
- `tmp_codex/salidas/web-firecrawl-robots-0.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.
- `tmp_codex/salidas/web-firecrawl-robots-1.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.
- `tmp_codex/salidas/web-firecrawl-scrape-help.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.
- `tmp_codex/salidas/web-source-0.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.
- `tmp_codex/salidas/web-source-1.txt` — Fuente pública, reglas de acceso o ayuda de Firecrawl.

## Encontrado

### Hallazgos sobre recuperación

**P1 · `docs/conocimiento/paginas/recuperacion.md:37`**. La métrica exige saber, en cada caso, si las normas esperadas llegan a las cinco candidatas y si sus artículos llegan a los ocho bloques disponibles antes de redactar. El límite de cinco existe en `src/pipeline/run.ts:44–55` y el de ocho en `src/server/deps.ts:18,77`. Pero `eval/run.ts:353–370` guarda candidatas solo para las abstenciones y evidencia solo para las respuestas. `src/pipeline/run.ts:205–210` ya ha filtrado esa evidencia a la que se citó. Con la salida actual, una omisión del redactor puede contarse como fallo de recuperación y no se puede comparar la cascada completa en todos los brazos. Prueba `python3 -I tmp_codex/salidas/verificar-recuperacion.py`, rc 0 con y sin Git. Del informe, 38 respuestas sin candidatas visibles y 67 abstenciones sin bloques visibles. `rg -n 'candidatas:|evidencias:' eval/run.ts`, rc 0, líneas 360 y 365 en salidas mutuamente excluyentes. La etapa de búsqueda propuesta debe acreditar que entrega ambos puntos de corte para cada caso antes de medir.

**P1 · `recuperacion.md:39–45`**. El esquema incluye sellado, estratos, prerregistro y guardas, pero deja abierta la regla que decidirá un cambio. En casos complejos, recuperar un artículo de tres puede dar un acierto pleno si se usa Hit@8. Los brazos tampoco fijan sobre qué bolsa se aplica cada reordenador ni si una anotación de índice se compara con el mismo índice sin anotaciones. Es posible atribuir a un componente una mejora debida a cambiar el conjunto de candidatos. Prueba `git show 858b298:docs/conocimiento/paginas/recuperacion.md | nl -ba | sed -n '35,49p'`, rc 0. La salida difiere del prerregistro operativo existente en `eval/PRERREGISTRO.md:105–158`, que sí fija réplicas, denominador y umbrales para T44. Para esta comparación faltan identificadores de norma y artículo/versión por fecha, denominador fijo y política ante faltantes, recall de artículos necesarios y cobertura del conjunto completo, controles emparejados, umbral y réplicas, y condiciones comparables de caché, latencia y coste. Las guardas deben incluir los fallos técnicos y la seguridad jurídica al validar el brazo completo. El resultado de búsqueda sirve para descartar; la adopción requiere comprobar también la respuesta.

**P2 · `recuperacion.md:7–8`**. La cifra existe, pero el titular la proyecta al estado actual y mezcla norma candidata con artículo. Al unir el JSON de la réplica con la v1.1, restringiendo a respondibles, salen 25 abstenciones `sin_evidencia` sin ninguna norma esperada entre las candidatas y 5 con alguna. Hay además 9 `llm_no_disponible` sin ninguna norma esperada y 1 con alguna en ese mismo subconjunto de respondibles. No se observa aquí si el artículo alcanzó los bloques cuando sí llegó alguna norma. El informe nocturno, líneas 12–25, marca la réplica inválida y la causa de sus cortes técnicos sin determinar. Orden `python3 -I tmp_codex/salidas/verificar-recuperacion.py`, rc 0, salida en `reproduccion-recuperacion.txt`.

**P2 · `recuperacion.md:17–21,32–33`**. El «empate» de F0.421 oculta que Haiku supera por 5,6 puntos en rec@10, fuera de la regla de <5, y queda 3,4 por debajo en rec@K. El preregistro exigía ganar ≥5 en ambas métricas para proponer Haiku. El 17 % de llamadas de Haiku volvió al orden de fusión por fallo de formato. Tampoco se aísla la descomposición: los cuatro brazos reciben las mismas subpreguntas y LX.RET1 mantiene la cadena previa. En F9.4 el híbrido empata con denso a R@5 (77/84), mientras que en F0.421 se compara con la cadena reordenada. La conclusión genérica «reescritura ayuda» y «híbrido simple empeora» carece de ese contraste causal en los recibos citados. Orden `rg -n '17 %|5,6|parámetros|mismas subpreguntas|57 de 84' "$base"/{20261029_F9-4-confirmacion3/DECISION.md,20261122_F0421/{PRERREGISTRO,RESULTADO}.md}`, rc 0. Salidas y cifras exactas en el cotejo.

**P2 · `recuperacion.md:23–28,32`**. La ficha de Polonia omite que los porcentajes de ranking usan 264 casos recuperables de 300. Las anotaciones cubren el 100 % de las referencias frente al 27 % del corpus. La pseudo-relevancia cae 6,1 puntos en Hit@1 y sube 6,1 en Hit@20 y 9,9 en Hit@100. La reescritura aislada decae; el análisis integrado en la cascada aporta 7,5 puntos en cabeza. DTF prescinde de llamadas al modelo en la recuperación, según el propio resumen, y usa anotaciones offline. El Hit@1 superior tampoco acredita mayor exactitud de cita (67,3 % ASCR-H frente a 70,3 % DTF, p=0,19). Orden `rg -n 'Retrievable n|dense-prf scores|dense-rephrased scores|Citation accuracy|factor of 9.5' tmp_codex/salidas/web-arxiv-html.txt`, rc 0. [Artículo original](https://arxiv.org/html/2608.30929v1)

**P3 · `recuperacion.md:13–16`**. Se pudo abrir el recibo del modelo y comprobar que el prerregistro fija Qwen3-Reranker-0.6B. Se puede sustituir la atribución indirecta por esa fuente. El 83/84 mide procedencia de documento/norma. No acredita recall de artículos. Orden `rg -n -i 'qwen3|bge.m3' "$base"/{20261028_F9-4-rerankb,20261029_F9-4-confirmacion3}/PRERREGISTRO.md`, rc 0, líneas 12 y 18 respectivamente.

### Cotejo cifra por cifra

| Página | Fuente abierta y resultado |
|---|---|
| 7–8 · 25 de 30 | **Sí**, JSON de `eval/resultados/2026-12-11T21-33-51.166Z-dd573728-de3c-47c5-a51a-e49266bb5e6c-r1.json`, banco `eval/cases/v1.1.jsonl` e informe nocturno:12–25. 25/30 `sin_evidencia` respondibles sin ninguna norma esperada. Réplica inválida. |
| 12–16 · 84, una pasada, R@5 83/84 por documento y norma, 57/84 léxico, 77/84 denso y 77/84 híbrido, 2,38 s/consulta y modelo 0.6B | **Sí**, recibos `20261029_F9-4-confirmacion3/{DECISION,PRERREGISTRO}.md`, datos `RESULTADO.json` y `20261028_F9-4-rerankb/PRERREGISTRO.md:12`. Muestreo por guion y una ejecución tras el sellado. BGE-M3 y Qwen3 local confirmados. 2,38 s corresponde al reordenador en ese banco. |
| 16–19 · n=30, <5 puntos, rec@K 62 %/58 %, rec@10 47 %/41 % | **Sí**, `20261122_F0421/RESULTADO.md:2–22` y `privado/cifras.txt:19–20`. En investigación, Qwen3 61,7 % y Haiku 58,3 % @K; Haiku 46,7 % y Qwen3 41,1 % @10. El <5 es un criterio de ruido del recibo. |
| 20–22 · n=30, rec@K 72,2 %, 47,2 % y 53,3 % | **Sí**, `20261122_LX-RET1/RECIBO.md:8–14`. Mismos casos de F0.421. Los tres brazos son actual, RRF y RRF con Haiku. El brazo final se midió antes del cambio de lotes posterior. Los costes y latencias de recibos diferentes se dejaron fuera de la comparación. |
| 23–25 · arXiv 2608.30929, 82.508, 1.133, 300, rank 1 72,3 %, 61,7 %, 52,3 %, +27,6 pp | **Sí**, resumen y artículo, tablas 1–3. Corpus y tamaño bruto correctos; métricas de ranking sobre 264. 72,3 − 44,7 = 27,6 al retirar el reordenador de esa cascada. |
| 26–28 · k=20, ≈1/9 de latencia, <1/2 de coste | **Sí**, artículo, tablas 2 y 5. DTF 86,0 % y ASCR-H 84,5 %. p50 820/7.784 ms (10,53 %) y 0,108/0,230 USD por 100 consultas (46,96 %), con generación incluida. |
| 29–31 · 12.415 leyes, int8, AGPL-3.0 | **Sí**, caso Ley Abierta del autor. Confirma la cifra, la licencia, BM25 + vectores int8 + reordenado LLM y la regresión que detectó el arnés para el primer híbrido BM25 + RRF + Gemini. |
| 37–45 · cinco normas, ocho bloques, v1.1 y T42 | **Sí**, `src/pipeline/run.ts:44–55`, `src/server/deps.ts:18,77`, `eval/PRERREGISTRO.md:8–20`, banco v1.1 y encargo T42. Cinco y ocho son topes. El prerregistro describe la elaboración a partir de texto oficial. En este corte T42 figura entregada y pendiente de integración. |
| 46–49 · D12, D1, 17-12 | **Sí** para el texto de D12 y D1 en `docs/DECISIONES.md`. **Sí** para el 17-12-2026 como fecha anotada por Claude, `evt_2b74cdda9da745758cc3`. **Sin acceso** a comprobación de cuenta. |

Los recibos externos, en la tabla, son relativos a `/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS/`. Fuentes públicas abiertas [arXiv](https://arxiv.org/abs/2608.30929), [texto completo](https://arxiv.org/html/2608.30929v1) y [Ley Abierta](https://alexmj.dev/cases/leyabierta/).

### Decisiones del propietario y propuesta

- **Haiku y Sonnet.** Registro fiel a la orden citada, «sí, sigue con Haiku y mide también Sonnet como redactor», `evt_6f534ab6811a4e9cb7d8`. D9 conserva Haiku para el chat. La prueba futura cambia solo el redactor y conserva Haiku en planificación y verificación. `src/server/deps.ts:77–78` y `src/pipeline/run.ts:254–256` concuerdan con lo vigente al SHA, con un proveedor compartido y esfuerzo de redacción configurable. El evento separa la medición pendiente del despliegue. T52 está fuera de este alcance.
- **Objetivo final.** Registro fiel. La cita de `evt_46f1a8905c124bfaaa47` coincide con la introducida por `04a057a` en la spec:19–21. Los requisitos derivados conservan ingesta completa, datos cotejables con su fuente, cruce con los documentos y el derecho, valoración verificable y aviso de cotejo.
- **Créditos de OpenAI.** `pjm search "créditos de OpenAI"` devuelve `evt_2b74cdda9da745758cc3` como nota de Claude. Propone 170 USD con caducidad anotada el 17-12-2026, solo para comparar embeddings frente a BGE-M3 y para redactar preguntas. Queda pendiente el OK y la clave. `recuperacion.md:47–49` conserva la condición y el carácter experimental. El futuro brazo necesita presupuestar embeddings del corpus y de las consultas. Cualquier ayuda al redactar la batería debe quedar fijada antes de probar los brazos y los oros requieren validación contra fuentes.

### Lote T50 + T51

- **Rebase e integración comprobados.** `git range-diff 5e16b71..c7a5062 04a057a..f8ee5c3` devuelve `8f38dda = 9eb7419` y `c7a5062 = f8ee5c3`, rc 0. El reflog de main registra `f8ee5c3 merge codex/integrar-a04: Fast-forward`. El diff entre las puntas solo modifica la spec del objetivo final. El blob de `encargos-codex.md` coincide antes y después del rebase. La comparación con el diff entregado de T51 da el mismo patch-id de herramientas (`602b10a7…`), y la comparación equivalente de T50 da `fddef269…`. En T51, el añadido de Claude está en `encargos-codex.md:16–17`. La resolución final conserva el cambio, aunque el conflicto intermedio carece de registro disponible.
- **Marca comprobada.** `node tmp_codex/salidas/lote-huella.mjs`, rc 0, da la misma huella de producto `ac99c2fa…` a `c7a5062` y `f8ee5c3`. La implementación de T47 lee la marca cuyo OID es `c7a5062`, imprime «producto ya verificado en c7a5062…» y devuelve `null` sin invocar el verificador. El primer lote T47+T49 tiene otra huella, y la edición de la skill en `9e364b1` genera una nueva que conserva el HEAD auditado. La marca acredita el acierto de caché. Los 1409 s y el 88,74 % declarados en la motivación del cierre quedan sin corroboración porque no apareció la salida original ni el informe de mutaciones.
- **P2 · `docs/conocimiento/paginas/encargos-codex.md:45–51`.** La página todavía manda escribir lo aprendido antes de integrar y presenta el rebase y avance manual como ciclo habitual. La skill vigente, `.agents/skills/integrar-encargo/SKILL.md:17,23–29`, exige main limpio, integra desde la CLI con puerta por archivo puntuable y difiere la escritura al paso 7. Seguir la página puede ensuciar main antes de la integración o dejar sin ejecutar la puerta del 85 % de la CLI. Las dos órdenes `git show … | rg …` del registro devuelven rc 0 y muestran ambas instrucciones en conflicto. La comprobación de la resolución documental del lote no elimina este desacuerdo.

### Inspección por commit

| Commit | Motivación y resultado de la comprobación |
|---|---|
| `f73737e` | Regla del 15 % y decisiones delegadas. La cita de recursos coincide con `evt_b301f7b1ecd048b3a148` y encargo T50. Aplazar Stryker incremental y permitir una etapa barata solo como filtro coincide con `evt_ed61611e467245e79ba7` y `evt_a150b397181d4c2ba617`. El lint acredita el tope de 30/30. La propuesta de ampliarlo consta en el documento y el límite de código sigue en 30. |
| `05e0b85` | Corrige el orden de aprendizaje e integración en la ruta declarada de la skill. El cambio es coherente con la puerta de main limpio; quedó la discrepancia con la página del ciclo. La salvedad de la réplica en la versión final se usa como contexto del 25/30. |
| `e09e9a6` | Recibo T50 y encargo T51 ampliado para recibos en curso y aciertos de caché. Se contrastó el diff y sus motivaciones con la entrega posterior. Las cifras del recibo son históricas. |
| `5e16b71` | Versiona la entrega T51 para partir de main limpio. El diff del recibo permite comparar el parche de herramientas con el integrado. Los 200 tests son el resultado comunicado por la entrega, distinto de las 14 pruebas focales ejecutadas aquí. |
| `04a057a` | Formaliza el objetivo final. La cita y sus requisitos corresponden al evento del propietario. |
| `9eb7419` | Autor-codigo: codex. Contexto del lote. Patch-id y range-diff conservados. Suite focal de cola ejecutada con y sin Git. |
| `f8ee5c3` | Revisión limitada a `encargos-codex.md`. El añadido de caché de puntuaciones y recibos es compatible con T51; el procedimiento anterior de la misma página se contradice con la skill. |
| `9e364b1` | Revisión limitada a la skill indicada. Retira la vía manual provisional tras T51. Se comprobó el avance de main y se distinguieron las marcas anterior y posterior a la edición de la skill. |
| `bf834d8` | Introduce las fuentes y el plan de recuperación. Se contrastó su motivación con el 25/30, los recibos y los textos originales. |
| `858b298` | Corrige atribuciones y distingue norma de disposición. La página aún requiere los cambios documentados arriba. |

## Órdenes ejecutadas

- `git status --short --branch`, `git rev-parse HEAD`, `git log --reverse --format='%h %s' 6df996b..858b298`, `git log --reverse --format='%h %s%n%b' 6df996b..858b298` y `git reflog -10`, rc 0. HEAD fijado y diez commits.
- `git show --format=fuller <hash>` por cada entrada anterior, rc 0 las diez. Con `-- <ruta>` para `05e0b85`, `f8ee5c3` y `9e364b1`, y `--stat` para el commit de Codex `9eb7419`. Diffs en `salidas/show-*.txt`. `git show --format=fuller f73737e -- docs/evidencia/2026-12-12-{auditoria-procedimiento,informe-nocturno}.md`, rc 0.
- `nl -ba "$base/<recibo>/<archivo>"` y `rg -n` de cifras y método, rc 0 para los cuatro extractos de `salidas/local-*.txt`, el modelo en F9-4-rerankb y los porcentajes de F0.421. `python3 -I - "$base/20261029_F9-4-confirmacion3/RESULTADO.json"`, rc 0, 84 por modo y sello registrado OK. `base` apunta al directorio de recibos indicado en el cotejo.
- `python3 -I tmp_codex/salidas/verificar-recuperacion.py` y la misma con `GIT_DIR=/nonexistent`, rc 0/0. `cmp tmp_codex/salidas/reproduccion-recuperacion{,-sin-git}.txt`, rc 0. `git show 858b298:docs/conocimiento/paginas/recuperacion.md | nl -ba | sed -n '35,49p'`, rc 0.
- Firecrawl local por CLI, `TMPDIR="$PWD/tmp_codex" FIRECRAWL_API_KEY=local firecrawl --api-url http://127.0.0.1:3002 scrape '<URL>' --format <formato>` a `salidas/web-*.txt`. `https://arxiv.org/robots.txt` y `https://alexmj.dev/robots.txt` con `rawHtml`, rc 0/0. Después, `https://arxiv.org/abs/2608.30929`, `https://alexmj.dev/cases/leyabierta/` y `https://arxiv.org/html/2608.30929v1` con `markdown`, rc 0/0/0. Se respetaron las pausas de los dominios. La CLI indicó que no pudo guardar sesiones auxiliares, y las extracciones requeridas se guardaron. La sonda inicial `curl` hacia `/health` fue rechazada por el hook al no redirigir el cuerpo; se usó la CLI prevista para abrir las fuentes.
- `pjm brief` y `pjm search` desde el repo principal con `Sonnet`, `OpenAI`, `Objetivo final`, `créditos de OpenAI`, `T50`, `T51`, `T47`, `Stryker incremental`, `etapa barata`, `tope de DECISIONES`, `15% de margen`, `rebase`, `T50+T51`, `1409`, `88,74`, `conflicto` y `c7a5062`, rc 0 cada una. Extractos en `salidas/pjm-*.txt` y `salidas/lote-pjm.txt`. Las búsquedas de cifras de verificación y conflicto retornaron «No matches».
- `git range-diff 5e16b71..c7a5062 04a057a..f8ee5c3`, `git diff --name-status c7a5062 f8ee5c3`, `git diff c7a5062 f8ee5c3 -- docs/conocimiento/paginas/encargos-codex.md`, `git reflog show main --format='%h %gs'`, rc 0 en cada orden. Parches equivalentes y fast-forward.
- `git show f8ee5c3:docs/conocimiento/paginas/encargos-codex.md | rg -n 'lo aprendido se pasa antes|^6\.|^7\.|--ff-only|forzar-producto'` y `git show 9e364b1:.agents/skills/integrar-encargo/SKILL.md | rg -n 'paso 7|^6\.|^7\.|puntuable|docs/'`, rc 0/0. Contradicción reproducida.
- `TMPDIR="$PWD/tmp_codex" node tmp_codex/salidas/lote-huella.mjs`, rc 0 en ambas ejecuciones. Inspección de huellas y marca real en lectura. `node --test herramientas/lib/pesado.test.mjs` y `node --test --test-name-pattern='reutiliza un éxito|forzar ignora' herramientas/lib/verificar-producto.test.mjs`, rc 0/0, 12 y 2 pruebas. Repetidas con `GIT_DIR=/nonexistent`, rc 0/0. Salidas `lote-*.txt`.
- `node herramientas/saber.mjs lint`, rc 0, 18 páginas, avisos 40/40 en CLAUDE.md y 30/30 en DECISIONES. `git diff --check 6df996b..858b298`, rc 2, espacios de contexto de parches archivados y entradas de recibos. Salidas `lint-a05.txt` y `diff-check-a05.txt`. El conjunto de pruebas focales se limita a las rutas de auditoría. El Stryker global y las pruebas que crean commits o rebases quedan fuera de la ejecución.

Siguiente paso: Que el autor corrija la página de recuperación y el ciclo de integración, concrete el prerregistro y entregue los cambios para verificación D33.
