---
titulo: Encargos a Codex (ciclo completo)
fuentes: [AGENTS.md, herramientas/codex.mjs, herramientas/lib/codex.mjs, herramientas/lib/mutacion-web.mjs, web/stryker.config.json, herramientas/carriles.json, herramientas/lib/verificar.mjs, .codex/config.toml, docs/encargos/PLANTILLA_ENCARGO.md, /Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/encargar_codex_aux/plantilla_encargo.md]
actualizado: 2026-12-13
---

Codex implementa sin consultar a Claude (D11). Claude prepara, audita e integra (D7) con las skills
`encargo-codex` e `integrar-encargo`. Codex enumera las que aplica en «## Skills usadas» de RESULTADO.md (D23).

- Núcleo en Postgres Docker temporal (127.0.0.1:5433). Por la cola, `pnpm verificar --sin-mutantes`
  y `pnpm mutar --mutate <rutas>` del encargo. Stryker global en CI semanal ([[calidad]]).
  El pre-push separa huellas de núcleo y web. Al reutilizarlas muestra el OID y repite los controles del repo.
  Si faltan puntuaciones del núcleo, `integrar` usa `--forzar-producto`.
- Suite, Stryker y `verificar` comparten cola (`--exclusivo` para turno único). Los hijos heredan el cupo,
  mínimo entre 85 % de núcleos menos reservas, CPU libre y memoria libre (1024 MB/proceso), con margen del 15 %.
- La tanda agrupa, `depende` ordena y el lint comprueba la tabla (`node herramientas/tarjetas.mjs siguientes|comprobar|tabla`).
1. **Preparar** tras comitear en HEAD: `node herramientas/codex.mjs preparar T01-ESQUELETO esqueleto` crea el worktree
   `../n8nJuridico-trabajo/esqueleto` (rama `codex/esqueleto`; los anteriores al 14/12 siguen en `../n8nJuridico-wt-<slug>`) y el recibo con `ENCARGO.md` desde la plantilla.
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
   Muta por la cola con `pnpm -C web mutar --mutate <rutas>` (relativas a web/, separadas por comas).
   El lanzador antepone las reglas, usa `codex-companion.mjs task --write --cwd <worktree> --prompt-file PROMPT.md`, apaga el broker
   al terminar y deja en el recibo `PROMPT.md`, `codex_salida.log`, `RESULTADO.md`, `codex.diff` y `META.json`.
   Borra el resultado previo y solo acredita el escrito durante la ejecución. Modelo y esfuerzo por complejidad (D24).
   `Complejidad:` obligatoria, baja→low (un archivo), media→medium (varios, interfaces dadas),
   alta→high (diseño o integración), muy alta→high, xhigh hasta el 14/12 (núcleo crítico).
   Sin MCP (D22). `lanzar` rechaza activos en `codex mcp list --json`. En `.codex/config.toml` de cada
   worktree de confianza usa `enabled = false` para cada MCP global y su `[plugins."…"]` si procede.
   Codex consulta projectmem con `pjm` desde el repo principal y manda las salidas grandes a `tmp_codex/salidas/`.
5. **Auditar** (Claude): leer RESULTADO y diff, ejecutar los tests en el worktree, revisar contra plan
   y spec. Escribir `REVISION.md` con veredicto `integrar la rama: SÍ|NO`, hallazgos P1/P2/P3 y la línea
   `Aprendido: [[página]] | Dnn | nada nuevo`, y un bloque `## Commit` (asunto y cuerpo). Lo aprendido se escribe en su
   página o en DECISIONES **después** de integrar. Se exige main limpio salvo recibos. `.projectmem/summary.md` no se versiona.
   El lint rechaza un recibo con otros archivos (scripts incluidos) o sin esa línea.
   Si NO: `preparar <TARJETA>B <mismo-slug>` reutiliza worktree y rama (se niega si son de otra tarjeta o hay cambios fuera de `tmp_codex/`, T59); el ENCARGO lleva los hallazgos.
6. **Integrar**: `node herramientas/codex.mjs integrar <TARJETA>… [--autor-claude <rutas>]` comitea cada tarjeta con
   su trailer, rebasa en cadena, verifica una vez la punta, exige el 85 % por archivo puntuable, avanza `main` y cierra. A mano solo tras un fallo de git o de D21
   (nunca de la puerta por archivo), y también con el 85 % de cada archivo antes de `merge --ff-only` y `cerrar`.
   Ambos `stryker.config.json` los reserva coordinación. Lotes mixtos pasan ambas puertas. Solo web admite omitir el informe del núcleo.
   `node herramientas/codex.mjs puntuar-web web/<ruta>…` evalúa HEAD con la misma caché por huella web (incluye pruebas y configuración).
   Decide `web/reports/mutation/mutation.json`. Si falta una ruta puntuable o baja del 85 %, se bloquea el lote.
Pararlo: `node <companion> cancel <id>` (ids con `node herramientas/codex.mjs estado`), no matar el Bash.
Véanse [[codex-broker-vivo]], [[auditoria-cruzada]] (D33) y [[trampas-encargos]].
