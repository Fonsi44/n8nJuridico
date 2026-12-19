---
titulo: Auditoría D33 por tandas con nj-auditoria (tramo y avanzar --dictamen-md)
fuentes: [herramientas/auditar-claude.mjs, herramientas/lib/auditar-claude.mjs, herramientas/lib/auditoria.mjs]
actualizado: 2026-12-19
---

## Cómo se hace (propietario, 19/12/2026)

La D33 de los commits de Claude la hace el agente **nj-auditoria**, no la CLI de claude; nj-d33 se retiró. Con muchos
pendientes (67 al empezar) va por tandas. Ningún gancho la exige. La marca es `docs/encargos/AUDITADO_HASTA`.

1. **`tramo [--max-commits <n>] [--max-bytes <n>]`**, sin la CLI de claude.
   - Toma los pendientes desde la marca (`commitsDelRango` y `pendientesDeAuditar`, como el gancho de cierre) y los topes
     de `diaria`: 15 commits y 600 KB; un anexo de más de 400 KB acaba el tramo antes, y si es el primero, falla.
   - Deja en `tmp_codex/salidas/auditoria-d33/<fecha>-tramo-<marca7>-<final7>/` un `INDICE.md` (hashes en orden, formato
     del dictamen e instrucciones) y un `anexos/<sha7>.patch` por commit; imprime la ruta y los hashes.
   - D33-NOLEIDOS: de `eval/resultados/**`, de `codex.diff` y `codex_salida.log` de los recibos y de los `.json` bajo
     `docs/evidencia/**` va solo el numstat. Los `.md`, `.py` y `.ts` se leen enteros.
2. **Formato del dictamen.** El bloque analizado solo admite `COMMIT <sha7> revisado` por commit, hallazgos
   `- P<n> | <sha7> | <archivo:línea> | <resumen>` y una sola `VEREDICTO: P1=… P2=… P3=…` al final. Luego, opcional,
   `--- EXPLICACIÓN ---` y texto libre, que no se analiza. Falla cerrado ante otra línea, un recuento que no casa, una
   ubicación con «-» delante o «..», o un hallazgo con su forma exacta bajo el separador y no arriba.
3. **`avanzar --dictamen-md <ruta.md> --explicacion-leida`** lo ejecuta Dirección tras leer la explicación.
   - Los `COMMIT … revisado` deben ser **exactamente los primeros pendientes**, en orden, sin huecos, repetidos ni
     prefijos ambiguos. Así sale el tramo (lectura de nj-herramientas, no una orden): la marca nunca pasa de lo revisado.
   - Con un P1 no avanza. Sin P1, registra cada P2 y P3 en pjm («dueño: Claude», «[d33 <clave>]»), copia el dictamen y
     sus metadatos a `docs/evidencia/auditorias-claude/` (nombre con marca, final y huella corta; `saber lint` lo excluye
     del historial, D25) y avanza la marca hasta el último commit con `escribirMarca`.
   - Un reintento reutiliza los metadatos de `tmp_codex/salidas/auditoria-d33/` y no duplica incidencias; un `avanzar` a la
     vez (`avanzar.lock`); si la marca se mueve, el nombre cambia y hay que repetir.
   - No se combina con `--dictamen`. **Control que cambia:** esta ruta no exige Opus en `modelUsage` ni acredita quién
     escribió el texto; la ampara la decisión del propietario del 19/12. `--dictamen <json>` sigue exigiendo Opus.
   - **Riesgo que queda:** un hallazgo con otras palabras solo en la explicación no cuenta; `avanzar` muestra la ruta y
     las líneas de la explicación que nombran un nivel, y no escribe nada sin `--explicacion-leida`.

## Alternativa anterior: `diaria`, Opus por la CLI (18/12)

`diaria [--max-commits <n>] [--max-bytes <n>] [--arreglos <sha,…>]` audita un tramo con Opus aislado (solo Read, Grep y
Glob) y deja `.md` y `.json` en la misma carpeta; `avanzar --dictamen <ruta.json>` exige Opus en `modelUsage`. Sigue
disponible, pero ya no está programada: la plantilla de launchd de las 6:30 queda sin uso.

Ver [[auditorias-claude]] y [[auditoria-cruzada]].
