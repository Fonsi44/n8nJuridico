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
  - Una cuenta queda **verificada** solo por una identidad de Google o Microsoft con `email_verified` (ya se lee:
    `web/pruebas/perfil.test.ts`). El alta con contraseña crea una cuenta **sin verificar**, con sesión (el `POST
    /api/cuenta` sigue devolviendo 201: los 26 recorridos con `conCuenta`, `web/recorridos/utiles.ts:25-30`, no cambian).
  - Una identidad verificada **nunca** se enlaza a una cuenta sin verificar con su correo: la toma, la marca verificada,
    anula su contraseña y **revoca todas sus sesiones**, y el registro de la toma queda en la actividad. Una cuenta
    verificada sí se enlaza como hoy.
  - «Incorporar» solo añade directamente una cuenta verificada; si no lo está (o no existe), crea una **invitación de un
    solo uso** con caducidad, que el invitado acepta con su sesión iniciada; el código no se registra ni se devuelve en
    claro más de una vez.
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
`web/lib/cuenta/despacho.ts`, `web/lib/cuenta/sesion.ts`, `web/pruebas/cuenta-acceso.test.ts`,
`web/pruebas/cuenta-despacho.test.ts`, `web/pruebas/identidades.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- #0017: el escenario del rojo deja a la víctima en una cuenta verificada **sin** las sesiones ni la contraseña del
  tercero (la sesión del tercero deja de valer); una cuenta ya verificada se enlaza como hoy; el alta sigue dando 201
  con sesión.
- #0018: incorporar una cuenta verificada la añade; una sin verificar o inexistente solo crea invitación; aceptar con
  otra cuenta, dos veces o caducada falla; el código no aparece en registros ni en respuestas posteriores.
- Órdenes, a 0 y pegadas: `node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`,
  `pnpm -C web lint` y `pnpm -C web mutar --mutate lib/cuenta/acceso.ts,lib/cuenta/identidad.ts,lib/cuenta/despacho.ts`
  (más `lib/cuenta/sesion.ts` si lo tocas) con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ningún correo ni servicio externo; no cambia `clave.ts`. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
