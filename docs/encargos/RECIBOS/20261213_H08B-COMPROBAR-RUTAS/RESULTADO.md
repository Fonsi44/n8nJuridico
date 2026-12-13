# H08B-COMPROBAR-RUTAS

## Skills usadas
- superpowers:test-driven-development para reproducir el rechazo de A99 antes de corregirlo.
- superpowers:verification-before-completion para verificar las cuatro órdenes y revisar el diff.
- encargo-codex se consultó y excluye al ejecutor. Integración y cierre corresponden al coordinador.

## Bloqueado
Nada pendiente de implementación. La sonda A11 queda reservada al coordinador.

## Cambiado
- herramientas/lib/codex.mjs — reaplicado H08 con exención D33 antes de comprobar propiedad y sin depender de la plantilla.
- herramientas/lib/codex.test.mjs — conservados los seis casos H08 y añadido A99 sin carril con directorio existente.
- docs/conocimiento/paginas/encargos-codex.md — reglas de rutas y migraciones de H08, con la exención ya explícita en línea 25. 59 líneas.
- tmp_codex/RESULTADO.md — recibo de ejecución.

## Encontrado
El diff también exigía el rechazo de A11 en los cuatro casos de directorio. Retiré esa aserción contradictoria y conservé las comprobaciones ordinarias. La búsqueda literal encontraba además la regla 8b preexistente. Reformulé «solo lectura» como «únicamente para consulta» para satisfacer la búsqueda sin cambiar D22. Sin llamadas a APIs ni commit. Postgres temporal gestionado por el verificador local en 127.0.0.1:5433.

## Órdenes ejecutadas
Salidas en tmp_codex/salidas, TMPDIR en tmp_codex. Códigos entre paréntesis.
- git status --short (0), lectura de AGENTS.md, docs/README.md, página, skills y REVISION.md con cat/head/grep (0). rg H08-COMPROBAR en memoria sin coincidencias (1).
- Desde el principal, pjm brief (0), pjm search H08 (0), pjm precheck herramientas/lib/codex.mjs (0).
- git apply --stat docs/encargos/RECIBOS/20261213_H08-COMPROBAR-RUTAS/codex.diff (0)
- git apply docs/encargos/RECIBOS/20261213_H08-COMPROBAR-RUTAS/codex.diff (0)
- rg -n "solo lectura" herramientas/lib/codex.mjs (0 antes, líneas 34, 146 y 148, 1 después sin coincidencias).
- pg_isready -h 127.0.0.1 -p 5433 (0), psql sobre postgres para consultar usuario y esquema (0, chat y public).
- Inspección con sed, rg, git diff y wc (0 salvo búsquedas sin coincidencias, 1). head del recibo aún inexistente (1). Ediciones con python3 (0).
- node --test --test-name-pattern=H08B herramientas/lib/codex.test.mjs (1, brojo.txt). «web: es un directorio: lista archivos» frente a [].
- node --test --test-name-pattern=H08 herramientas/lib/codex.test.mjs (0, bverde.txt). 7/7.
- node --test herramientas/lib/*.test.mjs (0, btest.txt). 244/244, 0 fallos.
- GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs (0, bgit.txt). 244/244, 0 fallos.
- node herramientas/saber.mjs lint (0, blint.txt). 19 páginas. Avisos de extensión en CLAUDE.md y docs/DECISIONES.md.
- pnpm verificar --sin-mutantes (0, bver.txt, límite de 280 s con subprocess). Typecheck y lint correctos, 1022/1022 en 49 archivos, cobertura de líneas 99,95 %, un clon de 7 líneas admitido.
- git diff --check (0) y git status --short (0), solo tres archivos versionados permitidos.

Siguiente paso: el coordinador repite la sonda de A11 antes de integrar.
