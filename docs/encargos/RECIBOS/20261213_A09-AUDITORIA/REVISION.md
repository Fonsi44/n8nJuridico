# Revisión de A09-AUDITORIA

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ

Auditado por Claude el 2026-12-13.

- Rango `cb034e5..46e4e20` (T44, T44B, juez v3, T58-T62, T64-T66, búsqueda local). Primera ronda NO CONFORME, sin P1 y
  sin ningún veredicto invertido: 8 P2 y 2 P3, todos de evidencia y redacción (429 recuperados, causalidad en N=25,
  denominadores sobre 105, reparto del embudo, juez y D3 por id en etapa, juez v3 «nunca más permisivo», «el primer
  puesto lo decide todo», comparación de T65, variante A de la sonda, umbral 20/75).
- Correcciones en su sitio diciendo que estaban mal (`101d387`, `5963b1e`, `fd17440`, `54a69dd`). Reapertura 1: 3
  corregidos, 4 declarados y 3 abiertos. Reapertura 2: los tres cerrados salvo una precisión del punto 3 (las tasas «de
  300» por brazo no las imprime `validez.py`: eran una suma con numerador mixto), corregida en el commit de esta revisión
  sin cuarta reapertura (regla de parada del advisor).
- La marca D33 **no avanza**: el dictamen final no es CONFORME. La siguiente auditoría cubre desde `cb034e5`, con estas
  correcciones y T67.
- Lo aprendido: las correcciones deben barrer todas las repeticiones de la frase, no solo la línea citada (dos rondas
  fallaron por eso); un reparto se publica con su programa.

Aprendido: [[metodo-evaluacion]]

## Commit

docs: A09 cerrada sin avanzar la marca D33 (residuo del punto 3 corregido)

Por qué: D33; la segunda reapertura dejó solo una precisión: las tasas «de 300» por brazo no las imprime validez.py.
Qué: brazos.md separa la tasa por réplica (impresa, de 100) del agregado por brazo (2/315 y 2/300, 2/315 y 2/300,
3/315 y 2/300, 2/315 y 1/300); REVISION y recibo de A09.
Prueba: tabla de la segunda reapertura (r2-comprobar.py) sobre los cuatro lotes.
