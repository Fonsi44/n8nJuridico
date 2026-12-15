# A19-AUDITORIA · Revisión de coordinación

integrar la rama: NO
verificado: SÍ
Rango 5c4b6f1..5797053; A19-05 y A19-06 reproducidos por Claude y corregidos en 37d9f1a.
Revisado por Claude coordinador (D33)

## Evidencia y límites

- Auditoría de solo lectura, sin cambios que integrar. Exit 0, 488 s, RESULTADO presente.
- A19-01 (P1, #0162): Claude lo confirmó con `sandbox-exec` (el perfil actual conecta al socket de Docker y al
  app-server de Codex). El propietario (14/12) trabaja con Codex por su propia CLI, sin el perfil; el perfil
  solo actúa en los encargos que Claude lanza con `codex.mjs lanzar` (corrección: aquí decía que no se usaba, y estaba
  mal: F4-NUMEROS, A19 y H16-GANCHOSB corrieron con él). Corrección del 15/12 (A22-02): aquí decía «Riesgo aceptado por el propietario en ese uso», y estaba mal:
  #0162 solo acepta el riesgo en el uso directo de la CLI de Codex, no en los encargos que Claude lanza con el
  perfil. Sigue abierto en #0162. Es la condición de la línea 3 de A19 para acreditar la tanda.
- A19-05 y A19-06 (código de Claude, `peticion`): confirmados con prueba en rojo y corregidos en 37d9f1a.
- El resto de P2 y P3 queda en projectmem con dueño, una sola vez: #0173 a #0181. Incluye los de A18 que A19 repitió
  (A18-1, 2, 8, 9, 10 y 12). A18-5 y A18-6 quedaron corregidos en b36f162. A19 cubre también el rango de A18.

Aprendido: [[criterio-auditor]]

## Commit

docs(encargos): A19-AUDITORIA, revisión de coordinación

Por qué: acreditar la auditoría cruzada D33 hasta 5797053.
Qué: revisión con los hallazgos confirmados, los corregidos y los registrados en projectmem.
Prueba: A19-05 y A19-06 reproducidos y corregidos (37d9f1a); #0162 confirmado con sandbox-exec.
