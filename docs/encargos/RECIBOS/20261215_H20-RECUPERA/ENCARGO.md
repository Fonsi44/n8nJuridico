# H20-RECUPERA · Probar que el recibo reproduce los bytes físicos del trabajo

Complejidad: muy alta (P1 A22-01, recuperación exacta del árbol, nunca permiso de borrado)
Carril: 0
Skills: superpowers:using-git-worktrees, superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion
Plan: primera parte local de #0255, D7 del 15/12 y dictamen D32 nj-cierre-real-hat12Z8y. No integración.

## Antecedentes

Lee docs/README.md, docs/conocimiento/paginas/encargos-codex.md y docs/conocimiento/paginas/trampas-encargos.md. Búsqueda efectuada: `rg -n 'motivoParaNoCerrarDevuelto|cerrarDevuelto|diffDelIndice' herramientas/` ubica la recogida y comparación en herramientas/codex.mjs y herramientas/lib/codex.mjs. Ver docs/encargos/RECIBOS/20261215_A22-AUDITORIA/RESULTADO.md, A22-01. Consultas `pjm precheck` del módulo y su prueba en main sin avisos. T49-INTEGRARB reserva la CLI y su prueba; claude-flujo tiene cambios locales. Ninguno se toca en esta tarea.

## Lo que hay que hacer

1. Crea una función síncrona Node puro `motivoDeIrrecuperabilidad({ worktree, base, diffRecibo })` que devuelva un motivo fijo no vacío ante incertidumbre y null solo cuando base + Buffer del parche reproduce las entradas del índice y los archivos físicos comprobados. Sin publicar, borrar, mutar el índice u objetos originales ni abrir las rutas sensibles. No sustituye a la regla de último recibo, autorización ni cerrojo. No aplicar cambios a la CLI ni a su escritor.
2. Reconstruye en índice y objetos temporales separados, sin filtros ni actualizaciones de lectura en el árbol original. No confíes en la igualdad de los dos diffs, los bits de optimización del índice ni la lectura como UTF-8. Rechaza binarios, ignorados, extras, rutas no representables, sensibles o ambiguas, symlinks, submódulos, cambios físicos de bytes o de modo, árbol o parche inválidos. Sin secretos en registros ni apertura de ficheros especiales. Usa fixtures de Git local, aislados de la configuración global y de sistema. Comprueba los controles exactos LF, Latin-1, altas, ediciones y bajas; cubre CRLF 610d0a620d0a, autocrlf false/input/true, atributos eol, ident y filtros, skip-worktree, assume-unchanged, core.fileMode, modo, NFD, salto de línea y recorrido de rutas. Distingue discrepancias físicas de discrepancias del índice y documenta el límite de concurrencia.
3. Documenta cómo probar el verificador y qué impide conectarlo. No clasificar como descartable ningún ignorado ni dar por reparado #0255 ni #0259. No relajar los bloqueos; no ejecutar cierre, lanzamiento, integración ni avance de marca sobre el proyecto.

## Comprobación previa

`GIT_DIR=/nonexistent node --test --test-name-pattern='cerrar|regla de cierre de un devuelto' herramientas/lib/codex.test.mjs`: 3/3 previas pasan. `GIT_DIR=/nonexistent node tmp_codex/preflight-crlf.mjs`: rc 1, diffs iguales, bytes diferentes y motivo nulo en un repositorio efímero. Es la pérdida esperada. Rutas nuevas sin solape, herramientas Node, datos sintéticos, sin BD ni red. Cualquier proceso de prueba limitado a menos de cinco minutos.

## Archivos que puedes tocar

- `herramientas/lib/recuperabilidad.mjs`
- `herramientas/lib/recuperabilidad.test.mjs`
- `docs/conocimiento/paginas/recuperabilidad-cierre.md`
- `docs/conocimiento/indice.md`
- `tmp_codex/RESULTADO.md`

## Tests

- `timeout -k 8 280 env GIT_DIR=/nonexistent node --test herramientas/lib/recuperabilidad.test.mjs`
- `timeout -k 8 280 env GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `timeout -k 8 280 node herramientas/saber.mjs lint`
- `git diff --check` y verificación directa de rutas nuevas no añadidas.
- Ejecuta adicionalmente validación de producto y mutación solo focal del módulo si hay dependencias y está en el patrón; anota límites y no uses la red.

## Aceptación

- Prueba roja observada por la causa prevista; nueva protección cubre matriz y conserva controles positivos. Ningún cambio en CLI, otros intentos, objetos o índices del proyecto; sin commit.
- Escribe resultados, comandos, códigos y límites en tmp_codex/RESULTADO.md. No pares a preguntar.
