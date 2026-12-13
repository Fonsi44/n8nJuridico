# H08B-COMPROBAR-RUTAS · H08 sin tocar las auditorías

Complejidad: baja (reaplicar un diff revisado y quitar una rama)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- H08 (`docs/encargos/RECIBOS/20261213_H08-COMPROBAR-RUTAS/`): su cambio está en `codex.diff` de ese recibo y su
  revisión en `REVISION.md` (integrar NO, un P2). Lo pedido es correcto: rechazar directorios y aceptar la migración
  siguiente del propio carril.
- El P2: el diff pasa `comprobarPropiedad` también a las auditorías (`esAuditoria`), que D33 deja exentas de carril, y
  para que no fallen borra del texto la frase «Código, configuración, datos y docs son de solo lectura.». Eso acopla en
  silencio `herramientas/lib/codex.mjs` con la plantilla de `herramientas/lib/auditoria.mjs:90`.

## Lo que hay que hacer

1. `git apply docs/encargos/RECIBOS/20261213_H08-COMPROBAR-RUTAS/codex.diff` desde la raíz del worktree (el worktree
   está limpio sobre `main`).
2. En `herramientas/lib/codex.mjs`, deja las auditorías como estaban antes de H08: la llamada vuelve a ser
   `if (!problemas.length && !esAuditoria(tarjeta)) problemas.push(...comprobarPropiedad(texto, ocupados, raiz));`, y
   `comprobarPropiedad` pierde el parámetro `auditoria`, la sustitución de la frase y las condiciones `!auditoria` /
   `auditoria ||`. Todo lo demás del diff se queda.
3. Si `docs/conocimiento/paginas/encargos-codex.md` menciona el trato a las auditorías de H08, ajústalo (máximo 60
   líneas).

## Comprobación previa

- Rojo esperado: con el diff aplicado, `rg -n "solo lectura" herramientas/lib/codex.mjs` encuentra la sustitución;
  tras el paso 2, no encuentra nada.

## Archivos que puedes tocar

`herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`, `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- Un test nuevo: una auditoría (`# A99-AUDITORIA …`) cuya lista nombra un directorio existente sigue sin problemas de
  carril (exenta, como antes de H08). Los seis tests de H08 siguen en verde.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `rg -n "solo lectura" herramientas/lib/codex.mjs` sin resultados. Solo cambian los archivos permitidos. Ninguna
  llamada a APIs. El coordinador repite la sonda de A11 antes de integrar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
