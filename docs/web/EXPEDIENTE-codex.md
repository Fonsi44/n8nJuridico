# Pantallas del expediente alineadas con el motor: encargo para Codex escritorio

> **Histórico (13/12/2026).** Instrucciones para Codex de escritorio, que dejó de trabajar en la web cuando esta se
> fusionó en `main` (`daf9142`). **Ya no mandan:** la web la implementan los carriles de Codex CLI con las reglas del modo
> web de `herramientas/lib/codex.mjs` y el plan `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`. Se conserva
> como registro de decisiones. Siguen vigentes porque también están en esas reglas o en los planes: sin datos de terceros
> antes de la fase G del motor, ninguna salida sin la puerta del motor y ningún pago ni cuenta nueva sin el propietario.
> Quedan superadas por la beta completa: «solo BOE», no enviar la app a verificación de Google, OneDrive empresarial y
> SharePoint fuera, sin borrado de expedientes, cuota diaria por cuenta, prohibición de cifras públicas (la medición
> pública las publica con lote y denominador) y «sin rastreo» frente a los contadores anónimos de los pilotos.

Escrito por Claude el 2026-12-12. Va **después** de terminar `docs/web/REDISENO-codex.md` y **antes** de
`docs/web/INTEGRACIONES-codex.md`. Fuente: el diseño del motor de expedientes
`docs/superpowers/specs/2026-12-12-motor-expedientes-design.md` (v2), que manda sobre lo que el primer prompt decía del
expediente. Las reglas de aislamiento de `docs/web/PROMPT-codex-escritorio.md` siguen mandando.

---

## Encargo: el expediente según el motor v2

El motor (en el núcleo, todavía no construido) será el **único dueño** de documentos, páginas, hechos y dictámenes. La
web mostrará y pedirá; no analizará. Prepara la web para eso sin romper lo que ya funciona.

1. **Adaptador de documentos**: todo acceso a documentos del expediente pasa por una interfaz `RepositorioDocumentos` en
   `web/`. La implementación actual (almacén local de la web) queda detrás de ella; la del motor será otra
   implementación. Ningún componente toca el almacén directamente.
2. **Contrato tipado del motor** en `web/contratos/motor.ts` (copiado de la spec §6, §7 y §10, citando la sección):
   estados del expediente (`recibido → leyendo → representado → detectado → pendiente_aprobacion → aprobado →
   analizando → listo | con_errores | cuarentena`), menciones, identidades, aprobaciones, hechos con `pasaje_id`,
   contradicciones, cuestiones con fecha jurídica y dictámenes por versión. Tras `WEB_MOTOR=0` mientras no exista.
3. **Pantallas nuevas** (tras `WEB_MOTOR=0`, con datos de ejemplo **solo en los tests**, nunca en la interfaz):
   - **Progreso del expediente** por documento y etapa.
   - **Revisión de la seudonimización** (la más importante): cada página con las menciones resaltadas por tipo; añadir,
     quitar y corregir; **identidades**: menciones ambiguas sin fusionar y confirmación de fusiones dudosas;
     **cuasi-identificadores** agrupados con la opción de generalizar; botón «Aprobar» que deja claro que la aprobación
     se anula si cambia algo (documento nuevo, corrección, nuevo OCR).
   - **Hechos y cronología** con cita literal y página, y los retirados aparte con su motivo.
   - **Contradicciones** lado a lado.
   - **Cuestiones** con su **fecha jurídica** propuesta y su fundamento, para confirmar o corregir; las abstenidas, con su
     motivo.
   - **Dictamen**: conclusión, premisas numeradas con citas del expediente (pasaje y página) y de la ley (artículo y
     versión), premisas fallidas y conclusiones retiradas visibles, aviso permanente y marca de contenido generado por
     IA; versiones anteriores consultables.
4. **Lo que ya no se hace**: «Preguntar al chat» desde el visor envía texto del documento al modelo: queda **apagado**
   (`WEB_PREGUNTAR_DOCUMENTO=0`) hasta que el motor tenga la puerta de salida con aprobación (spec §6.4). «Buscar la norma
   citada» (local, sin IA) sigue.
5. **Nombres de archivo**: en listados y URLs se muestra un id o el título que ponga el usuario, no el nombre original
   (puede contener datos personales).
6. Las mismas puertas de calidad y el mismo proceso de diseño (capturas, `web/DISENO.md`).
