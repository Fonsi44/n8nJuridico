# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
