---
titulo: Auditoría diaria D33 con Opus por la CLI (diaria y avanzar --dictamen)
fuentes: [herramientas/auditar-claude.mjs, herramientas/lib/auditar-claude.mjs, herramientas/lib/auditoria.mjs, herramientas/launchd/com.n8njuridico.auditoria-d33.plist.plantilla]
actualizado: 2026-12-18
---

## Por qué (propietario, 18/12/2026)

Sin cuota de Codex, el propietario eligió «Opus por la CLI»: una sesión independiente de Claude Opus audita una vez al
día lo que Claude decide e implementa, con la regla de D33 (la marca avanza si no hay ningún P1).

1. **`diaria [--max-commits <n>] [--max-bytes <n>] [--arreglos <sha,…>]`** audita un tramo, sin escribir en el
   repo versionado.
   - Toma los commits de Claude pendientes desde `AUDITADO_HASTA`, los mismos que cuenta el gancho de cierre
     (`commitsDelRango` y `pendientesDeAuditar`), con HEAD fijado al empezar.
   - El tramo tiene como mucho 15 commits y 600 KB de anexos (coordinadora, 18/12). Si un anexo pasa de 400 KB, el
     tramo acaba antes de él; si es el primero, falla cerrado para auditarlo a mano.
   - Los datos generados no se leen: de `eval/resultados/**`, de `codex.diff` y `codex_salida.log` de los recibos y
     de los `.json` bajo `docs/evidencia/**` (propietario, 18/12) va solo el numstat, y los metadatos los anotan en
     `noLeidos`. Los `.md`, `.py` y `.ts` de `docs/evidencia/` se siguen auditando enteros.
   - Con un P1 ya arreglado, `--arreglos` anexa aparte esos commits, posteriores al tramo, y Opus cuenta el P1 solo
     si sigue sin arreglar. La marca llega solo hasta el final del tramo; los arreglos se auditan después.
   - Opus corre aislado (`argumentosClaude`: solo Read, Grep y Glob, sin plugins, MCP ni sesión persistente) y sin
     leer RESULTADO.md, REVISION.md ni otros dictámenes: su lectura debe ser independiente del autor.
   - El dictamen queda en `tmp_codex/salidas/auditoria-d33/`: el texto en `.md` y, en `.json`, los metadatos que
     escribe la herramienta (rango, commits, `modelUsage` y huella del texto).
   - Sale con 1 si el dictamen no vale o tiene un P1, y con 2 si hay un `integrar` en curso.
2. **Formato del dictamen (coordinadora, 18/12).** Dos bloques. El analizado, primero, solo admite tres formas de
   línea: `COMMIT <sha7> revisado` por cada commit del tramo, `- P<n> | <sha7> | <archivo:línea> | <resumen>` por
   hallazgo y una sola `VEREDICTO: P1=… P2=… P3=…`, al final. Después, opcional, la línea `--- EXPLICACIÓN ---` y la
   explicación libre, que se guarda en el `.md` pero no se analiza ni decide nada.
   - Falla cerrado ante cualquier otra línea en el bloque analizado, dos separadores, un `VEREDICTO` que no sea el
     último, un commit sin su `COMMIT … revisado` o fuera del tramo, un recuento que no casa o una ubicación que no sea
     una ruta con línea (sin «-» delante ni «..»). No hay lista de formas prohibidas: la prosa no se analiza.
   - Bajo el separador, una línea con la forma exacta de hallazgo o de `VEREDICTO` que no esté también arriba falla
     cerrado («hallazgo fuera del bloque analizado»): es la forma canónica en el lugar equivocado.
   - **Riesgo que queda.** Un hallazgo descrito con otras palabras solo en la explicación no cuenta: la instrucción pide
     que todo hallazgo vaya arriba, en su línea. Por eso `avanzar` imprime la ruta del `.md` y, como aviso, las líneas
     de la explicación que nombran un nivel (plegadas, sin eximir rutas), y no escribe nada sin `--explicacion-leida`.
3. **`avanzar --dictamen <ruta.json> --explicacion-leida`** lo ejecuta el coordinador, tras leer la explicación.
   - Comprueba que el tramo empieza en la marca actual, que su final es antecesor de HEAD, que cubre todos los
     pendientes hasta él, que el texto casa con su huella, que Opus consta en `modelUsage` y que no hay ningún P1.
   - Registra cada P2 y P3 con `pjm log` («dueño: Claude» y «[d33 <clave>]» en el texto). Solo corre un `avanzar` a
     la vez (`tmp_codex/salidas/auditoria-d33/avanzar.lock`). La clave se anota en `enCurso` antes de llamar a pjm:
     si el proceso muere ahí, el reintento falla cerrado hasta que se compruebe en pjm y se pase a `registradas`.
   - Si la marca se mueve entre `diaria` y `avanzar`, el dictamen deja de valer (empieza en otra marca) y hay que
     repetir `diaria`: se pierde esa auditoría, pero nunca se acredita un rango distinto del auditado.
   - Escribe la marca con el mismo cerrojo que `codex.mjs auditado` (`escribirMarca`, en `lib/auditoria.mjs`).
     Nunca pasa del último commit auditado.
4. **Programación.** `herramientas/launchd/com.n8njuridico.auditoria-d33.plist.plantilla` lanza `diaria` a las 6:30.
   Es una plantilla sin rutas personales ni claves; el coordinador sustituye los marcadores, crea
   `~/.local/state/n8njuridico/` (launchd no crea el directorio de los registros) y la carga.

Ver [[auditorias-claude]] y [[auditoria-cruzada]].
- El dictamen se versiona literal en `docs/evidencia/auditorias-claude/`, que `saber lint` excluye de la regla de
  historial (D25), igual que los recibos (propietario, 18/12).
