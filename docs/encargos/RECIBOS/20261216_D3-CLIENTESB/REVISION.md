# D3-CLIENTESB

integrar la rama: SÍ
verificado: SÍ (24/24 en dos archivos con Postgres, 954/954 generales, tipos, lint, build y mutación, todo repetido sobre el árbol de entrega)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1, P2 ni P3. D32 favorable. La consulta conserva la validación estricta. El antecedente admite el nombre válido de la ficha y el conjunto vacío no coincide por nombre. El cambio de vigencia invalida la confirmación anterior con 409. Se conserva la decisión humana. Cubre #0198, queda abierta #0169.

La primera repetición eliminó 69/83 con 14 expiraciones. Repetí con --concurrency 2 --timeoutMS 20000 y cotejé source con conflictos.ts. Resultado 80/83 reales (96,39 %), tres supervivientes en 12, 17 y 45, cero expiraciones y 31 errores de compilación. Los tres afectan a separación de términos, normalización de documento y desempate de tamaños.

Aprendido: nada nuevo

## Commit

fix(clientes): D3-CLIENTESB, admitir fichas sin términos comparables en los antecedentes

Por qué: nombres válidos como «SA» impedían consultar y confirmar una revisión.
Qué: validar el nombre de la ficha y exigir términos para coincidir por nombre.
Prueba: 24 focales, 954 generales, tipos, lint, build y 80 de 83 mutantes eliminados.
