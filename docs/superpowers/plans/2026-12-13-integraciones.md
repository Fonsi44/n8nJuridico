# Integraciones y acceso · Plan 7 — Plan de implementación

> **Modo de ejecución (D7):** tarjetas encargadas a Codex CLI por carriles desde `main` (la web está fusionada en
> `daf9142`; instrucciones del Plan 8, P1-INSTRUCCIONES). El paso a paso TDD va en cada ENCARGO.

> **Estado (13/12/2026): sin empezar como plan.** En `main` (web fusionada en `daf9142`) hay entrada con Google y Microsoft probada en local,
> selector de Drive que abre y lista, OneDrive, calendarios, correo, Docs, Tasks, Meet y Teams preparados y apagados, y
> tokens cifrados con 11 pruebas (`web/INTEGRACIONES.md`, `f6871cc`). Forma parte del Plan 4. Mapa: `docs/PLANES.md`.

**Goal:** que el abogado use Cotejo desde Word, su correo, su nube y su móvil, y que su gestor o su asistente se conecten
por API o MCP, sin dar más permisos de los necesarios.

**Diseño:** plan de empresa §5 y §26 (servicio por servicio). Sin spec propia: **aprobado por el propietario el 13/12/2026** («sí, apruebo los diseños de los planes 5 a 8»).

**Archivos:** en la web, `web/lib/integraciones/`, `web/lib/correo/` y `web/app/integraciones/`; nuevos
`complementos/word/` (complemento) y `web/app/api/v1/` (API y MCP).

## Global Constraints

- Las del Plan 1 (TDD, español, zod en la frontera, sin `any`, mutantes ≥ 85 % por archivo, nada simulado).
- Ámbitos mínimos por función, con desconexión y revocación visibles; tokens cifrados por cuenta y servicio.
- Ninguna salida a un servicio externo sin vista previa y aprobación; el contenido de expedientes solo por la puerta de
  salida del Plan 3.
- Cuentas nuevas, verificaciones de pago y tiendas: decisión de gasto del propietario (D3).

## Fase 0 · Verificaciones [X]

- **I0-APPSOURCE** (Claude): requisitos de publicación de un complemento de Word en AppSource y si Microsoft 365 App
  Compliance es obligatoria.
- **I0-GOOGLE** (Claude): verificación de la app OAuth, qué ámbitos de Gmail son restringidos y cuándo exige la
  evaluación CASA; su coste oficial.
- **I0-ENTRA** (Claude): verificación del editor, consentimiento del administrador y SharePoint empresarial.
- **I0-TIENDAS** (Claude): requisitos y coste de las cuentas de desarrollador de Apple y Google para la app nativa.

## Fase 1 · Puesta en producción de lo construido

- **I1-ENTRADA**: repetir el intercambio de Google y Microsoft con el origen definitivo tras el despliegue,
  con marca, dominio y privacidad resueltos (#0039). La verificación de la aplicación requiere la decisión del propietario.
- **I1-NUBE**: importación completa desde Drive y OneDrive con datos ficticios; SharePoint empresarial.
- **I1-CALENDARIO**: activar altas y cambios con vista previa (lo usa D2-AGENDA del Plan 6).

## Fase 2 · Word y correo

- **I2-WORD**: complemento de Word para insertar una cita con su evidencia y comprobar el escrito abierto (consume el
  comprobador del Plan 5), probado en local. Su publicación es I2-WORD-PUBLICAR.
- **I2-WORD-PUBLICAR**: publicación del complemento en AppSource y su validación, tras la puerta remota (D2).
- **I2-CORREO**: `.eml` y Outlook por Microsoft Graph; en Gmail, ningún ámbito restringido (así no hace falta CASA,
  plan de empresa §23). Sincronización por asunto con reglas y ámbitos restringidos de Gmail solo si los pilotos lo
  piden y el propietario aprueba la evaluación CASA (I0-GOOGLE). El código actual de la web pide `gmail.readonly`
  (`web/lib/integraciones/servicios.ts`, apagado por bandera): ese permiso se retira.
- **I2-NUBE-ESCRITOS**: crear el borrador en Google Docs o Word en OneDrive; Tasks, To Do, Meet y Teams. `Files.ReadWrite.AppFolder` solo vale
  para cuentas personales (I0, 13/12/2026): con cuentas de trabajo hace falta otro permiso de Graph.

## Fase 3 · API, MCP y móvil

- **I3-API**: API documentada con tokens por despacho y permisos por asunto, compatible con el token de servicio que
  firma la web hacia el motor (spec del motor §10).
- **I3-MCP**: servidor MCP sobre la misma API, con las mismas reglas de salida.
- **I3-PWA**: aplicación web instalable con lectura, agenda y avisos; pruebas en iOS y Android.
- **I3-NATIVA**: app en las tiendas, solo tras la decisión de gasto de I0-TIENDAS.

## Dependencias y orden

Orden, carril, dependencias y estado de cada tarjeta: solo en `herramientas/tarjetas.json` (tabla generada en [docs/PLANES.md](../../PLANES.md#tarjetas-orden-carril-y-estado); `node herramientas/tarjetas.mjs siguientes`).
Condiciones que no son orden: en producción, tras el dominio y la marca del Plan 8 y la puerta remota; I2-CORREO no
consume el comprobador.
