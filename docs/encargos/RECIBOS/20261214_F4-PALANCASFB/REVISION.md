# F4-PALANCASFB · Referencia por artículo

integrar la rama: NO
verificado: SÍ (58 focales, diff acumulado, tres informes de mutación sobre bytes finales y dos incumplimientos de procedencia reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- #0132 P1. eval/copia-oro.ts:72-75. El sello de una sección ajena se atribuye a v1.1 cuando el encabezado siguiente tiene un espacio de sangría o cambia a nivel uno. También se toma por firma una línea dentro de un bloque de código. Cada falso positivo invoca una vez el doble de consulta y produce valido true. El control con encabezado de nivel dos sin sangría falla con sello_invalido y cero consultas.
- #0133 P2. eval/oro-articulo.ts:264-267,316-320. Con marcaCorte igual a 9999-12-31T23:59:59.999999Z en ambas entradas, cotejarOroArticulo devuelve coincide true y motivos vacíos. La guarda SQL protege la lectura ordinaria. El cotejo admite la incoherencia interna contra el punto 11 de F.

Desde el principal repetí /bin/zsh -e con tmp_codex/salidas/fb-sello.sh, líneas 58-110 de la única revisión independiente palancasfb-independiente.md. En fb-sello-codigo.sh repetí con una firma entre dos líneas de tres virgulillas. Los dos guiones usan bytes, secciones y conexión simulados en memoria. Sin abrir baterías ni calcular oro real.

## Verificación

META con exit 0 y resultado_md true. Coinciden el diff acumulado de cuatro rutas y la entrega parcial, SHA-256 4127721607165c5295a3a2a13d5a9001fd479f514b1319e4463e6f830e0ef227. Repetí desde oro-articulo-fb la focal del encargo por verificar.mjs producto con PostgreSQL temporal, rc 0 y 58/58 en cinco archivos. El ejecutor informa general con 1966 aprobadas, cuatro omitidas y una base temporal de un intento caducado sin conexiones que queda para el barrido automático. Sin borrado forzado.

Comprobé los informes nuevos mutOA.json, mutOB.json y mutC.json contra los bytes finales. Oro obtuvo 608 claves distintas, 416 muertos, 169 errores de compilación, 22 supervivientes y uno sin cobertura, 416/439 = 94,76 %. Copia obtuvo 134 claves distintas, 88 muertos, 42 errores de compilación, tres supervivientes y uno sin cobertura, 88/92 = 95,65 %. Cero agotados en ambas fuentes. Excluidos los resultados antiguos.

Aprendido: nada nuevo

## Commit

fix(eval): F4-PALANCASFB, verificar la referencia de artículo contra la copia

Propuesta descartada hasta demostrar la pertenencia de la firma y la validez del corte.
