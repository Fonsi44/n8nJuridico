# Plataforma y lanzamiento · Plan 8 — Plan de implementación

> **Modo de ejecución (D7):** el código, por encargo a Codex (núcleo con `codex.mjs`; web, Codex de escritorio). Lo que
> no es código lleva responsable y evidencia. El paso a paso TDD va en cada ENCARGO.

> **Estado (13/12/2026): sin empezar como plan.** Hay web pública en la rama (demo, método, precios y legales en
> borrador, apagados) y una cuota diaria por cuenta; nada de cobro, operación ni alojamiento contratado. Forma parte del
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
- Sin jurista externo hoy: lo que requiera asesoría queda como decisión con coste, no como trabajo propio.

## Fase 0 · Decisiones del propietario [P]

- **P0-DECISIONES**: las económicas ya están tomadas por delegación del propietario (plan de empresa §23, «Decisiones
  tomadas»: alojamiento C, firma con AutoFirma, correo sin ámbitos restringidos, app web instalable); falta la
  autorización de gasto en la puerta remota. Quedan segmento, nombre y dominio; presupuestos de asesoría, prueba de
  intrusión e ISO 27001; Stripe y emisor de facturas; cuentas de tiendas (Plan 7, I0-TIENDAS). Además, las decisiones [P] de la spec del motor (§15: plataforma, expedientes
  propios para las baterías, opinión jurídica, ZDR y túnel), sellar sus umbrales (§13) y aprobar o no los cambios que
  la beta completa pide en esa spec: sus «no objetivos» de §2 (plazos, LexNET y firma pasan al Plan 6), la opción E de
  despliegue y el coste de C (113-132 €/mes, no 25-45 €).

## Fase 1 · Base común

- **P1-T67B**: hecho sin cambios: T67 integrado (`b1b84f0`); su lentitud no se reprodujo a solas.
- **P1-CONTRATOS**: contratos versionados entre web y núcleo (índice con versión del Plan 5, comprobador, eventos del
  chat, coste) y decidir integrar la rama web en `main` o mantenerla con su contrato.
- **P1-INSTRUCCIONES**: reescribir las instrucciones de Codex de escritorio (`docs/web/PROMPT-codex-escritorio.md` y el
  encargo de integraciones) para la beta completa, punto por punto de la [lectura de la rama](../../empresa/fuentes/2026-12-13-cobertura-web.md):
  fuentes más allá del BOE, verificación de Google, OneDrive empresarial y SharePoint, borrado de expedientes, cuota
  mensual por despacho, cifras públicas con lote y denominador (hoy prohíbe porcentajes), contadores anónimos de los
  pilotos (hoy «sin rastreo»), cómputo de plazos y portal de cliente. Se mantienen hasta su condición: sin datos de
  terceros antes de la fase G, sin salidas sin la puerta del motor y sin pagos ni cuentas sin el propietario.
- **P1-CUENTA**: roles y permisos por asunto, MFA (G-MFA del Plan 3), SSO con SAML u OIDC y pruebas de revocación;
  exportación completa, baja y borrado con prueba de restauración (§22).
  Primero los hallazgos de la auditoría D7 de la web (`docs/encargos/RECIBOS/20261213_A10-AUDITORIA-WEB/REVISION.md`):
  verificar el correo en el alta y no enlazar proveedores ni incorporar a un despacho cuentas sin verificar (#0017,
  #0018); respuesta del alta que no permita enumerar cuentas; límite de intentos y altas; revocación global de sesiones; roles y RLS en la base; topes por cuenta; prueba
  propia de la validación del id_token; y los P2 de datos del barrido A10-AUDITORIA-WEB: historial del chat sin guardar
  por defecto (opcional, 30 días, plan de empresa §22), borrado real de expedientes y correos (bytes, derivados y copias), plazos para actividad y consumo, test de
  PDF que compare cada literal entero y recorrido móvil que cuente los reenvíos. Ninguno bloquea trabajar en local; todos
  bloquean el primer dato real.

## Fase 2 · Cobro

- **P2-CUOTAS**: saldo mensual por despacho, registro de devoluciones y avisos al 80 % y al 100 % (§9 y §27).
- **P2-PLANES**: planes Profesional y Despacho, y Despacho Plus si los pilotos lo validan (§9); prueba de 14 días sin conversión automática.
- **P2-PAGO**: Stripe y emisor de facturas adaptado; prueba de factura y abono.

## Fase 3 · Web pública

- **P3-WEB**: demo sin registro, herramienta «qué decía este artículo en esta fecha», precios con coste total,
  comparativa honesta y estado del servicio (§8).
- **P3-MEDICION**: página de medición con los datos de F6-PUBLICAR (Plan 5).
- **P3-CONFIANZA**: centro de confianza (§20) y textos legales revisados, accesibilidad WCAG 2.2 AA.

## Fase 4 · Legal y seguridad (responsable y evidencia)

- **P4-LEGAL** (propietario con asesoría): condiciones para profesionales, encargo del art. 28 y subencargados,
  privacidad, cookies, registro de actividades, EIPD de referencia, evaluación «no alto riesgo» del Reglamento de IA,
  lectura de la Circular 3/2026 del CGAE y registro de marca (§15 a §19).
- **P4-INTRUSION** (proveedor externo): prueba de intrusión y corrección de lo crítico antes de admitir expedientes.
- **P4-ISO** (propietario): ISO 27001 tras abrir la beta, con entidad acreditada por ENAC.

## Fase 5 · Despliegue y operación (solo tras la puerta remota: visto bueno del propietario)

- **P5-DESPLIEGUE**: entorno de la opción elegida con Bedrock UE, copias, restauración ensayada, secretos y
  monitorización sin contenido (§23 a §25); coordinado con E5-DESPLIEGUE del Plan 3.
- **P5-OPERACION**: responsable y sustituto, soporte, circuito de incidentes y de error jurídico grave, degradación
  (§21).

## Fase 6 · Pilotos y apertura

- **P6-PILOTOS**: diez pilotos con material ficticio, contadores anónimos y experimento cronometrado (§11).
- **P6-ENSAYO**: ensayo general (carga, restauración, baja completa) y apertura de la beta con las funciones que cumplen
  su condición (§28 y §29).

## Dependencias y orden

Fase 0 primero. Fase 1 y P2-CUOTAS (base común, plan de empresa §28, etapa 1) sin esperar a la 0, salvo lo que
dependa de sus decisiones. El resto de las fases 2, 3 y 4, en paralelo tras la 0.
Fase 5 tras P0, P4-LEGAL, P4-INTRUSION y la puerta remota. Fase 6: P6-PILOTOS en local con material ficticio, P6-ENSAYO en
local y, tras la puerta remota, en destino; P4-ISO va después de abrir la beta y no es requisito de ninguna fase.
