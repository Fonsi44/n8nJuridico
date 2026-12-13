# H08B-COMPROBAR-RUTAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-comprobar-rutas` sobre `main` en `380557c`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs`: 244/244; con `GIT_DIR=/nonexistent`: 244/244. `saber lint`: ok.
- Sonda de A11: `web/migraciones`, `web/lib/redaccion` y `web/pruebas` en E dan «es un directorio: lista archivos»;
  los archivos de control siguen «fuera del carril E (compartido)» y «(C)». `db/migrations/006_a_prueba.sql` pasa en A
  y no en B; `007_a_…` (salto de número) y `022_C_…` (mayúscula) se rechazan; `web/migraciones/022_c_tabla.sql` pasa
  en C.
- Regresión: `comprobarEncargo` sobre los ENCARGO de T63, T67, T68, H02, H04, H08, H08B, A10 y A11 da exactamente lo
  mismo antes y después (las auditorías siguen exentas).
- El migrador del núcleo (`src/cache/migrate.ts:8`) aplica por nombre ordenado los `.sql` no aplicados: admite
  `006_a_x.sql`. El de la web exige números seguidos (`web/lib/bd/migraciones.ts:11`), que la regla respeta.

## Hallazgos

- **P3 · Regla 8b reescrita fuera de alcance.** Para cumplir mi aceptación («`rg "solo lectura"` sin resultados»)
  cambió «solo lectura» por «únicamente para consulta» en la regla 8b del prompt. El criterio era erróneo, error mío:
  la frase ya estaba en 8b. El cambio no altera el sentido; se acepta y queda anotado.

Aprendido: [[encargos-codex]]

## Commit

H08-COMPROBAR-RUTAS: comprobar rechaza directorios y acepta la migración siguiente del propio carril

Por qué: auditoría D33 A11 (A11-3 y A11-4): comprobar aceptaba directorios como archivos y ningún carril podía crear
una migración, aunque el plan de ejecución lo prevé.
Qué: una entrada que es un directorio existente o acaba en «/» se rechaza; un archivo nuevo NNN_<carril>_<nombre>.sql
en db/migrations/ o web/migraciones/ se acepta si el carril es el del encargo en minúscula y NNN es el siguiente número
libre de una serie consecutiva; las auditorías siguen exentas; seis tests de H08 y uno de exención.
Prueba: node --test herramientas/lib/*.test.mjs 244/244 (también sin .git); sonda de A11 y regresión de comprobar
sobre nueve encargos sin cambios.
