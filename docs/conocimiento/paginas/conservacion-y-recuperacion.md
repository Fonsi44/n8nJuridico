---
titulo: Conservación de antecedentes de clientes y pérdida total del segundo factor
fuentes: [docs/empresa/fuentes/2026-12-14-conservacion-antecedentes.md, docs/empresa/fuentes/2026-12-14-recuperacion-mfa.md, https://www.boe.es/buscar/act.php?id=BOE-A-2021-4568, https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673, https://www.aepd.es/documento/canal-dpd-biometria-alta-clientes.pdf]
actualizado: 2026-12-14
---

Decisión de Claude por delegación del propietario (14/12: «según lo que marque la ley»; «las que faltan por
responder decide tú»). **Provisional:** basta para construir en local; se valida en la puerta legal antes de la fase G
(revisión propia, D35, no dictamen). Investigación de dos subagentes en `docs/empresa/fuentes/2026-12-14-*.md`; los
artículos en los que se apoya se cotejaron con la copia local del BOE (EGAE 22.5, 51.4 y 136; LOPDGDD 8.1 y 32;
Ley 10/2010 art. 25; CCom 30; CC 1964.2).

## Lo que dice la ley (y lo que no)

- **Ninguna norma fija plazo para un registro de conflictos.** EGAE 51.4 obliga a abstenerse ante un antiguo cliente
  y 22.5 mantiene el secreto «sin que se encuentre limitado en el tiempo»: es un deber de abstención, no de guardar.
- **Ninguna norma regula cómo recuperar una cuenta sin segundo factor.** Es una decisión de seguridad (RGPD 5.1.c,
  25 y 32). La idea del propietario de pedir el DNI o una foto con él **se descarta**: la AEPD desaconseja la copia del
  DNI como regla (FAQ y PS/00443/2024), una imagen del documento no prueba que quien la envía sea su titular (informe
  sobre biometría en altas remotas) y el cotejo facial es dato biométrico (RGPD 4.14 y 9; considerando 51).

## D3-ANTECEDENTES: índice mínimo de conflictos

- El despacho es responsable y fija el plazo; nosotros somos encargados (RGPD 28). Base: interés legítimo (6.1.f).
  No vale la obligación legal (6.1.c): el EGAE es un real decreto y LOPDGDD 8.1 exige rango de ley.
- Al retirar un cliente se conserva solo un **índice activo y restringido**: nombre o razón social, NIF, contrarios
  (nombre y NIF), materia en categoría cerrada, fechas de alta y fin y abogado responsable. Nada de documentos,
  hechos, notas libres ni datos de los arts. 9 y 10 RGPD.
- **Plazo configurable por el despacho entre 5 y 10 años desde el fin; por defecto 6.** Es elección nuestra, alineada
  con CCom 30 (6 años) y CC 1964.2 (5 años), no un plazo legal del cotejo. Diez años solo se justifican en asuntos de
  la Ley 10/2010 (art. 25). Al vencer, borrado automático.
- Lo ven solo los roles que dan de alta clientes o cotejan. Una coincidencia muestra «posible conflicto», fechas y
  abogado, nunca el contenido del asunto. Solo dentro del despacho, nunca entre despachos de la instancia.
- El despacho informa al cliente en la hoja de encargo (RGPD 13). A los contrarios no se les informa por el secreto
  profesional (RGPD 14.5.d), a validar.
- El expediente completo bloqueado (LOPDGDD 32) es otra tarjeta.

## Pérdida total del segundo factor (G-MFA-MULTI y casos sin titular)

Hoy el titular restablece a un miembro (`web/lib/cuenta/recuperacion.ts:51`). Sin salida quedan: el despacho
unipersonal, el propio titular y quien pertenece a varios despachos.

1. **Vía del titular (existe).** Se mantiene. Añadir aviso a la persona afectada y pedir en pantalla que la verifique
   por un canal que ya conocía antes, no por el que da la solicitud.
2. **Vía del certificado (nueva, para los tres casos sin salida).** Con contraseña o proveedor válidos, la persona
   firma un reto con un certificado cualificado de persona física (DNIe, FNMT, colegiado de la ACA u otro de la lista
   de confianza) mediante AutoFirma, ya elegida para la firma. El NIF del certificado debe coincidir con el guardado en
   la cuenta; se comprueban cadena y revocación. El certificado puede obtenerse después de la pérdida, así que solo hace
   falta haber guardado el NIF (obligatorio para el titular, opcional para los miembros).
3. **Espera de 24 h, avisos y cancelación.** Aviso inmediato a todas las direcciones de la cuenta y al titular; cualquiera
   puede cancelar durante la espera, y cancelar bloquea la cuenta para revisión. Al ejecutar: se borran factor, códigos,
   retos y sesiones, se exige reinscribir TOTP con códigos nuevos y se avisa otra vez.
4. **Registro de 12 meses** (quién, vía, NIF coincidente, número de serie y emisor del certificado, fechas, avisos y
   resultado). Nunca imágenes, vídeo ni biometría.
5. **Descartado en la beta:** foto o copia del DNI, selfie, cotejo facial y videollamada con personal del proveedor (no
   hay un operador independiente y el proveedor no debe aprobar a solas: EGAE 22.4). Sin NIF ni certificado no hay
   recuperación remota; los datos del despacho se conservan.

Sin verificar: el certificado de la ACA (abogacia.es bloquea los robots) y la doctrina del TS sobre el plazo del abogado.
