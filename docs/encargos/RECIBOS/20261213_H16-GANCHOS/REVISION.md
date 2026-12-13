# H16-GANCHOS · Revisión del coordinador (D7)

integrar la rama: SÍ
visto bueno del propietario: 13/12/2026, «sí, intégrala y sigue con H13»
verificado: SÍ (worktree `n8nJuridico-wt-ganchos` sobre `main` en `138b71d`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs` en el worktree: 267 pasan y 2 archivos no cargan por falta de `fast-check`
  (sin `node_modules`); Codex pasó la suite completa en una copia con dependencias y la integración la repite.
- Sonda de D32 con `requiereAdvisor`: un texto que menciona `docs/DECISIONES.md` y escribe en otro archivo → no exige;
  `p=R+'docs/DECISIONES.md'; open(p,'w')` → exige; `open('docs/evidencia/a.md','w')` → exige.
- Cierre: `TECHO_PENDIENTES_D33 = 50` (`herramientas/lib/ganchos.mjs:37`) y bloqueo de integración en el directorio Git
  común (`herramientas/lib/auditoria.mjs:94`, `n8n-integrando`).

## Hallazgos

Ninguno. Endurece D32: un `ctx_execute` de shell con tests o eval caduca la consulta, como por Bash (dicho al
propietario).

Aprendido: [[ganchos]]

## Commit

H16-GANCHOS: cierre por tandas con techo de 50, D32 sin sobreconsulta ni hueco y lecciones tras compactar

Por qué: el propietario pidió que el gancho de las auditorías vaya con las tandas (techo de 50) y el advisor
optimizado; incidencias #0025, #0026 (A12-1) y #0034.
Qué: el cierre calla con la tanda abierta y bloquea con una tanda cerrada sin auditoría verificada o con más de 50
pendientes; integrar deja un bloqueo que respeta auditar; D32 mira el destino de la escritura y caduca la consulta tras
un resultado con datos por ctx_execute; las lecciones vuelven tras una compactación.
Prueba: suites de herramientas; sondas de D32 sobre los tres casos.
