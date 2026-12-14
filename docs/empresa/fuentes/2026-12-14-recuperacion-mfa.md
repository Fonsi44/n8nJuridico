# Recuperación de cuenta sin TOTP ni códigos: marco legal y protocolo (14-12-2026)

Estado: investigación, no asesoramiento jurídico firmado. Lo marcado **[inferencia]** es mi interpretación, no texto oficial.
Leído en texto oficial: RGPD (copia BOE del DOUE), Ley 6/2020 art. 7, Orden ETD/465/2021, Reg. 2024/1183 (copia BOE), RD 311/2022, RD 135/2021, informe AEPD, FAQ AEPD, NIST 800-63B-4.
No comprobado: ver sección «Límites» al final.

## 1. Tabla norma -> artículo -> qué implica -> URL

| Norma | Artículo | Qué implica para nosotros | URL |
|---|---|---|---|
| RGPD | 5.1.c | Datos «adecuados, pertinentes y limitados a lo necesario»: no pedir más que lo necesario para verificar. | https://www.boe.es/doue/2016/119/L00001-00088.pdf |
| RGPD | 4.14 | «Datos biométricos»: datos de un «tratamiento técnico específico» que permiten identificar o confirmar la identidad unívoca. | idem |
| RGPD | 9.1 y 9.2.a | Biométricos para identificar unívocamente: prohibidos salvo excepción; aquí solo cabe consentimiento explícito. | idem |
| RGPD | Cons. 51 | Una fotografía no es dato biométrico por sí sola; lo es cuando un medio técnico específico permite identificar o autenticar unívocamente. Foto del DNI = foto; cotejo algorítmico = biométrico. | idem |
| RGPD | 12.6 | Con dudas razonables se puede pedir «información adicional necesaria». **Solo para solicitudes de los arts. 15-21** (derechos), no para recuperar acceso: aplicable por analogía, no como base directa. | idem |
| RGPD | Cons. 64 | Medidas razonables para verificar identidad en servicios en línea; no conservar datos solo para poder responder a futuras solicitudes. | idem |
| RGPD | 25.1-2 | Protección desde el diseño y por defecto: por defecto solo los datos necesarios para cada fin. | idem |
| RGPD | 32.1 | Seguridad apropiada al riesgo: la recuperación es el eslabón más débil del MFA; su diseño es una obligación, no un adorno. | idem |
| AEPD | FAQ «¿Es necesario facilitar la copia del DNI?» | Regla general: no; solo información adicional si hay dudas razonables. | https://www.aepd.es/preguntas-frecuentes/1-tus-derechos/3-identificacion-con-dni/FAQ-0108-para-el-ejercicio-de-estos-derechos-es-necesario-facilitar-la-copia-del-dni |
| AEPD | PS/00443/2024 | Sitio web que exigía copia del DNI para ejercer derechos; infracción única del art. 5.1.c (5.000 EUR, 3.000 con pronto pago). Contexto: ejercicio de derechos, no MFA. | https://www.aepd.es/documento/ps-00443-2024.pdf |
| AEPD | PS/00535/2024 | App que pedía copia del DNI para «usuario verificado» y la guardaba: infracción del 5.1.c (propuesta inicial 1.000 EUR, 40 % menos por pronto pago). Caso lejano; solo ilustra el criterio. | https://www.aepd.es/documento/ps-00535-2024.pdf |
| AEPD | Informe Subdir. Promoción y Autorizaciones sobre verificación facial 1:1 en alta remota (documento «canal-dpd-biometria-alta-clientes») | (1) Generar y comparar plantillas faciales, aunque sea 1:1, cae en el art. 9. (2) Consentimiento libre exige alternativa real, cierta y accesible, sin retrasos desproporcionados. (3) Alternativa remota recomendada: firma electrónica cualificada o DNIe. (4) «La simple aportación de la imagen de un documento no permite por sí sola comprobar que quien la presenta sea su titular»; esto no se traslada sin más a medios de identificación electrónica con régimen de garantías (eIDAS). (5) Que con firma cualificada no haga falta copia del documento lo dice la AEPD citando la Ley 10/2010 (blanqueo) art. 12.1.a): es un criterio de ese sector, extrapolable solo por analogía. No es autorización ni resolución; es criterio de un caso de alta de clientes, no de recuperación. | https://www.aepd.es/documento/canal-dpd-biometria-alta-clientes.pdf |
| AEPD | Criterio «Necesidad de EIPD en sistemas biométricos de autenticación» | La autenticación biométrica requiere EIPD. | https://www.aepd.es/informes-y-resoluciones/criterios-juridicos-aepd/eipd-biometria-autenticacion |
| Reg. UE 910/2014 mod. 2024/1183 | art. 24.1 y 24.1 bis | Para expedir certificados cualificados, el prestador verifica identidad por: (a) EUDI Wallet o eID de nivel alto; (b) **certificado de firma/sello cualificado**; (c) otros métodos de confianza alta con evaluación de conformidad; (d) presencia física. Regula a prestadores cualificados, no a un SaaS. | https://www.boe.es/doue/2024/1183/L00001-00056.pdf |
| Ley 6/2020 | art. 7.1-2 | Identificación para certificado cualificado: personación (DNI/pasaporte) o, por Orden, vídeo-identificación con seguridad equivalente. | https://www.boe.es/buscar/act.php?id=BOE-A-2020-14046 |
| Orden ETD/465/2021 | arts. 1, 4, 6, 10 | Solo para expedir certificados cualificados, y solo prestadores cualificados con informe de conformidad (CCN-STIC-140 F.11). Art. 10.2: consentimiento expreso a grabar el vídeo y a tratar datos biométricos, informando de alternativas sin biometría. Art. 11.4: código único, aleatorio y de un solo uso y prueba de vida. Art. 12: grabación y conservación de pruebas (su plazo no lo leí). **No es reutilizable legalmente por un SaaS**; solo como referencia de diseño. | https://www.boe.es/buscar/act.php?id=BOE-A-2021-7966 |
| RD 311/2022 (ENS) | Anexo II, op.acc.5.1, 5.3, 5.5, 5.8 (usuarios externos) | Credenciales entregadas tras identificación fidedigna o ante prestador cualificado; bajo control exclusivo del usuario; se inhabilitan ante pérdida y «pueden ser regeneradas»; intentos limitados con intervención específica para reactivar. Un grep de «recuper/restablec/regenera» solo halla 5.5 y 6.5: no hay procedimiento de recuperación descrito. Solo referencia (no nos obliga). | https://www.boe.es/buscar/act.php?id=BOE-A-2022-7191 |
| NIST SP 800-63B-4 | Cap. 4 «Events», «Account Recovery» (nº exacto de subsección no confirmado) y 4.6 notificaciones | Cuatro clases: códigos guardados, códigos emitidos a una dirección registrada, contactos de recuperación, repetir la prueba de identidad (solo si la cuenta se probó antes). En AAL2 hace falta (a) dos códigos de métodos distintos (p. ej. guardado + emitido a otra dirección), (b) un código + un autenticador de factor único vinculado, o (c) re-prueba de identidad. Sin prueba inicial, solo valen los códigos/contactos. «Account recovery SHALL cause a notification». Mínimo 2 direcciones de notificación. Puede implicar esperas largas. Un método propio (p. ej. agente del proveedor) exige análisis de riesgo documentado. | https://pages.nist.gov/800-63-4/sp800-63b.html |
| RGPD | 28.3.a y 29 | El encargado solo trata datos siguiendo instrucciones documentadas del responsable. Si el despacho es responsable de los datos de sus clientes y nosotros encargados, el restablecimiento por el despacho encaja; las cuentas de usuario (login) pueden ser responsabilidad nuestra (**aclarar reparto en el contrato**). | https://www.boe.es/doue/2016/119/L00001-00088.pdf |
| Ley 6/2020 | Disp. adic. 3.ª | El DNIe permite acreditar electrónicamente la identidad personal de su titular (remite al art. 8 LO 4/2015). | https://www.boe.es/buscar/act.php?id=BOE-A-2020-14046 |
| FNMT | Certificado de ciudadano (sede) | «Te permitirá identificarse en Internet»; gratuito con DNI/NIE. La palabra «cualificado» no figura en la página leída; sí en un resumen de búsqueda (no verificado). | https://www.sede.fnmt.gob.es/certificados/persona-fisica |
| ACA (abogacia.es) | Políticas de certificación de colegiado | Certificado cualificado de colegiado, en tarjeta o nube. **No pude leerlo (bloqueo anti-bot)**; solo resumen de búsqueda. | https://www.abogacia.es/servicios/colegio/aca/ |
| RD 135/2021 (EGAE) | arts. 21.1, 22.1, 22.4, 22.5 | Secreto sobre todos los hechos, datos y documentos; el abogado debe hacerlo respetar a colaboradores y personal; sin límite temporal. | https://www.boe.es/buscar/act.php?id=BOE-A-2021-4568 |

## 2. Qué dice la ley sobre la sugerencia del propietario

- No hay norma que ordene ni autorice específicamente «DNI o foto con DNI para recuperar un MFA». Es una decisión de seguridad del responsable (arts. 5.1.c, 25, 32 RGPD). La base de licitud sería interés legítimo o ejecución del contrato (art. 6.1.b/f) **[inferencia]**.
- Lo que sí está documentado: la AEPD desaconseja la copia del DNI como práctica general, y dice que una imagen de documento no prueba por sí sola la titularidad.
- Riesgo propio: un cache de DNIs de abogados es un objetivo de alto valor (art. 32) y el DNI, además, no da prueba de posesión del titular.

## 3. Valoración de las opciones

| Opción | Veredicto | Motivos |
|---|---|---|
| (a) Foto del DNI | **Rechazar** | Mínimo valor probatorio (cualquiera que tenga una foto del DNI la puede enviar; AEPD: no prueba titularidad). Datos excesivos (foto, caducidad, CAN, nombres de los padres según la AEPD en su nota de hospedajes; solo vista en resumen de búsqueda). Crea almacén de documentos sensible. Contradice 5.1.c y 25.2. |
| (b) Selfie con DNI y cotejo facial | **No como vía por defecto; solo opcional y con garantías** | El cotejo algorítmico es dato biométrico (art. 4.14, 9; cons. 51; informe AEPD): consentimiento explícito libre, alternativa real sin retrasos desproporcionados, EIPD, proveedor certificado contra ataques de presentación. Si lo ve solo una persona sin algoritmo, el art. 4.14 («tratamiento técnico específico») probablemente no se activa, pero queda como foto del DNI con foto de la cara: mismos problemas que (a) **[inferencia]**. Ataques con deepfake/IA lo debilitan. |
| (c) Certificado cualificado (ACA, DNIe, FNMT) | **Vía principal autónoma recomendada** | La AEPD cita firma cualificada y DNIe como alternativa remota jurídicamente reconocida y sin copia del documento. El Reg. 910/2014 art. 24.1 bis b) usa el certificado cualificado como medio de verificación de identidad. Es un secreto que no está en el teléfono perdido. Requisitos: al alta guardar el NIF y el nº de colegiado; en la recuperación, autenticar con el certificado (desafío firmado), validar vigencia/revocación (OCSP/CRL) y emisor en la Lista de Confianza; comparar NIF con el guardado. FNMT: certificado de persona física gratuito, para «identificarse en Internet»; DNIe: certificado de autenticación. ACA: certificado de colegiado cualificado, hoy con tarjeta o en la nube (según búsqueda en abogacia.es, **no verificado**: la web bloquea clientes automáticos). Limitación: algunos usuarios (personal administrativo) no tienen ACA; muchos abogados tienen la tarjeta o el certificado en el mismo equipo/móvil que perdieron. |
| (d) Restablecimiento por el administrador del despacho tras verificar por canal conocido | **Vía principal para lo cotidiano; con salvaguardas** | El despacho conoce a su gente y es el responsable del secreto (EGAE 22.4). Cumple minimización: no se recoge ningún documento. NIST permite métodos propios con análisis de riesgo documentado. Riesgos: ingeniería social contra el administrador, administrador comprometido, despacho unipersonal (el administrador es el propio usuario perdido). Salvaguardas en el protocolo. |
| (e) Videollamada | **Opcional, como refuerzo humano, sin grabación ni plantilla facial** | Un operador humano comparando documento y rostro en directo, con código aleatorio de un solo uso, replica el patrón de la Orden ETD/465 (art. 11.4) sin cumplir su certificación. No guardar imagen ni vídeo (cons. 64, 5.1.c). Si se grabara, habría que informar y limitar su conservación (cons. 64); y un cotejo automático entraría en el art. 9. Débil frente a deepfakes. |

## 4. Protocolo recomendado (proposición; los plazos son decisiones nuestras, no ley)

**Principio**: restablecer solo el segundo factor, nunca dar acceso al contenido ni saltarse la contraseña. Quien restablece no ve ni elige el nuevo secreto.

0. **Prevención (reduce el caso)**: exigir en el alta 2 métodos (TOTP en dos dispositivos o TOTP + llave/passkey) y registrar 2 direcciones de notificación (NIST 4.6). Alertar anualmente de revisar códigos. **Vínculo de identidad previo**: pedir en el alta o a posteriori (con sesión ya autenticada) el NIF y, opcional, el certificado cualificado con el que se vinculará la recuperación; solo se guarda el NIF/nº de serie, no el documento. Tensión con el cons. 64 (no guardar datos solo para responder a futuras solicitudes): se resuelve haciendo el vínculo voluntario, informado y limitado a ese identificador; sin vínculo solo quedan las vías B/C. Cuentas existentes sin NIF: ofrecer el vínculo en el próximo login.
1. **Solicitud**: el usuario pulsa «he perdido todo» en el login con contraseña ya válida (o proveedor Google/Microsoft ya válido). Respuesta neutra, sin revelar si la cuenta existe (ENS op.acc.5.7). Límite de intentos.
2. **Aviso inmediato** a todas las direcciones registradas, al administrador del despacho y a los demás administradores: «solicitud de recuperación iniciada; si no eres tú, pulsa cancelar».
3. **Vía A (preferente si tiene certificado)**: ocupa el lugar de las 'dos direcciones' de NIST AAL2 porque el certificado es un factor posesión+PIN independiente del teléfono. Un código enviado a una segunda dirección pre-registrada (NIST 'issued recovery code') sería otra vía válida; la dejo solo como complemento (el correo suele estar en el mismo teléfono): autenticación con certificado cualificado (ACA/DNIe/FNMT) cuyo NIF coincida con el guardado. Espera reducida: 1 h.
4. **Vía B (despacho con administrador distinto)**: el administrador verifica a la persona por un canal que ya conocía antes (teléfono o presencia, no el que da el solicitante en la petición), la aprueba con su propio MFA. El sistema aplica espera de 24 h antes de activar y avisos a la persona.
5. **Vía C (despacho unipersonal o sin A/B)**: contra qué se compara: lo registrado en el alta (nombre, NIF, colegiado, correo). Sin ningún dato previo, la vía C solo da una confianza débil: se mantiene la espera y la cuenta queda en modo restringido. Espera de 72 h con avisos repetidos a todos los canales y a la dirección antigua, más videollamada con un operador del proveedor **sin grabación ni cotejo automático**, con código aleatorio de un solo uso y documento mostrado en directo. Sin imagen conservada. El operador del proveedor no puede ver contenido de expedientes. No se acepta foto/selfie con DNI.
6. **Cancelación**: cualquier aviso permite al titular real cancelar durante la espera; la cancelación bloquea la cuenta para revisión.
7. **Ejecución**: el sistema desactiva el TOTP y los códigos anteriores, revoca sesiones y tokens, obliga a cambiar contraseña y a registrar un nuevo TOTP con códigos nuevos (NIST: se invalidan al usarse). Se notifica de nuevo a todos los canales.
8. **Tras recuperar**: 7 días de modo vigilado (alerta de IP/dispositivo nuevo, exportaciones limitadas) **[propuesta]**.
9. **Prohibido**: recuperar por correo o soporte sin espera, guardar copias de DNI, y que personal del proveedor decida solo (un único punto de fallo con acceso potencial a secretos profesionales, EGAE 22.4).

**Datos tratados y conservación (propuesta, a validar con el DPD)**

| Dato | Se trata | Conservación |
|---|---|---|
| Imagen o vídeo del documento o del rostro | No se guarda | 0 (ni transitoria en servidor; en videollamada solo visión humana) |
| Resultado de verificación con certificado | NIF coincidente, nº de serie del certificado, emisor, fecha y resultado | Con el registro del evento |
| Registro del evento (quién solicita, vía, quién aprueba, IP, fechas, avisos, resultado) | Sí, mínimo | 12 meses como registro de seguridad; después, borrado o agregado **[propuesta]**. Base: art. 32 y 5.2 RGPD |
| Datos biométricos | Ninguno | N/A |

Informar en la política de privacidad (art. 13 RGPD) de la vía de recuperación y su base. Incluir el procedimiento en el análisis de riesgos y en las condiciones del contrato con el despacho (el despacho designa administradores; el administrador no puede ser quien opera el proveedor).

## 5. Secreto profesional (RD 135/2021)

- Arts. 21.1 y 22.1: el secreto abarca todos los hechos, comunicaciones, datos y documentos. Art. 22.4: el abogado debe hacer respetar el secreto al personal y colaboradores; art. 22.5: sin límite temporal.
- Implicación **[inferencia]**: el restablecimiento corresponde en primera instancia al despacho (su administrador), porque es él quien responde del acceso de su personal; el proveedor debe estar en la cadena como último recurso, sin acceso al contenido, y sin poder aprobar a solas. El administrador solo restablece el factor; no cambia contraseñas ni ve el contenido que su rol no vea. Si el administrador no es abogado, queda sujeto al deber del art. 22.4 como personal del despacho.

## 6. Límites de esta investigación

- Herramientas: WebSearch y curl, porque el gancho bloqueó WebFetch; no se usó Firecrawl por indicación del briefing. robots.txt consultado en boe.es, aepd.es, sede.fnmt.gob.es (rutas usadas permitidas) y pages.nist.gov (sin reglas). No consultado en abogacia.es ni eur-lex (bloqueados).
- Código existente del repo: hay encargos G-MFA-RECUPERACIONB y G-MFA-REINSCRIPCION (reto autorizado, espera, cancelación); no comparé este informe con su implementación.

- **eur-lex.europa.eu** devolvió HTTP 202 con cuerpo vacío (reto anti-bot); no lo sorteé. Usé copias oficiales del DOUE en boe.es (RGPD y Reg. 2024/1183). El texto consolidado de 910/2014 no se leyó.
- **abogacia.es** bloquea clientes automáticos (Incapsula); no lo sorteé. Lo dicho de ACA sale solo de resúmenes de búsqueda: falta comprobar si el certificado de colegiado incluye uso de autenticación (no solo firma), el nº de colegiado como atributo, y el estado del servicio en la nube. https://www.abogacia.es/servicios/colegio/aca/
- No encontré guía de la AEPD específica sobre recuperación de cuentas ni sobre MFA. El informe de verificación facial es sobre alta de clientes (no binding, sin fecha visible en el texto; cita el Dictamen conjunto CEPD-SEPD 2/2026 y la propuesta «Ómnibus» COM(2025) 837, que no es Derecho vigente).
- No leí directrices CEPD 05/2022 (reconocimiento facial) ni 01/2022 (derecho de acceso), ni la nota AEPD de hospedajes (solo su resumen en búsqueda).
- ENS: no hay un control de recuperación; solo op.acc.5.1/5.3/5.5.
- Los plazos (1 h, 24 h, 72 h, 7 días, 12 meses) son propuestas de ingeniería sin respaldo normativo; la cifra de NIST es solo que puede haber esperas largas.
