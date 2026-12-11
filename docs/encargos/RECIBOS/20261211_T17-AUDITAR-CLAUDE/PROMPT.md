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

# T17-AUDITAR-CLAUDE · Herramienta y gancho de la auditoría cruzada (D33)

Complejidad: media (orden nueva en codex.mjs, una función pura en lib y una condición más en el gancho de cierre)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee D33 en `docs/DECISIONES.md`: Codex audita lo que Claude decide e implementa en cada tanda, antes de cerrarla.
  Corrige el autor, y la marca de auditado solo avanza cuando el auditor ha verificado el arreglo.
- Ciclo de encargos actual: `herramientas/codex.mjs` (preparar, comprobar, lanzar, cerrar) y
  `docs/conocimiento/paginas/encargos-codex.md`. El gancho de cierre (Stop) está en `herramientas/gancho.mjs`
  (`cierre`) y en `herramientas/lib/ganchos.mjs` (`motivoCierre`, que bloquea una sola vez para no entrar en bucle).
- Ejemplo de encargo de auditoría: `docs/encargos/RECIBOS/20261211_T16-AUDITORIA/ENCARGO.md`.
- Los commits de Codex se integran con `git merge --ff-only`, así que en `main` no se distinguen por autor.

## Lo que hay que hacer

1. **Marca**: el archivo `docs/encargos/AUDITADO_HASTA` guarda el hash del último commit auditado. Si no existe, la
   herramienta lo crea con el commit raíz (`git rev-list --max-parents=0 HEAD`).
2. **Qué es «de Claude»**: todo commit desde la marca hasta `HEAD` **salvo** los que llevan el trailer
   `Autor-codigo: codex`. Desde ahora, el coordinador añade ese trailer al commit de cada rama de Codex que integra.
   Documenta esto en `encargos-codex.md` y en la skill `integrar-encargo` (paso 6).
3. **Función pura** en `herramientas/lib/auditoria.mjs`: `pendientesDeAuditar(commits)`, donde `commits` son
   `{hash, asunto, cuerpo, archivos}`. Devuelve los que hay que auditar y excluye, con su motivo:
   - los que llevan el trailer `Autor-codigo: codex` (ya los auditó Claude);
   - los que solo tocan `.projectmem/` (memoria regenerada);
   - **las revisiones de Claude sobre el trabajo de Codex**: los commits que solo tocan archivos de recibos
     `docs/encargos/RECIBOS/*/` (REVISION.md, META.json, el log, etc.). Si Codex auditara esas revisiones,
     estaría evaluando la revisión de su propio código (conflicto de interés, D33);
   - **los recibos de las propias auditorías `A<nn>-AUDITORIA`** y el archivo de la marca.

   Los encargos que escribe Claude (`ENCARGO.md`) también están en `RECIBOS/`. Como son decisiones de Claude, **sí se
   auditan**: un commit que añade o cambia un `ENCARGO.md` no se excluye. Un commit que toca un recibo y también otros
   archivos fuera de las exclusiones se audita entero.
4. **`node herramientas/codex.mjs auditar`**:
   - Si no hay pendientes, imprime «nada que auditar» y sale con 0.
   - Si los hay, hace `preparar` de una tarjeta `A<nn>-AUDITORIA` (el número sigue a la última A existente) y
     escribe un ENCARGO.md completo que pasa `comprobar`. El encargo es de solo lectura, como el de T16; lleva el
     rango `<marca>..HEAD`, la lista de commits pendientes y la pregunta de si las decisiones se sostienen. Pide
     hallazgos P1/P2/P3 con su prueba.
   - Imprime la orden `lanzar` que toca. No lanza nada.
5. **Avance de la marca**: `node herramientas/codex.mjs auditado <hash>` escribe la marca, pero **solo** si existe un
   recibo `A<nn>-AUDITORIA` cuyo `REVISION.md` lleva `verificado: SÍ` y cuyo rango termina en ese hash o lo incluye.
   Si no, falla con un mensaje claro.
6. **Gancho de cierre**: `motivoCierre` recibe `pendientes` (un número) y añade el motivo «hay N commits de Claude
   sin auditar por Codex (D33): node herramientas/codex.mjs auditar» cuando es mayor que 0. Se mantiene el bloqueo
   único. `gancho.mjs cierre` calcula `pendientes` con la función pura y git.
7. Documenta todo en `encargos-codex.md`, en `docs/conocimiento/paginas/ganchos.md` y en el `--help` de codex.mjs.

## Archivos que puedes tocar

`herramientas/codex.mjs`, `herramientas/gancho.mjs`, `herramientas/lib/ganchos.mjs`, `herramientas/lib/ganchos.test.mjs`,
`herramientas/lib/auditoria.mjs` (nuevo), `herramientas/lib/auditoria.test.mjs` (nuevo),
`docs/conocimiento/paginas/encargos-codex.md`, `docs/conocimiento/paginas/ganchos.md`,
`.agents/skills/integrar-encargo/SKILL.md`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.
No crees `docs/encargos/AUDITADO_HASTA` en la rama: lo crea la herramienta en el primer uso.

## Tests

Primero en rojo (`node --test`):
- `pendientesDeAuditar`: excluye los commits con el trailer, los que solo tocan `.projectmem/`, los que solo tocan
  recibos (salvo `ENCARGO.md`) y los de las auditorías A<nn>; audita un commit mixto; conserva el resto y su orden.
- `motivoCierre` con pendientes > 0 da su motivo; con `yaBloqueado`, null; con 0, como hasta ahora.
- El encargo que genera `auditar` pasa la comprobación de `comprobar` (prueba la función que lo escribe, sin git
  real si se puede inyectar).
- `auditado` sin un recibo verificado → error.

Órdenes (todas a 0):
- `node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `node herramientas/codex.mjs --help`

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida.
- Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
