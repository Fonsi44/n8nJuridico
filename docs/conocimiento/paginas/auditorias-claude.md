---
titulo: Auditorías de Claude pedidas por el coordinador Codex (Sonnet por push, Opus por tanda)
fuentes: [herramientas/auditar-claude.mjs, herramientas/lib/auditar-claude.mjs]
actualizado: 2026-12-18
---

## El ciclo cerrado (propietario, 14/12/2026)

El propietario pidió «que hagan push y que pidan a Claude Sonnet 5.5 las auditorías», con su plan de Claude, y «si
crees que es mejor Opus, que sean auditorías por tandas». Así el coordinador Codex cierra el ciclo sin Claude
coordinador.

1. **Antes de cada push:** `node herramientas/auditar-claude.mjs push`. Lanza un revisor Sonnet por cada commit de
   código de Codex (`feat`, `fix`, `refactor` o `perf` con `Autor-codigo: codex`) que aún no está en `origin/main`.
2. **Una vez al día**, antes del segundo push: `node herramientas/auditar-claude.mjs tanda --desde <último commit
   auditado por Opus>`. Es una sola sesión Opus sobre todo el rango y busca lo que la revisión por commit no ve:
   diseño contrario a las specs o a DECISIONES, contratos rotos, reglas duplicadas y controles debilitados.
3. **Bloqueo.** Sale con 1 si hay un P1, si falta el veredicto o si Claude falla: no hay push y se abre una reparación
   `<TARJETA>B`. Los P2 y P3 van a projectmem (`pjm log`) y no bloquean.

## Cómo corre Claude

- Con `claude -p` y el plan del propietario. Corre en una carpeta temporal fuera del repo, que lee con `--add-dir`,
  así que no carga los ganchos del proyecto: el Stop de D33 (retirado el 18/12) no lo hacía entrar en un bucle. Si `TMPDIR` cae dentro
  del repo (Codex usa `tmp_codex`), pasa a `~/.cache/n8njuridico`; si ninguno está fuera, falla (A16-06). «Dentro» se decide por componentes de ruta, no por prefijo:
  `..datos` dentro del repo sigue dentro.
- Herramientas: lectura, `git -C <repo> show|log|diff`, `rg` y subagentes. Edit, Write y NotebookEdit están
  prohibidas.
- El revisor recibe el commit, ENCARGO y RESULTADO, pero no REVISION.md: su lectura debe ser independiente de la de
  Codex.
- La última línea del informe debe ser exactamente `VEREDICTO: P1=<n> P2=<n> P3=<n>`. Si falta, la orden falla cerrada.
- Los informes quedan en `docs/evidencia/auditorias-claude/` y se comitean con los recibos. Nunca se pisan: si el nombre existe, se añade `-2`, `-3`…
- `push --commit <sha>` audita un commit concreto, aunque ya esté subido. Si no es código de Codex, sale con 2: es
  una petición no admisible, no una auditoría superada (A16-05).

## Auditoría diaria D33

La auditoría diaria de los commits de Claude con Opus, que avanza `AUDITADO_HASTA`, está en [[auditoria-diaria-d33]].

## Peticiones del coordinador

`peticion <archivo>` responde una petición con Opus 5.5 y advisor Fable 5.2, con la suscripción del propietario. El
criterio y los anexos de commits están en [[criterio-auditor]].

## Límites

- El gasto sale de la cuota del plan de Claude del propietario. Sonnet consume mucho menos que Opus, y Opus corre una
  vez al día.
- `push`, `tanda` y `peticion` no avanzan la marca `AUDITADO_HASTA`. Solo la avanzan `codex.mjs auditado`, con un
  recibo `A<nn>-AUDITORIA` verificado, y `avanzar --dictamen` (de `diaria`) o `avanzar --dictamen-md` (de nj-auditoria, [[auditoria-diaria-d33]]).
- Si la sesión de Codex no puede arrancar `claude` (por ejemplo, porque el aislamiento le impide leer la sesión
  iniciada), el coordinador no hace push y lo anota como `PENDIENTE DEL PROPIETARIO`.

Ver [[mesa-redactor]] y [[encargos-codex]].
