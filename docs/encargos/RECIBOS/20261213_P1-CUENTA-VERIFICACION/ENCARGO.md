# P1-CUENTA-VERIFICACION · La web deja de permitir el pre-secuestro de cuentas y la entrada en otro despacho (#0017, #0018)

Complejidad: muy alta (seguridad de cuentas; dos P1 abiertos de la auditoría D7 de la web)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- P1 de la auditoría D7 de la web (`docs/encargos/RECIBOS/20261213_A10-AUDITORIA-WEB/REVISION.md:12-14,23-25`) y
  `.projectmem/issues/0017-*` y `0018-*`:
  - **#0017:** el alta con contraseña no verifica el correo (`web/lib/cuenta/acceso.ts:13-31`, `INSERT … ON CONFLICT DO
    NOTHING`) y `resolverIdentidad` enlaza una identidad de Google o Microsoft con correo verificado a la cuenta existente
    con ese correo (`web/lib/cuenta/identidad.ts:32-37`): quien da de alta antes el correo de otro se queda con su cuenta.
  - **#0018:** «incorporar» añade a un despacho la cuenta con un correo dado sin exigir que esté verificado
    (`web/lib/cuenta/despacho.ts:83-96`).
- La tabla `cuentas` (`web/migraciones/001`) no tiene columna de verificación; identidades en la `006`. No hay correo
  saliente en el proyecto (sin librería ni proveedor): la verificación no puede depender de un correo.
- Decisiones del coordinador:
  - Una cuenta queda **verificada** solo por una identidad que `identidadDePerfil` da por verificada
    (`web/lib/cuenta/perfil.ts:18-34`: Google con `email_verified`; Microsoft solo con el inquilino personal o la prueba
    de dominio `xms_edov`, nunca el `email` de cualquier inquilino). El alta con contraseña crea una cuenta **sin verificar**, con sesión (el `POST
    /api/cuenta` sigue devolviendo 201: los 26 recorridos con `conCuenta`, `web/recorridos/utiles.ts:25-30`, no cambian).
  - Una identidad verificada **nunca** se enlaza a una cuenta sin verificar con su correo, ni la hereda: nada creado
    mientras esa cuenta no estaba verificada (despachos, membresías, conexiones de integraciones, autorizaciones,
    borradores, asuntos compartidos) puede llegar a la víctima. Se **retira** la cuenta sin verificar (su correo pasa a
    un marcador no entregable, se revocan sus sesiones, identidades y conexiones, y sale de todos los despachos) y se
    crea una cuenta **nueva y limpia**, verificada, con ese correo. Las tablas que cuelgan de `cuentas` están en
    `web/migraciones/001, 002, 003, 005, 006, 007, 010, 011, 012, 016 y 018` (`rg -n "REFERENCES cuentas" web/migraciones/`).
    Una cuenta ya verificada se enlaza como hoy.
  - «Incorporar» va **siempre por invitación**, exista o no la cuenta y esté o no verificada: un solo camino, que no
    revela si la cuenta existe y pide el consentimiento del invitado. Invitación de un solo uso con caducidad, código
    guardado solo como huella y nunca registrado ni devuelto en claro más de una vez; el invitado la acepta con su sesión
    iniciada en una ruta nueva del carril E, `web/app/api/cuenta/invitaciones/route.ts`. La acción `incorporar` sigue
    entrando por `PATCH /api/despacho` (`web/app/api/despacho/route.ts`, del carril C, **no se toca**): el cambio vive en
    `web/lib/cuenta/despacho.ts`.
  - El recorrido `web/recorridos/asignaciones.spec.ts` incorpora miembros y espera el alta directa: adáptalo al flujo de
    invitación y ejecútalo (Playwright, un solo carril de la web a la vez: el carril C no usa Playwright ahora).
- Regla del propietario: todo archivo de la web tocado sale al 85 % de mutación, sin excepción (H13 lo exige al
  integrar). `acceso.ts` y `despacho.ts` no tienen pruebas: este encargo escribe su batería completa, con el doble de
  `next/headers` que haga falta.
- Migraciones: existen 001-021; la nueva es `web/migraciones/022_e_cuentas_verificadas.sql` (aditiva; el coordinador
  renumera al integrar si otro carril toma la 022).

## Lo que hay que hacer

1. Migración 022: verificación de la cuenta e invitaciones (código guardado como huella, caducidad, un solo uso).
2. `web/lib/cuenta/acceso.ts`, `identidad.ts` y `despacho.ts` con las decisiones de arriba.
3. Tests primero, en rojo, para cada P1.

## Comprobación previa

- Rojo actual: alta con contraseña de `victima@…` por un tercero y, después, entrada de la víctima con Google
  verificado → la víctima entra en la cuenta del tercero (`identidad.ts:32-37`); «incorporar» de un correo sin verificar
  lo añade al despacho (`despacho.ts:83-96`).

## Archivos que puedes tocar

`web/migraciones/022_e_cuentas_verificadas.sql`, `web/lib/cuenta/acceso.ts`, `web/lib/cuenta/identidad.ts`,
`web/lib/cuenta/despacho.ts`, `web/lib/cuenta/sesion.ts`, `web/app/api/cuenta/invitaciones/route.ts`,
`web/pruebas/cuenta-acceso.test.ts`, `web/pruebas/cuenta-despacho.test.ts`, `web/pruebas/cuenta-invitaciones.test.ts`,
`web/pruebas/identidades.test.ts`, `web/recorridos/asignaciones.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- #0017: el tercero da de alta el correo de la víctima, crea un despacho, se hace miembro, conecta una integración y
  comparte un asunto; al entrar la víctima con su identidad verificada, está en una cuenta nueva y nada de lo anterior
  le es alcanzable; la sesión del tercero deja de valer; una cuenta ya verificada se enlaza como hoy; el alta sigue
  dando 201 con sesión; un `email` de Microsoft sin inquilino personal ni `xms_edov` no verifica.
- #0018: incorporar crea siempre una invitación y responde igual exista o no la cuenta; aceptar con la sesión de la
  cuenta invitada la añade; con otra cuenta, dos veces o caducada falla; el código no aparece en registros ni en
  respuestas posteriores; el recorrido `asignaciones.spec.ts` pasa con el flujo nuevo.
- Órdenes, a 0 y pegadas: `node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`,
  `pnpm -C web lint`, el recorrido `asignaciones.spec.ts` con Playwright y
  `pnpm -C web mutar --mutate lib/cuenta/acceso.ts,lib/cuenta/identidad.ts,lib/cuenta/despacho.ts,app/api/cuenta/invitaciones/route.ts`
  (más `lib/cuenta/sesion.ts` si lo tocas) con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ningún correo ni servicio externo; no cambia `clave.ts`. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
