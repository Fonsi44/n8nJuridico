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
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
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

# T50-PARALELO · La cola paraleliza al máximo dejando un 15 % de CPU y memoria libres

Complejidad: media (todas las verificaciones pasan por la cola)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Corrección del propietario a T47 (2026-12-12): «dije paralelizar siempre que se pueda dejando un 15% de margen de cpu y
memoria, no de uno en uno, y luego todo lo que requiera de cpu y memoria que se lance siempre al máximo de potencia».
T47 hizo lo contrario: Stryker y la suite son exclusivos (uno a la vez) y un trabajo compartido necesita un 30 % libre.

El fallo de origen (carga 16/18 durante horas) no era el paralelismo: cada trabajo dimensionaba sus procesos sobre los
núcleos **totales** aunque otros ya los usaran, y un trabajo recién admitido aún no se ve en la medición de CPU.

## Lo que hay que hacer

1. **Nada exclusivo por defecto**: quita la exclusividad automática de Stryker, la suite y `verificar` (`--exclusivo`
   sigue existiendo para quien lo pida a mano). Conserva el turno anidado de T47 (un hijo reutiliza el cupo de su padre).
2. **Admisión**: un trabajo entra si quedan al menos un 15 % de CPU y un 15 % de memoria libres **y** cabe al menos un
   proceso en el cupo (punto 3). Quita el umbral del 30 %.
3. **Cupo a máxima potencia, sin sobresuscribir**: procesos = mínimo de
   - `floor(nucleos * 0.85) − procesos ya asignados a los tickets en curso` (cada ticket guarda los suyos), y
   - lo que permite la medición actual: `floor(nucleos * (cpuLibre − 15) / 100)`, y
   - lo que cabe en memoria dejando un 15 % del total libre (`costeMB` por proceso, como hoy).
   Mínimo 1 si se admite. Así el primer trabajo usa todo lo libre menos el margen, y los siguientes reparten el resto.
4. La documentación de la cola (`docs/conocimiento/paginas/encargos-codex.md`, sección de recursos) dice la regla nueva.

## Comprobación previa

El coordinador comprobó: los scripts `test`, `test:cobertura`, `mutar` y `mutar:herramientas` ya pasan
`N8N_PESADO_PROCESOS` a vitest y a Stryker (`package.json`); el hijo con `N8N_PESADO_TITULAR` se ejecuta directo
(`herramientas/pesado.mjs:406-411`); `hayMargen` exige 30 % a los compartidos y `procesosOptimos` usa `nucleos * cpuLibre * 0.85`
sin descontar lo asignado (`herramientas/lib/pesado.mjs:51-61`); `requiereExclusividad` marca Stryker, `test`,
`test:cobertura`, `verificar` y `mutar` (`:30-48`); los tickets se guardan en la cola (`herramientas/pesado.mjs`).

## Archivos que puedes tocar

`herramientas/lib/pesado.mjs`, `herramientas/lib/pesado.test.mjs`, `herramientas/pesado.mjs`, `package.json` (solo
quitar `--exclusivo` de los scripts), `docs/conocimiento/paginas/encargos-codex.md`, `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`.

## Tests

- Primero en rojo, con 18 núcleos y memoria de sobra en todos los casos:
  - 90 % de CPU libre y nada en curso → 13 procesos (`min(15 − 0, floor(18 × 75 / 100) = 13)`);
  - 40 % libre y un ticket en curso con 10 → 4 (`min(15 − 10 = 5, floor(18 × 25 / 100) = 4)`);
  - 10 % libre → no se admite;
  - dos Stryker sin `--exclusivo`: el primero toma lo libre; el segundo se admite con el resto si cabe al menos un
    proceso (p. ej. con 50 % libre y 8 en curso: `min(7, 6)` = 6) o espera a que se libere capacidad;
  - un hijo bajo un padre que tiene 13 procesos hereda los 13 del padre (`N8N_PESADO_TITULAR`, sin pasar por la cola),
    nunca `15 − 13`.
- Órdenes (todas a 0), con la salida pegada: `node --test herramientas/lib/*.test.mjs` (también con
  `GIT_DIR=/nonexistent`) y `node herramientas/saber.mjs lint`. No ejecutes Stryker ni `pnpm verificar`.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
