# I2-CORREOB · #0199

integrar la rama: SÍ
verificado: SÍ (19 pruebas de conexiones con entorno de prueba, git diff --cached --check, búsqueda de permisos e identificadores y cotejo de 17 destinos internos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. Las dos guías coinciden con la retirada de la lectura delegada de Gmail, el uso de .eml y la opción de Outlook con Message-ID. Cambio exclusivamente documental. La primera ejecución carecía del entorno local y la repetición pasó íntegra.

P3. Conviene reiterar que la entrada de Outlook requiere también el almacén, pues con límite cero se oculta el botón de importación.

Aprendido: nada nuevo

## Commit

docs(web): I2-CORREOB, aclarar la importación de correo y los permisos vigentes

Por qué: las guías aún daban a entender que se podía leer Gmail con autorización delegada.
Qué: documentar el archivo .eml y distinguir el acceso opcional a Outlook.
Prueba: 19 casos de conexiones y 17 destinos internos cotejados.
