# G-CLAVES · Cifrado de sobre con dos claves por expediente y borrado verificable

Complejidad: alta (criptografía del motor; dominio puro con puertos, sin base de datos)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta G-CLAVES del Plan 3 (`docs/superpowers/plans/2026-12-12-motor-expedientes.md:49-50`): «cifrado de sobre con dos
  claves por expediente; Llavero en desarrollo; borrado verificable con prueba de restauración tras borrado». Spec §11
  (`docs/superpowers/specs/2026-12-12-motor-expedientes-design.md`, sección de claves): clave maestra (Llavero en
  desarrollo; KMS o gestor de secretos en producción) → dos claves por expediente (contenido y equivalencias);
  borrado de claves, objetos, derivados y temporales; registro de borrados que se aplica **antes** de servir cualquier
  restauración.
- No existe código en `src/expediente/claves/`. `node:crypto` basta (sin dependencias nuevas). G-SALIDA y G-APROBACION
  ya están en `main` (`src/salida/`, `src/expediente/dominio/`).
- Decisiones del coordinador:
  - Sobre: AES-256-GCM con IV aleatorio de 12 bytes; formato binario versionado `v1 | iv | tag | cifrado`; dato asociado
    (AAD) con el id del expediente y el tipo de clave, para que un sobre no se abra en otro expediente.
  - Claves de expediente aleatorias de 32 bytes, envueltas con la clave maestra con el mismo esquema.
  - Almacén de claves como puerto; adaptadores: memoria (tests) y Llavero de macOS (`security`), este último probado solo
    en macOS con un llavero temporal propio creado y borrado por el test (`security create-keychain` en un directorio
    temporal), nunca el llavero del usuario; en otros sistemas el test se omite.
  - Borrado criptográfico: destruir las dos claves del expediente y anotar el borrado en un registro; al restaurar una
    copia del almacén, el registro se aplica antes de servir nada, así que una clave restaurada de un expediente borrado
    no vuelve a estar disponible.

## Lo que hay que hacer

1. `src/expediente/claves/sobre.ts`: cifrar y descifrar con AAD; envolver y desenvolver claves.
2. `src/expediente/claves/almacen.ts`: el puerto del almacén y el servicio de claves por expediente (crear, obtener,
   borrar) sobre él.
3. `src/expediente/claves/borrado.ts`: registro de borrados y su aplicación a una restauración.
4. `src/expediente/adaptadores/claves-memoria.ts` y `src/expediente/adaptadores/llavero.ts`.
5. Tests primero, en rojo.

## Comprobación previa

- Módulos nuevos, sin rojo previo sobre código existente.

## Archivos que puedes tocar

`src/expediente/claves/sobre.ts`, `src/expediente/claves/almacen.ts`, `src/expediente/claves/borrado.ts`,
`src/expediente/adaptadores/claves-memoria.ts`, `src/expediente/adaptadores/llavero.ts`,
`tests/expediente/claves/sobre.test.ts`, `tests/expediente/claves/almacen.test.ts`,
`tests/expediente/claves/borrado.test.ts`, `tests/expediente/adaptadores/llavero.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Sobre: ida y vuelta; abrir con la clave equivocada, con otro AAD (otro expediente o tipo) o con un byte cambiado
  falla; formato con versión.
- Almacén: dos expedientes tienen claves distintas; contenido y equivalencias, distintas entre sí; la clave maestra
  equivocada no desenvuelve.
- Borrado: tras borrar, ni el objeto ni una copia restaurada del almacén se descifran (el registro se aplica antes).
- Llavero (solo macOS, llavero temporal): guardar, leer y borrar; nunca toca el llavero del usuario.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/expediente`, `pnpm verificar --sin-mutantes` y
  `pnpm mutar --mutate src/expediente/claves/sobre.ts,src/expediente/claves/almacen.ts,src/expediente/claves/borrado.ts,src/expediente/adaptadores/claves-memoria.ts,src/expediente/adaptadores/llavero.ts`
  con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna dependencia nueva; el llavero del usuario no se toca; ninguna clave ni secreto en el repo ni en los registros.
  Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
