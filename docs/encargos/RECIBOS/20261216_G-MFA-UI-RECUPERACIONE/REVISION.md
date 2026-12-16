# G-MFA-UI-RECUPERACIONE

integrar la rama: SÍ
verificado: SÍ (extracción literal y ambos blobs cotejados con D. Coordinación repitió 72/72 focales, 984/984 generales, tipos, lint, build y mutación exclusiva de Equipo 183/200 eliminados, 16 supervivientes y 1 sin cobertura, cero agotados, fuente idéntica. Listas C y E de 159. Playwright en serie por carril 0 159/159)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2 funcionales. El ejecutor venció con 143. D32 devolvía por falta de medición completa. La repetición de coordinación acredita el 91,50 % en Equipo con concurrencia 6 y timeoutMS 20000. El primer intento propio carecía del entorno local. El recorrido en C dio 131/159 con respuestas 503 porque la ruta de chat de esta base solo admite 3199. El recorrido final por 0 pasó con trazas y capturas automáticas desactivadas.
P3 de cobertura en Equipo.tsx 235–241. La guarda ante el cierre nativo está presente. Faltaría aislar en una prueba la llegada de respuesta antes del evento close sin reapertura.
Esta entrega solo recupera Equipo. SegundoFactor, el recorrido de recuperación y la comprobación conjunta siguen pendientes. No cerrar todavía #0130 ni #0131.

Aprendido: nada nuevo

## Commit

fix(web): G-MFA-UI-RECUPERACIONE, restablecer el segundo factor desde Equipo

Por qué: el responsable necesita iniciar la recuperación del miembro elegido.
Qué: confirmar por miembro y descartar respuestas de aperturas anteriores.
Prueba: 72 focales, 984 generales, 159 recorridos y 183/200 mutantes eliminados en Equipo.
