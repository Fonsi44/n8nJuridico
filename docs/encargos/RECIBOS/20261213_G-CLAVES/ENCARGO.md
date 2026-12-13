# G-CLAVES · Cifrado de sobre con dos claves por expediente y borrado verificable

Complejidad: alta (criptografía del motor; dominio puro con puertos, sin base de datos)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta G-CLAVES del Plan 3 (`docs/superpowers/plans/2026-12-12-motor-expedientes.md:49-50`) y spec §11, leída por el
  coordinador (`docs/superpowers/specs/2026-12-12-motor-expedientes-design.md`, «## 11. Claves, retención y borrado»):
  clave maestra → **dos claves por expediente** (contenido y equivalencias); borrado verificable de claves, objetos,
  derivados y temporales; las claves viven en un almacén con copias propias más cortas, de modo que borrar la clave deja
  ilegible la copia de datos; y un **registro de borrados** se aplica obligatoriamente antes de servir cualquier
  restauración. Fuera de este encargo: el adaptador del Llavero (G-CLAVES-LLAVERO), la persistencia en base de datos,
  la retención por categoría y la ventana de las copias (G-CLAVES-PERSISTIR, tras G-AISLAMIENTO).
- No existe código en `src/expediente/claves/`. `node:crypto` basta (sin dependencias nuevas). G-SALIDA y G-APROBACION
  ya están en `main` (`src/salida/`, `src/expediente/dominio/`).
- Decisiones del coordinador:
  - Sobre: AES-256-GCM con IV aleatorio de 12 bytes; formato binario versionado `v1 | iv | tag | cifrado`; dato asociado
    (AAD) con la versión del formato, el despacho, el expediente, el tipo de clave y la identidad del objeto, para que un
    cifrado no se pueda abrir ni intercambiar fuera de su objeto.
  - Claves de expediente aleatorias de 32 bytes, envueltas con la clave maestra con el mismo esquema; la clave envuelta
    lleva el id de la clave maestra, para poder rotarla.
  - Almacén de claves como puerto, con un adaptador en memoria. El Llavero va en G-CLAVES-LLAVERO.
  - Registro de borrados como **puerto propio, separado del almacén y sin material de clave**: si viajara en la misma
    copia que se restaura, una copia anterior al borrado resucitaría la clave. Al restaurar el almacén, el registro se
    aplica antes de servir nada; si el registro no está disponible, el servicio no sirve ninguna clave.
  - En los tests, ninguna clave literal (un hex de 64 junto a «clave» dispara gitleaks): `randomBytes` o `Buffer.alloc`.

## Lo que hay que hacer

1. `src/expediente/claves/sobre.ts`: cifrar y descifrar con AAD; envolver y desenvolver claves.
2. `src/expediente/claves/almacen.ts`: el puerto del almacén y el servicio de claves por expediente (crear, obtener,
   borrar) sobre él.
3. `src/expediente/claves/borrado.ts`: registro de borrados y su aplicación a una restauración.
4. `src/expediente/adaptadores/claves-memoria.ts` (almacén y registro en memoria).
5. Tests primero, en rojo.

## Comprobación previa

- Módulos nuevos, sin rojo previo sobre código existente.

## Archivos que puedes tocar

`src/expediente/claves/sobre.ts`, `src/expediente/claves/almacen.ts`, `src/expediente/claves/borrado.ts`,
`src/expediente/adaptadores/claves-memoria.ts`, `tests/expediente/claves/sobre.test.ts`,
`tests/expediente/claves/almacen.test.ts`, `tests/expediente/claves/borrado.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Sobre: ida y vuelta; abrir con la clave equivocada, con otro AAD (otro despacho, expediente, tipo u objeto) o con un
  byte cambiado falla; formato con versión; la clave envuelta conserva el id de la clave maestra.
- Almacén: dos expedientes tienen claves distintas; contenido y equivalencias, distintas entre sí; la clave maestra
  equivocada no desenvuelve.
- Borrado: tras borrar, ni el objeto ni una instantánea del almacén **anterior al borrado**, restaurada, se descifran
  (el registro se aplica antes); sin registro disponible, no se sirve ninguna clave.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/expediente`, `pnpm verificar --sin-mutantes` y
  `pnpm mutar --mutate src/expediente/claves/sobre.ts,src/expediente/claves/almacen.ts,src/expediente/claves/borrado.ts,src/expediente/adaptadores/claves-memoria.ts`
  con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna dependencia nueva; nada toca el Llavero; ninguna clave ni secreto en el repo ni en los registros.
  Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
