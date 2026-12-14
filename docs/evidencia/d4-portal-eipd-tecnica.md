# Preparaciones privadas del portal por asunto

**EIPD propia pendiente**. Evidencia técnica del 14 de diciembre de 2026 sobre expedientes
sintéticos de demostración. El único fin probado es guardar y consultar una solicitud o una
referencia a un documento del asunto, y poder cancelar esa preparación. La confirmación
se limita a la operación privada. Ningún estado habilita publicar, enviar o descargar.

## Flujo y personas con acceso

1. En `web/app/api/expedientes/[id]/portal/route.ts`, GET y POST obtienen la cuenta mediante
   `conCuenta`. POST comprueba el origen y valida el cuerpo con `accionPortal`. Se exige una
   confirmación por acción y un vencimiento UTC explícito por alta. El servidor genera el id.
2. En `web/lib/despacho/portal.ts`, `conExpediente` mantiene bloqueados la pertenencia al
   despacho y el expediente. Solo su creador con acceso vigente puede obtener el detalle.
   El despacho procede del expediente y el autor de la sesión. En la misma transacción,
   el servicio comprueba el alcance antes de reintentar o cancelar. Para entregar comprueba
   el documento del asunto con bloqueo de lectura. El fichero permanece en el almacén local.
3. Postgres aporta la hora después de los bloqueos. Una operación repetida con igual contenido,
   vencimiento y alcance devuelve la misma preparación. Si cambió el alcance, el creador puede
   cancelar la anterior con el alcance vigente mientras siga en plazo. La cancelación prevalece
   sobre la caducidad y esta sobre el desfase. Vencer o cancelar conserva la fila.
4. Cada transición escribe en `actividad` dentro de la transacción. Quienes pueden leer la ficha,
   incluidos miembros asignados, ven el autor, la fecha y «Guardó una preparación privada del
   portal.» o «Canceló una preparación privada del portal.». Pueden inferir que hubo una gestión.
   El texto omite el título, el documento y el identificador de la preparación. Véanse
   `web/lib/expedientes/permisos.ts` y `web/lib/expedientes/lectura.ts`.
5. La respuesta de éxito contiene id, detalle, creación, vencimiento y estado, individualmente
   o en una lista privada. El detalle existe en claro en la petición o respuesta autorizada
   y en la memoria del proceso. `private, no-store` limita la caché HTTP. No se ha evaluado
   la captura de pantallas, el dispositivo ni la configuración de trazas de un despliegue.

## Almacenamiento y límites de protección

En `web/migraciones/028_c_portal.sql` son visibles los UUID de preparación, despacho, expediente,
autor, operación, acceso y documento opcional, el indicador de compartición y los instantes
de creación, vencimiento y cancelación. La presencia del documento permite inferir la modalidad
y enlazar registros. El tamaño del sobre también es observable.

El sobre AES-256-GCM protege el tipo y el título de la solicitud o el tipo y la referencia
al documento. Se deriva la subclave con HMAC-SHA256 y `portal/v1`. Se autentica la lista JSON
ordenada de despacho, asunto, autor, preparación, operación, acceso, compartición, documento
o nulo y vencimiento UTC. Creación y cancelación quedan fuera del contexto autenticado.
Sus restricciones SQL no protegen contra toda manipulación por un administrador de la base.

La clave local del asunto reside en `claves_documentos`, en la misma base que los sobres.
El acceso conjunto a la clave y la tabla permite descifrar. Otras funciones comparten la
clave o sus derivadas. Su pérdida afecta a más datos del asunto. La comprobación de existencia
evita regenerarla desde el portal cuando hay datos protegidos. No comprueba la integridad de
los demás servicios ni aporta custodia independiente, recuperación o rotación. Véanse
`web/lib/documentos/registro.ts` y `web/lib/integraciones/cifrado.ts`.

## Pruebas y resultados observados

En `web/pruebas/despacho-portal.test.ts` se ejecutaron los manejadores y el servicio contra
Postgres en un esquema aleatorio desechable. Para HTTP se sustituyó únicamente la lectura
de sesión. No se probó el inicio de sesión en navegador.

| Riesgo | Prueba del archivo y resultado |
| --- | --- |
| Cruce entre asuntos | «028 repetible» rechazó claves cruzadas, duplicados e intervalos inválidos. «leer en vacío» comprobó la cascada aislada y conservó el otro asunto. |
| Acceso indebido | «sesión, origen» obtuvo 401, 403 y 400 sin altas. «404 antes de alcance» verificó la actividad completa del miembro, la denegación del detalle y la retirada del creador. |
| Escritura obsoleta o repetida | «cambio concurrente» obtuvo 409. «doble alta» observó una fila y una actividad por transición. «estado en el límite» y «reintento caducado» comprobaron igualdad, caducidad y ausencia de reactivación. |
| Exposición o alteración del contenido | «pedir y entregar por HTTP» verificó respuestas exactas, sobres y PDF intacto. «trasplante» obtuvo 503 sin lista parcial. «fallo de actividad» verificó la reversión de alta y cancelación. |
| Pérdida de clave | «sin clave» y «un parte manual» obtuvieron 503 sin regeneración ni actividad nueva. Se ensayaron preparaciones, PDF, horas, correos, clientes y sus orígenes, fichas y decisiones de conflicto. Las pruebas «solo cuenta» distinguieron DOCX y reunión cifrados de columnas nulas. |

## Decisiones y funciones pendientes

El propietario debe resolver identificación y verificación del destinatario, política de acceso,
duración y conservación, revisión legal y EIPD propia antes de abrir el portal o usar datos
reales. El instante propuesto no establece un plazo legal ni una política de retención.

Quedan fuera las interfaces interna y de cliente, el contrato de acceso por enlace caducable,
su emisión y canje, la entrega y recepción externas, la revocación del acceso externo, los
procedimientos de derechos, retención y borrado, incluidas las copias. La cascada ensayada
solo demuestra integridad referencial. Falta la aprobación vinculada al contenido final por
la puerta del motor. El contrato de `web/contratos/salidas.ts` cubre agenda y escrito y
`web/config/motor.ts` carece de adaptador de portal. Esta evidencia no dictamina licitud
ni acepta riesgo residual.
