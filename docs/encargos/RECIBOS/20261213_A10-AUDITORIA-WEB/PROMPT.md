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

# A10-AUDITORIA-WEB · Barrido previo de solo lectura de la rama web antes de fusionarla en main

Este barrido no sustituye a la auditoría de D7, que hace el coordinador: le sirve de primera lista. No es una
auditoría D33 (no avanza `AUDITADO_HASTA`).

Complejidad: alta (47 commits y 394 archivos de una aplicación Next con datos de despachos, OAuth y cifrado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

- La rama `codex/web-workspace` la escribió Codex de escritorio entre el 11 y el 12/12/2026 y nadie la ha auditado
  (D7). Tiene 47 commits propios desde `c1acab9` y solo toca `web/`. Codex de escritorio está parado.
- El coordinador la va a fusionar en `main` en la tanda 0 del plan de ejecución
  (`docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`). Ensayo ya hecho: fusión sin conflictos y `gitleaks`
  sin hallazgos sobre los 47 commits.
- Contexto del producto: plan de empresa §5 (catálogo de la beta completa), §20 (seguridad exigible) y §22 (retención);
  lectura previa de la rama por fila del catálogo en `docs/empresa/fuentes/2026-12-13-cobertura-web.md`.
- Lee la rama sin cambiarla: `git diff c1acab9...codex/web-workspace`, `git show codex/web-workspace:<ruta>` y
  `git log c1acab9..codex/web-workspace`. No hace falta instalar ni ejecutar la web.

## Lo que hay que hacer

1. **Seguridad**, con prioridad: OAuth de Google y Microsoft (estado, PKCE, redirecciones), cifrado de tokens
   (AES-256-GCM, claves y contexto), sesiones, CSP, control de acceso por despacho y por asunto (fugas entre
   despachos), subida y lectura de archivos (tipos, tamaños, rutas), inyección SQL en `web/lib/bd/` y migraciones.
2. **Datos**: qué se guarda, dónde y cuánto; si algo contradice §20 o §22 del plan de empresa.
3. **Calidad**: tests que pasarían en vacío, código muerto, duplicados grandes, dependencias con licencia no permisiva.
4. **Fusión**: qué tendría que cambiar en la raíz para que `main` siga verificando (ESLint de la raíz, CI), sin
   hacerlo.

Clasifica cada hallazgo en P1 (bloquea la fusión), P2 (se arregla en un carril antes de datos reales) y P3, con archivo,
línea y una prueba reproducible (orden y salida). Dictamen final: FUSIONABLE, FUSIONABLE CON P2 o NO FUSIONABLE.

## Comprobación previa

Rojo: no aplica (auditoría de solo lectura). Fuentes de las cifras: `git rev-list --count c1acab9..codex/web-workspace`
da 47 y `git diff --name-only c1acab9 codex/web-workspace` da 394 archivos, todos bajo `web/`. Alcance, órdenes y
aceptación cotejados: solo lectura, salida en `tmp_codex/`.

## Archivos que puedes tocar

`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/`. Nada más.

## Tests

- Órdenes de lectura (`git diff`, `git show`, `rg`) y las sondas que necesites en `tmp_codex/salidas/`, sin red y sin
  base de datos.

## Aceptación

- `tmp_codex/RESULTADO.md` con hallazgos P1/P2/P3, cada uno con su prueba, y el dictamen final.
- Ningún archivo del repositorio cambiado. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
