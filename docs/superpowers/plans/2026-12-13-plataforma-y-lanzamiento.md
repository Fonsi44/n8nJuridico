# Plataforma y lanzamiento · Plan 8 — Plan de implementación

> **Modo de ejecución (D7):** el código, por encargo a Codex (núcleo con `codex.mjs`; web, Codex de escritorio). Lo que
> no es código lleva responsable y evidencia. El paso a paso TDD va en cada ENCARGO.

> **Estado (13/12/2026): sin empezar como plan.** Hay web pública en la rama (demo, método, precios y legales en
> borrador, apagados) y una cuota diaria por cuenta; nada de cobro, operación ni alojamiento contratado. Forma parte del
> Plan 4. Mapa: `docs/PLANES.md`.

**Goal:** unir web y núcleo en un producto desplegable en la UE, con cuenta, cobro, web pública, garantías legales y de
seguridad, operación y pilotos, para abrir la beta completa.

**Diseño:** plan de empresa §8, §9, §11 y §15 a §29. Las decisiones con coste son del propietario.

## Global Constraints

- Las del Plan 1 (TDD, español, zod en la frontera, sin `any`, mutantes ≥ 85 % por archivo, nada simulado).
- Ningún contenido de clientes por la API directa de Anthropic (sin inferencia en la UE): Bedrock UE o Vertex UE.
- Gasto, cuentas nuevas y proveedores, solo con visto bueno del propietario (D3).
- Sin jurista externo hoy: lo que requiera asesoría queda como decisión con coste, no como trabajo propio.

## Fase 0 · Decisiones del propietario [P]

- **P0-DECISIONES**: segmento, nombre y dominio; alojamiento C, A o E (§23); presupuestos de asesoría, prueba de
  intrusión e ISO 27001; Stripe y emisor de facturas; cuentas de tiendas (Plan 7, I0-TIENDAS).

## Fase 1 · Base común

- **P1-T67B**: base de verificación aislada sin la lentitud de T67 (verificación completa en su tiempo habitual).
- **P1-CONTRATOS**: contratos versionados entre web y núcleo (índice con versión del Plan 5, comprobador, eventos del
  chat, coste) y decidir integrar la rama web en `main` o mantenerla con su contrato.
- **P1-INSTRUCCIONES**: reescribir las instrucciones de Codex de escritorio (`docs/web/PROMPT-codex-escritorio.md` y el
  encargo de integraciones) para la beta completa: verificación de Google, SharePoint, borrado, cuota mensual por
  despacho y fuentes nuevas, manteniendo el aislamiento hasta la fase G.
- **P1-CUENTA**: roles y permisos por asunto, MFA (G-MFA del Plan 3), SSO con SAML u OIDC y pruebas de revocación;
  exportación completa, baja y borrado con prueba de restauración (§22).

## Fase 2 · Cobro

- **P2-CUOTAS**: saldo mensual por despacho, registro de devoluciones y avisos al 80 % y al 100 % (§9 y §27).
- **P2-PLANES**: planes Profesional, Despacho y Despacho Plus; prueba de 14 días sin conversión automática.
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

## Fase 5 · Despliegue y operación

- **P5-DESPLIEGUE**: entorno de la opción elegida con Bedrock UE, copias, restauración ensayada, secretos y
  monitorización sin contenido (§23 a §25); coordinado con E5-DESPLIEGUE del Plan 3.
- **P5-OPERACION**: responsable y sustituto, soporte, circuito de incidentes y de error jurídico grave, degradación
  (§21).

## Fase 6 · Pilotos y apertura

- **P6-PILOTOS**: diez pilotos con material ficticio, contadores anónimos y experimento cronometrado (§11).
- **P6-ENSAYO**: ensayo general (carga, restauración, baja completa) y apertura de la beta con las funciones que cumplen
  su condición (§28 y §29).

## Dependencias y orden

Fase 0 primero. Fase 1 sin esperar a la 0, salvo lo que dependa de sus decisiones. Fases 2, 3 y 4 en paralelo tras la 0.
Fase 5 tras P0 y P4. Fase 6 al final, con los demás planes en su condición.
