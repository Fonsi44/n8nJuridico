# D1-PLANTILLASB

integrar la rama: NO
verificado: SÍ (reproducidos los fallos focal, general y de inicio de Stryker. Tipos, lint y compilación en verde)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. P2. La nueva prueba no carga con Vitest versionado por los alias @/ de la ruta de borrador. Pasan 12 pruebas focales y 890 generales de las otras suites. Las fuentes carecen de acreditación de mutación reproducible, ya que el ensayo inicial de Stryker falla.

P3. La prueba siembra la consulta vigente por SQL además del borrador histórico. Debe registrar la consulta mediante las operaciones reales.
P3. Comprobar la excepción interna no garantiza la respuesta HTTP 409. Se necesita el POST real con la cuenta propietaria.

#0171 sigue pendiente en D1-PLANTILLASD.

Aprendido: nada nuevo

## Commit

fix(redaccion): D1-PLANTILLASB, recuperar borradores con citas ausentes

Propuesta devuelta por regresión no reproducible y cobertura incompleta.
