# G-PROXY · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-proxy`; el orden de `proxy.ts` leído por el coordinador)

## Criterios fijados antes del resultado y comprobación

- Orden leído en `src/salida/proxy.ts:63-88`: `consumir`, `cotejar` (id, destino, tamaño y huella sobre una copia
  privada de los bytes), `observar` y, en `intentar`, la comprobación síncrona `vigentePorId(id) !== true` justo antes
  de `await transportar(...)`, sin `await` entre ambas. Cualquier fallo antes del transporte impide el envío.
- Estado válido solo si `Number.isInteger(estado) && 200 <= estado && estado <= 299`; si no, el resultado se anota como
  `incierto`.
- Destinos: exactamente dos claves propias, congelados; un destino que no sea `anthropic` ni `openai` se rechaza
  (`Object.hasOwn`).
- Mutación del RESULTADO: 95,45 % (84 eliminados, 4 supervivientes, 0 por tiempo). Cobertura de `proxy.ts` 44/44
  sentencias y 38/38 ramas.

## Hallazgos

- P3: los destinos reales siguen vacíos; el adaptador POST sin redirecciones es de G-SALIDA-RED. Independencia del
  registro de observación, solo tras el despliegue (#0058).
- P3, #0050: pnpm volvió a instalar desde la red en el worktree.

Aprendido: nada nuevo

## Commit

feat(salida): G-PROXY, proxy que coteja la huella de cada petición y la observa antes de transportarla

Por qué: spec §13 (línea 298); ninguna petición sale sin una autorización consumida cuya huella coincida con los bytes.
Qué: crearProxy con dos destinos HTTPS congelados; consumo, cotejo de id, destino, tamaño y huella, observación,
vigencia comprobada justo antes del transporte y solo 2xx como confirmado; resultado incierto anotado.
Prueba: mutación 95,45 % sin tiempos agotados; cobertura total de proxy.ts.
