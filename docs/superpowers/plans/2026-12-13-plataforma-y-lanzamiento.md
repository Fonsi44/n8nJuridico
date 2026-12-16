# Plataforma y lanzamiento · Plan 8 — Plan de implementación

> **Modo de ejecución (D7):** el código, por encargo a Codex (núcleo y web con `codex.mjs` por carriles; el Codex de escritorio está parado). Lo que
> no es código lleva responsable y evidencia. El paso a paso TDD va en cada ENCARGO.

> **Estado (13/12/2026): sin empezar como plan.** Hay web pública en `main` (demo, método, precios y legales en
> borrador, apagados; fusionada en `daf9142`) y una cuota diaria por cuenta; nada de cobro, operación ni alojamiento contratado. Forma parte del
> Plan 4. Mapa: `docs/PLANES.md`.

**Goal:** unir web y núcleo en un producto desplegable en la UE, con cuenta, cobro, web pública, garantías legales y de
seguridad, operación y pilotos, para abrir la beta completa.

**Diseño:** plan de empresa §8, §9, §11 y §15 a §29; **aprobado por el propietario el 13/12/2026** («sí, apruebo los diseños de los planes 5 a 8»). Las decisiones con coste son del propietario.

**Archivos:** `herramientas/lib/postgres.mjs`, `web/lib/nucleo/` (contratos), `web/config/planes.ts`,
`web/lib/cuenta/`, `web/app/` de la web pública (portada, `metodo`, `precios`, `legal`), `infra/` (nuevo: despliegue),
`docs/web/` (instrucciones) y la documentación legal.

## Global Constraints

- Las del Plan 1 (TDD, español, zod en la frontera, sin `any`, mutantes ≥ 85 % por archivo, nada simulado).
- Ningún contenido de clientes por la API directa de Anthropic (sin inferencia en la UE): Bedrock UE o Vertex UE.
- Gasto, cuentas nuevas y proveedores, solo con visto bueno del propietario (D3).
- Sin jurista externo: la revisión legal y fiscal es propia (D35), con fuentes oficiales y contraste con Codex y el
  advisor, declarada como tal; la prueba de intrusión sigue siendo externa.

## Fase 0 · Decisiones del propietario [P]

- **P0-DECISIONES**: las económicas ya están tomadas por delegación del propietario (plan de empresa §23, «Decisiones
  tomadas»: alojamiento C, firma con AutoFirma, correo sin ámbitos restringidos, app web instalable); falta la
  autorización de gasto en la puerta remota. Quedan segmento, nombre y dominio; presupuestos de prueba de
  intrusión e ISO 27001; Stripe y emisor de facturas; cuentas de tiendas (Plan 7, I0-TIENDAS). Además, las decisiones [P] de la spec del motor (§15: plataforma, ZDR y túnel;
  los expedientes de prueba y la opinión jurídica los resuelve D35), sellar sus umbrales (§13) y aprobar o no los cambios que
  la beta completa pide en esa spec: sus «no objetivos» de §2 (plazos, LexNET y firma pasan al Plan 6), la opción E de
  despliegue y el coste de C (132,46 €/mes en Núremberg, no 25-45 €).

## Fase 1 · Base común

- **P1-T67B**: hecho sin cambios: T67 integrado (`b1b84f0`); su lentitud no se reprodujo a solas.
- **H04-CARRILES** (carril 0, integrado en `3840c3d` y probado con T68): mapa de carriles, `comprobar` que rechaza
  encargos fuera de su carril (D28), modo web de `lanzar` e `integrar` solo de la web. Los puertos de Playwright pasan a
  H06-PUERTOS y la calibración a H07-CALIBRAR.
- **H07-CALIBRAR** (coordinador, antes de subir de dos carriles en la tanda 2): calibrar `costeMB` con muestreo de todo el
  árbol de procesos y el 25 % de margen, y el control de T63 con cuatro procesos y sus agotados; necesita una pasada
  completa de Stryker, más de 5 minutos. La tabla por archivo ya se comparó (`docs/evidencia/2026-12-13-tanda-0.md`).
- **H05-STRYKER-WEB** (decisión del propietario, 13/12/2026): Stryker en `web/` con el corte del 85 % por archivo, como el
  núcleo (D27): la configuración de Stryker en `web/`, probada en un archivo.
- **H13-STRYKER-WEB-PUERTA**: la puerta del 85 % por archivo tocado en las integraciones de la web (`integrar` y la
  verificación), incremental como T63; antes de abrir los carriles C, D y E. Sin excepción para el código anterior
  (propietario, 13/12/2026: «nada puede aprobarte por debajo de 85%»): el carril que toca un archivo por debajo lo sube
  en el mismo encargo, y P3-DEUDA-WEB sube el resto antes de la beta.
- **H13-STRYKER-WEB-PUERTAB** corrige #0163. Cada fuente web exigida debe aportar mutantes puntuables.
  La puerta vuelve a medir las puntuaciones nulas de la caché y exige el 85 % por archivo.
- **H06-PUERTOS** (carril E, dueño de `web/playwright.config.ts`): puertos de Playwright por carril (hoy 3100 y 3199 fijos en la configuración, los recorridos y la
  comprobación de origen), con una pasada base de los recorridos antes; hasta entonces, un solo carril de la web con
  Playwright a la vez.
- **P1-INVITACION-UI**: la pantalla de equipo muestra una vez el código de invitación que devuelve
  `PATCH /api/despacho {accion: 'incorporar'}` y la persona invitada lo canjea en `POST /api/cuenta/invitaciones`.
  Tras G-MFA-UI. La primera entrega se detuvo al comprobar el segundo canje.
- **P1-INVITACION-UIB**: reparar el selector de la alerta dentro del formulario y comprobar en ambas cuentas
  el canje de un solo uso, la retirada y la pérdida de acceso. Cierre conjunto con las dos tarjetas de invitación.
- **P1-INVITACION-RECORRIDOS**: los seis recorridos que incorporan miembros pasan por la invitación y su aceptación
  (`invitarYAceptar` en `web/recorridos/utiles.ts`). Se dio por hecha con 5/6 por error (#0062).
  Cierre conjunto el 14/12 tras P1-INVITACION-UIB (#0051 y #0062). En su árbol se comprobaron los seis casos
  y la suite completa (146/146). El sexto lee el código visible, comprueba el rechazo del segundo canje y
  la pérdida de acceso tras la retirada. Véase [la revisión](../../encargos/RECIBOS/20261214_P1-INVITACION-UIB/REVISION.md).
- **P1-CUENTA-UI**: mensajes de 429 en el alta y el inicio y la acción «Cerrar todas las sesiones» de P1-CUENTA.
- **P1-CONTRATOS** (no se fija un contrato antes de tener al productor, F1-PROVEEDOR del Plan 5): contratos versionados entre web y núcleo (índice con versión del Plan 5, comprobador, eventos del
  chat, coste); la web ya está en `main` (`daf9142`), así que el contrato se versiona dentro del mismo árbol. Se cierra
  con su consumo probado en la web.
- **P1-INSTRUCCIONES** (hecha el 13/12/2026 como nota de histórico, no como reescritura: las instrucciones de Codex de
  escritorio dejan de mandar; lo vigente está en las Global Constraints de los planes 6 y 7, en las reglas fijas de
  `codex.mjs` y en el plan de ejecución; la tarea original era): reescribir las instrucciones de Codex de escritorio (`docs/web/PROMPT-codex-escritorio.md` y el
  encargo de integraciones) para la beta completa, punto por punto de la [lectura de la rama](../../empresa/fuentes/2026-12-13-cobertura-web.md):
  fuentes más allá del BOE, verificación de Google, OneDrive empresarial y SharePoint, borrado de expedientes, cuota
  mensual por despacho, cifras públicas con lote y denominador (hoy prohíbe porcentajes), contadores anónimos de los
  pilotos (hoy «sin rastreo»), cómputo de plazos y portal de cliente. Se mantienen hasta su condición: sin datos de
  terceros antes de la fase G, sin salidas sin la puerta del motor y sin pagos ni cuentas sin el propietario.
- **P1-CUENTA**: roles y permisos por asunto y pruebas de revocación; exportación completa, baja y borrado con prueba
  de restauración (§22).
  Primero los hallazgos de la auditoría D7 de la web (`docs/encargos/RECIBOS/20261213_A10-AUDITORIA-WEB/REVISION.md`):
  (1) #0017 y #0018: prueba que falla con el alta sin verificar y con «incorporar» sin
  verificar, y pasa tras arreglarlo; (2) enumeración de cuentas: dos respuestas del alta idénticas en cuerpo y tiempo
  para correo existente y nuevo; (3) límites de intentos y altas: test que supera el límite y recibe rechazo;
  (4) revocación global de sesiones: test que revoca y comprueba que una sesión previa falla; (5) roles y RLS en la base:
  test con el rol de la web sin acceso cruzado entre despachos; (6) topes por cuenta: test de tope; (7) id_token: prueba
  propia con token manipulado; (8) historial del chat: sin guardar por defecto, opcional 30 días (plan de empresa §22),
  con test de que no se escribe turno sin activarlo; (9) borrado de expedientes y correos: prueba de que bytes,
  derivados y copias desaparecen y no reaparecen tras restaurar; (10) plazos de actividad y consumo: política por clase
  (plan de empresa §22) y proceso que revisa y elimina cada clase. Cada punto se cierra con su prueba propia: la tarjeta
  no se cierra sin la prueba de cada punto o una nota «pendiente» en su RESULTADO. Ninguno bloquea trabajar en local;
  todos bloquean el primer dato real.
- **P1-CUENTA-VERIFICACION**: los P1 de la auditoría D7 de la web, #0017 (pre-secuestro: una identidad verificada nunca se
  enlaza a una cuenta sin verificar ni la hereda; se retira esa cuenta y se crea una nueva y limpia) y #0018 (incorporar
  siempre por invitación de un solo uso que el invitado acepta con su sesión), sin correo saliente (partida de P1-CUENTA).
- **P1-SSO**: MFA sobre G-MFA del Plan 3 y SSO con SAML u OIDC, con pruebas de revocación (partida de P1-CUENTA para que
  cada tarjeta tenga una sola tanda).

- **G-SSO** — Las pruebas de P1-SSOC deben usar el reloj de Postgres para emitir credenciales sintéticas y
  comprobar los límites de vigencia. Mantener el rechazo tras la revocación y al caducar durante un bloqueo.
  Precondición: P1-SSOC integrada en 006b9e63; no depende de P1-SSO completa, que sigue abierta.

## Fase 2 · Cobro

- **P2-CUOTAS**: saldo mensual por despacho, registro de devoluciones y avisos al 80 % y al 100 % (§9 y §27).
- **P2-PLANES**: planes Profesional y Despacho, y Despacho Plus si los pilotos lo validan (§9); prueba de 14 días sin conversión automática.
- **P2-PAGO**: Stripe y emisor de facturas adaptado; prueba de factura y abono.

## Fase 3 · Web pública

- **P3-WEB**: demo sin registro, herramienta «qué decía este artículo en esta fecha», precios con coste total,
  comparativa honesta y estado del servicio (§8).
- **P3-MEDICION**: página de medición con los datos de F6-PUBLICAR (Plan 5), tras integrarse esa tarjeta.
- **P3-CONFIANZA**: centro de confianza (§20) y textos legales revisados, accesibilidad WCAG 2.2 AA.
- **P3-MEDIR-WEB** (coordinador): una pasada completa de Stryker en `web/` (220 archivos mutables) con la tabla por
  archivo; sin ella no se sabe cuántos quedan por debajo del 85 %.
- **P3-DEUDA-WEB**: subir al 85 % los archivos que P3-MEDIR-WEB deje por debajo, partida por zonas sin dueño activo; test de tema inicial con valor no predeterminado; confirmar o retirar cuatro tipos exportados sin
  consumidor; registrar las obligaciones de licencia (MPL-2.0, LGPL-3.0-or-later, OFL-1.1) del artefacto distribuido.

## Fase 4 · Legal y seguridad (responsable y evidencia)

- **P4-LEGAL** (Claude redacta y el propietario aprueba; revisión propia, D35): condiciones para profesionales, encargo del art. 28 y subencargados,
  privacidad, cookies, registro de actividades, EIPD de referencia, evaluación «no alto riesgo» del Reglamento de IA,
  lectura de la Circular 3/2026 del CGAE y registro de marca (§15 a §19).
  Incluye (propietario, 13/12/2026) un descargo de responsabilidad para los clientes: herramienta de apoyo para
  profesionales, no asesoramiento; el abogado verifica y responde (Circular 3/2026); contenido generado marcado (art. 50
  RIA). Y una cláusula que limita la responsabilidad (tope y daños indirectos) sin excluir el dolo (CC art. 1102) ni
  contradecir normas imperativas (LCGC art. 8.1). No cubre nuestras propias obligaciones (RGPD, RIA, Verifactu), y
  ningún texto dirá «revisado por abogados».
- **P4-INTRUSION** (proveedor externo): prueba de intrusión sobre el entorno de destino ya desplegado (etapa 4 bis del plan de empresa §28) y corrección de lo
  crítico, antes de admitir expedientes y de abrir la beta (P6-APERTURA).
- **P4-ISO** (propietario): ISO 27001 tras abrir la beta, con entidad acreditada por ENAC.

## Fase 5 · Despliegue y operación (solo tras la puerta remota: visto bueno del propietario)

- **P5-DESPLIEGUE**: entorno de la opción elegida con Bedrock UE, copias, restauración ensayada, secretos y
  monitorización sin contenido (§23 a §25); coordinado con E5-DESPLIEGUE del Plan 3.
- **P5-OPERACION**: responsable y sustituto, soporte, circuito de incidentes y de error jurídico grave, degradación
  (§21).

## Fase 6 · Pilotos y apertura

- **P6-PILOTOS**: diez pilotos con material ficticio, contadores anónimos y experimento cronometrado (§11).
- **P6-ENSAYO**: ensayo general en local (carga, restauración, baja completa). La lista anterior omitía cinco
  entregas al separar tarjetas (#0064). Incluir las pantallas de cuenta, LexNET y horas, la recuperación
  para miembros de varios despachos y los antecedentes del cotejo. El ensayo usa material ficticio y mantiene pendiente la aprobación
  de la política de conservación hasta que decida el propietario.
- **P6-APERTURA**: ensayo en destino y apertura de la beta con las funciones que cumplen su condición (§28 y §29), tras
  la puerta remota y P4-INTRUSION. Para incluir la firma, comprobar antes D4-FIRMA-VALIDACION.

## Dependencias y orden

Orden, carril, dependencias y estado de cada tarjeta: solo en `herramientas/tarjetas.json` (tabla generada en [docs/PLANES.md](../../PLANES.md#tarjetas-orden-carril-y-estado); `node herramientas/tarjetas.mjs siguientes`).
Condiciones que no son orden: P4-INTRUSION se hace sobre el entorno de destino, con corrección de lo crítico, y es
requisito de la apertura y de cualquier dato real, no del despliegue; P4-ISO no es requisito de ninguna fase.
