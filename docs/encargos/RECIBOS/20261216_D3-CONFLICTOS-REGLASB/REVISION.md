# D3-CONFLICTOS-REGLASB

integrar la rama: SÍ
verificado: SÍ (21 pruebas focales, 891 generales, tipos, lint y compilación. conflictos.ts con 65 eliminados de 76 que compilan, 85,53 % real)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. #0169 queda cubierto por inclusión de palabras completas. El aviso conserva la revisión humana, el aislamiento y la invalidación de revisiones previas.

P3. RESULTADO.md línea 49 dice undefined. La orden que consta en ordenes.txt y que repetí satisfactoriamente es `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`.

De 107 mutantes, excluí 31 que no compilan y mantuve en el denominador los 10 agotados. El superviviente de la línea 42 cambia <= por < al seleccionar el conjunto menor. Con igual cardinalidad la inclusión en cualquier sentido equivale a igualdad, por lo que es equivalente.

Aprendido: nada nuevo

## Commit

fix(clientes): D3-CONFLICTOS-REGLASB, avisar por nombres de una palabra

Por qué: un nombre de una palabra podía quedar fuera del aviso de conflicto.
Qué: comprobar inclusión de palabras completas también para ese caso.
Prueba: 21 focales y 891 generales en verde, tipos, lint, build y 85,53 % real.
