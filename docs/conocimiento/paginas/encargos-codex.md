---
titulo: Encargos a Codex (ciclo completo)
fuentes: [AGENTS.md, herramientas/codex.mjs, herramientas/lib/codex.mjs, herramientas/carriles.json, herramientas/lib/verificar.mjs, .codex/config.toml, docs/encargos/PLANTILLA_ENCARGO.md, /Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/encargar_codex_aux/plantilla_encargo.md]
actualizado: 2026-12-13
---

Codex implementa sin consultar a Claude (D11). Claude prepara, audita e integra (D7) con las skills
`encargo-codex` e `integrar-encargo`. Codex enumera las que aplica en «## Skills usadas» de RESULTADO.md (D23).

- El núcleo usa una base temporal propia en Postgres Docker (127.0.0.1:5433). Por la cola pasan
  `pnpm mutar --mutate <rutas>` solo para archivos del encargo y `pnpm verificar --sin-mutantes`.
  La CI semanal ejecuta Stryker global (ver [[calidad]]). El pre-push separa las huellas del núcleo y de la web.
  Al reutilizar una huella indica el OID y repite las comprobaciones del repositorio. Si faltan puntuaciones
  del núcleo para archivos sujetos a mutación, `integrar` verifica con `--forzar-producto`.
- Suite, Stryker y `verificar` comparten la cola. `--exclusivo` da un turno en solitario. Los hijos heredan el cupo.
  Se deja libre el 15 % de CPU y memoria. El cupo es el menor entre el 85 % de núcleos menos reservas,
  la CPU libre sobre el margen y la memoria disponible sobre el margen (1024 MB por proceso).
- La tanda agrupa, `depende` ordena y el lint comprueba la tabla (`node herramientas/tarjetas.mjs siguientes|comprobar|tabla`).
1. **Preparar** tras comitear en HEAD: `node herramientas/codex.mjs preparar T01-ESQUELETO esqueleto` crea el worktree
   `../n8nJuridico-wt-esqueleto` (rama `codex/esqueleto`) y el recibo con `ENCARGO.md` desde la plantilla.
2. **Rellenar** el ENCARGO: antecedentes con su búsqueda, pasos del plan, archivos permitidos,
   tests con órdenes exactas, aceptación. Preflight: criterios sin contradicciones, ninguna
   orden de más de 5 min, datos de ejemplo de menos de 25 KB, rutas fuera del worktree absolutas.
   Declara una línea `Carril: A` (0 o A a E) y enumera archivos concretos relativos al repo, uno por línea o separados por comas.
3. **Comprobar** con `node herramientas/codex.mjs comprobar T01-ESQUELETO`. Las auditorías A<nn>-AUDITORIA quedan exentas del carril.
   `node herramientas/codex.mjs carriles` detecta rutas de Git sin dueño o ambiguas según `herramientas/carriles.json`.
   Se rechazan directorios y barras finales. Cada carril posee sus tests en espejo. Coordinación reserva los compartidos,
   recibos, planes, instrucciones y recursos sin carril explícito.
   En `db/migrations/` y `web/migraciones/` solo se admite crear `NNN_<carril>_<nombre>.sql` con el siguiente número
   de la carpeta, carril propio y nombre en minúsculas (`006_a_nueva_tabla.sql`). El coordinador renumera si hay colisión.
   En `web/pruebas/`, `web/recorridos/`, `docs/conocimiento/` y `docs/evidencia/` cuenta la ruta exacta.
   Otro worktree vivo que ya la liste impide el lanzamiento. Cada encargo conserva su `tmp_codex/RESULTADO.md`.
4. **Lanzar** en segundo plano (Bash `run_in_background`): `node herramientas/codex.mjs lanzar T01-ESQUELETO`.
   Si la lista incluye `web/`, el lanzador cambia las reglas 8f y 8g y crea `web/.env.local` durante la ejecución.
   Copia solo las dos URL de `N8N_WEB_ENV` (por defecto, el fichero del repo principal) y asigna un almacén temporal.
   Cada archivo de pruebas usa un esquema aleatorio. No migres ni arranques servidores. Pasa test y build por la cola.
   El lanzador antepone las reglas y usa el plugin oficial
   (`codex-companion.mjs task --write --cwd <worktree> --prompt-file PROMPT.md`), apaga el broker
   al terminar y deja en el recibo `PROMPT.md`, `codex_salida.log`, `RESULTADO.md`, `codex.diff` y `META.json`.
   Antes de lanzar borra el resultado anterior. El recibo solo copia y acredita un archivo escrito desde el inicio de la ejecución.
   Modelo siempre `gpt-6.3-astra` (D24). El esfuerzo sale de la línea `Complejidad:` del ENCARGO, que «comprobar»
   exige: baja→low (un archivo, sin diseño), media→medium (varios archivos, interfaces dadas),
   alta→high (diseño o integración con efectos), muy alta→xhigh (núcleo crítico o mucha incertidumbre).
   Sin MCP (D22): `.codex/config.toml` del repo los apaga todos (exige proyecto de confianza; un servidor de plugin
   se apaga con su `[plugins."…"]`; un MCP global nuevo pide aquí `enabled = false`, también en worktrees ya creados) y `lanzar` se niega si `codex mcp list --json` muestra alguno.
   Codex consulta projectmem con `pjm` desde el repo principal y manda las salidas grandes a `tmp_codex/salidas/`.
5. **Auditar** (Claude): leer RESULTADO y diff, ejecutar los tests en el worktree, revisar contra plan
   y spec. Escribir `REVISION.md` con veredicto `integrar la rama: SÍ|NO`, hallazgos P1/P2/P3 y la línea
   `Aprendido: [[página]] | Dnn | nada nuevo`, y un bloque `## Commit` (asunto y cuerpo). Lo aprendido se escribe en su
   página o en DECISIONES **después** de integrar: `integrar` exige main limpio.
   El lint rechaza un recibo con otros archivos (scripts incluidos) o sin esa línea.
   Si NO: `preparar <TARJETA>B <mismo-slug>` reutiliza worktree y rama (se niega si son de otra tarjeta o hay cambios fuera de `tmp_codex/`, T59); el ENCARGO lleva los hallazgos.
6. **Integrar**: `node herramientas/codex.mjs integrar <TARJETA>… [--autor-claude <rutas>]` comitea cada tarjeta con
   su trailer, rebasa en cadena, verifica una vez la punta, exige el 85 % por archivo puntuable, avanza `main` y cierra. A mano solo tras un fallo de git o de D21
   (nunca de la puerta por archivo), y también con el 85 % de cada archivo antes de `merge --ff-only` y `cerrar`.
   Un lote solo web puede carecer de `mutation.json` del núcleo. Stryker web queda para H05.
   La limpieza de main excluye los recibos. `.projectmem/summary.md` no se versiona.
Pararlo: `node <companion> cancel <id>` (ids con `node herramientas/codex.mjs estado`), no matar el Bash.
Véanse [[codex-broker-vivo]], [[auditoria-cruzada]] (D33) y [[trampas-encargos]].
