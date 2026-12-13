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
