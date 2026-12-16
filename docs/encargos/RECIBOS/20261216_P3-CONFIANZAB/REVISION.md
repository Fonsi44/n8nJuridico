# P3-CONFIANZAB

integrar la rama: SÍ
verificado: SÍ (parche exacto con --abbrev=7, 16/16 focales, lint, build, 20/21 mutantes reales sin agotados y 161/161 en Chromium por el puerto original)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. El recorrido completo cubre los doce casos de confianza pendientes en D32. El fallo previo del segundo factor se reprodujo también en la base. La repetición de mutación con dos procesos y timeoutMS 20000 reemplaza la primera medición de 14/21.

P3. El mutante que vacía el texto de Precios sobrevive. Falta exigir el nombre accesible de ese enlace además de su destino y atributos.

Aprendido: nada nuevo

## Commit

fix(web): P3-CONFIANZAB, distinguir la página actual de su sección

Por qué: evitar que la navegación anuncie una sección como página actual.
Qué: ajustar aria-current al destino exacto y verificar rutas anidadas.
Prueba: 16 focales, 161 recorridos y 20 de 21 mutantes.
