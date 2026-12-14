# Recuperar el segundo factor de una cuenta con varios despachos

**Si has perdido el autenticador y te queda un solo código, úsalo directamente en «reinscribir» para cambiar de factor.** «Recuperar» gasta el código para entrar una vez. Esa sesión no te da otra prueba para cambiar el factor.

Comprobación local del 14 de diciembre de 2026 con cuentas sintéticas y PostgreSQL. Los nombres entre comillas son acciones del servidor. La prueba cubre los [POST de MFA](../../web/app/api/cuenta/mfa/route.ts) y de [restablecimiento](../../web/app/api/cuenta/mfa/restablecer/route.ts). La pantalla y su despliegue quedan fuera de esta comprobación.

## Para la persona afectada

El autenticador y los códigos pertenecen a la cuenta. El procedimiento es el mismo si eres miembro en los dos despachos o si eres miembro en A y titular en B. No elijas un despacho en la petición. Para entrar, renovar códigos o iniciar un cambio, supera el primer factor y utiliza el [reto vigente de ese navegador](../../web/pruebas/cuenta-recuperacion.test.ts#L1186).

1. **Si conservas el autenticador**, puedes entrar con su código temporal (TOTP). Para renovar los códigos de recuperación, usa «regenerar» con un TOTP válido. Obtendrás diez códigos nuevos. Todo el lote anterior deja de servir. Se conservan el autenticador y las sesiones de los demás navegadores. Véanse [verificación](../../web/pruebas/cuenta-mfa.test.ts#L259) y [renovación](../../web/pruebas/cuenta-recuperacion.test.ts#L1208).
2. **Si solo conservas códigos de recuperación**, decide antes de usar uno. Para entrar, «recuperar» abre una sesión, consume solo ese código y conserva el factor. Para sustituir un autenticador perdido, sigue el cambio descrito abajo. Si gastaste el último para entrar, ni la sesión ni un nuevo reto permiten reutilizarlo. Véanse [entrada](../../web/pruebas/cuenta-recuperacion.test.ts#L1208) y [último código gastado](../../web/pruebas/cuenta-recuperacion.test.ts#L1242).
3. **Si perdiste el autenticador y todos los códigos**, detente. No hay un procedimiento asistido aprobado para este supuesto. Una sesión que siga abierta tampoco basta para cambiar el factor. Véase [sesión sin reto](../../web/pruebas/cuenta-recuperacion.test.ts#L1186).

### Cómo cambiar el autenticador

1. Inicia un acceso nuevo con el primer factor y sigue en ese navegador. El reto dura cinco minutos. Al comenzar, se cierra la sesión anterior de ese navegador si la había. Las demás siguen abiertas. Véanse [inicio del reto](../../web/lib/cuenta/mfa.ts#L76) y [sesiones de dos navegadores](../../web/pruebas/cuenta-mfa.test.ts#L681).
2. Durante el reto, usa «reinscribir» con un TOTP válido del autenticador actual o con un código de recuperación disponible, incluso el último. La prueba se consume en ese momento. Se cancelan los demás retos de la cuenta. Recibes la nueva semilla para configurar el autenticador y todavía no se abre sesión. Si abandonas, el factor anterior sigue vigente y las otras sesiones permanecen abiertas. La prueba gastada no se recupera. Véanse [inicio](../../web/pruebas/cuenta-recuperacion.test.ts#L1277) y [abandono](../../web/pruebas/cuenta-recuperacion.test.ts#L1350).
3. En el mismo reto, usa «confirmar» con el TOTP del **nuevo** autenticador. Al confirmar, cambia el factor para toda la cuenta. Se cierran todas las sesiones anteriores, se invalidan los retos restantes y deja de servir el lote antiguo. Se abre una sesión nueva y se devuelve la identidad de la cuenta junto con diez códigos nuevos. Guárdalos de forma segura. Véase [confirmación con la nueva semilla](../../web/pruebas/cuenta-recuperacion.test.ts#L1319).

## Para el titular del despacho

La petición de restablecimiento lleva solo `miembroId`. Si la cuenta pertenece a varios despachos, el servidor devuelve 403 y únicamente el mensaje «No se puede restablecer desde aquí. Contacte con soporte.». Se comprobó desde A y, cuando la persona era miembro de ambos, también desde B con la sesión de su propio titular. El rechazo conserva el reto de cambio, el factor, los códigos y las sesiones. Las pertenencias y la actividad de ambos despachos quedan intactas. Véanse [comprobación por titular](../../web/pruebas/cuenta-recuperacion.test.ts#L1110) y [confirmación tras el rechazo](../../web/pruebas/cuenta-recuperacion.test.ts#L1319).

El estado 403 por sí solo no acredita otra pertenencia. También se deniega actuar sobre uno mismo o sin titularidad única. El mensaje de varias pertenencias no identifica el otro despacho, el rol allí ni los medios de acceso que conserva la persona. Un destino ajeno y uno inexistente reciben el mismo 404. Como control, el titular autorizado sí pudo restablecer el factor de un miembro de un único despacho y quedó una sola anotación de actividad. Véanse [permisos](../../web/pruebas/cuenta-recuperacion.test.ts#L449) y [control positivo](../../web/pruebas/cuenta-recuperacion.test.ts#L410).

## Para soporte

Explica las opciones anteriores sin pedir códigos, semillas, documentos ni datos de otros despachos. Si la persona carece de ambos medios, detén el procedimiento. La mención de soporte en el mensaje no autoriza a restablecer el factor ni garantiza que se recupere el acceso.

El propietario tiene pendiente decidir si admite recuperación asistida y, en su caso, qué prueba de identidad, autorización y registro exige. Cualquier acceso de soporte debe ser excepcional, autorizado, temporal, justificado y registrado según el [plan de empresa](../empresa/plan-de-empresa.md#L396) y sus [reglas de trazabilidad](../empresa/plan-de-empresa.md#L491).

## Evidencia del servidor

- En `POST /api/cuenta/mfa`, las acciones con código usan solo `accion` y `codigo`. Se comprobó 400 con campos adicionales, 401 sin reto y `Cache-Control: private, no-store`. Véanse [contrato](../../web/pruebas/cuenta-mfa.test.ts#L197) y [recuperación](../../web/pruebas/cuenta-recuperacion.test.ts#L160).
- [Dos regeneraciones simultáneas](../../web/pruebas/cuenta-recuperacion.test.ts#L1374) esperaron por la misma cuenta. Una devolvió 200 y diez códigos distintos, la otra 401. Las diez huellas nuevas coincidieron con el lote entregado, sin usos. El intervalo avanzó una vez y las sesiones vigentes pasaron de una a dos. [Preparar](../../web/pruebas/cuenta-mfa.test.ts#L618) esperó por la fila del factor confirmado y devolvió 200 en modo de verificación.
- En `POST /api/cuenta/mfa/restablecer`, [un destino ya ajeno](../../web/pruebas/cuenta-recuperacion.test.ts#L1427) dio 404 sin consultar el conjunto de pertenencias. Si [perdió A durante la espera](../../web/pruebas/cuenta-recuperacion.test.ts#L1466), la relectura encontró solo B y dio el mismo 404. Si [se incorporó a B](../../web/pruebas/cuenta-recuperacion.test.ts#L507), dio 403. Son intercalaciones controladas en PostgreSQL. El [PATCH de producción](../../web/lib/cuenta/despacho.ts#L116) también bloquea el despacho.

### Resultado del 14 de diciembre de 2026

Sobre la base `584f682` con estas pruebas, pasaron **95 de 95** casos de recuperación, MFA e invitaciones (3 archivos) y **619 de 619** en la suite web (54 archivos). Ambas ejecuciones usaron `GIT_DIR=/nonexistent`. También pasaron la comprobación de tipos, el lint y la compilación.

Cada uno de los tres archivos focales usó su [esquema aleatorio y su limpieza](../../web/pruebas/aislamiento.ts#L7). En las ejecuciones del autor, el listado ordenado de esquemas de prueba fue idéntico antes y después, con los mismos 52 nombres. No se eliminó ningún esquema ajeno.
