# G-BARRIDO · Revisión de coordinación de #0056

integrar la rama: SÍ
verificado: SÍ (4704391, regresión 1/1, motor 246/246, producto 1707 y 1 omitida, 6/6 en tres pares de procesos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance y dictamen

- Sin hallazgos bloqueantes P1, P2 o P3. Es una reparación del aislamiento de pruebas de G-AISLAMIENTO
  (plan 3, líneas 47–56, diseño §7). Solo cambian `tests/expediente/bd/entorno.ts` y su nueva prueba
  `entorno.db.test.ts`. El índice del worktree coincide por bytes con `codex.diff`, SHA-256
  `0f7d255b7f96b34e15863d9331801ce5ce2561ce9c41d265944ce8e7905a78ed`.
  META confirma salida 0, RESULTADO presente y cierre del ejecutor. No hay fuentes puntuables para Stryker.
- Antes de lanzar, `d32_barrido` validó el encargo de huella
  `1546d3b8e0d0b30abe63a200c49a421833664588b027faca19ff1bd589d4004e`.
  Tras la entrega, `d32_barrido_resultado` revisó el parche, los dos rojos y los cierres. Ambas
  revisiones se hicieron en sesiones independientes sin el contexto de coordinación.
- En `entorno.ts:89-96` el cliente de mantenimiento toma la misma clave de sesión en /postgres
  para todos los archivos. La enumeración y los borrados de las líneas 30–47 se ejecutan dentro
  del candado y el finally lo libera antes de crear cada base. Se conservan el filtro de antigüedad,
  la comprobación de actividad y el cierre. La salida excepcional se revisó en código.
- En `entorno.db.test.ts:45-90` el control siembra dos roles sin acceso y verifica dos PID propios
  esperando la misma clave con los roles presentes. Suelta el control antes de esperar los dos
  resultados y comprueba la desaparición de los roles, las dos bases utilizables y el desbloqueo
  antes de cerrar. Los finales recogen también los arranques parcialmente exitosos y verifican
  por nombre la limpieza. Los tiempos de espera y las variables de entorno se acotan a la prueba.

## Evidencia reproducible y límites

- Los dos rojos de Vitest del ejecutor mostraron `[null]` en lugar de `[false, false]`. Acreditan
  la ausencia de espera. El fallo previo de catálogo por el OID 35185883 está en la segunda
  integración del portal. No se volvió a observar ese error ni se inyectó un fallo de catálogo.
- Repetí desde el worktree las dos órdenes de `## Tests` con `GIT_DIR=/nonexistent` y
  `node herramientas/verificar.mjs producto pnpm test`. Pasaron 1/1 y 246/246 en cinco archivos.
  Repetí `pnpm verificar --sin-mutantes`, rc 0, 81 archivos, 1707 aprobadas y una omitida.
  El ejecutor obtuvo 1704 aprobadas y cuatro omitidas. Las dos ejecuciones suman 1708 casos
  cada una. Ninguna omitió la regresión. `git diff --cached --check` dio 0.
- En un turno exclusivo hice tres rondas de dos procesos simultáneos de `pnpm test
  tests/expediente/bd/entorno.db.test.ts` bajo el mismo verificador temporal. Seis salidas 0.
  En Postgres 17, censo idéntico antes y después, cero bases, roles, sesiones del motor y
  candados del par (185273099, 56). Se conservó una base verif previa. Registros locales
  en `tmp_codex/salidas/coord-0056/` del principal, incluidas las salidas doble-1-a a doble-3-b.
- Mientras se editaban herramientas en otra sesión, en el principal pasaron 300/306
  (tres avisos de projectmem en advisor, dos fixtures sin reloj y una espera de ticket).
  La base limpia 4704391 dio 302/302. Repetí `node --test herramientas/lib/*.test.mjs`
  en una copia limpia de 35e587e con 306/306. No se cambió ninguna herramienta ni control.
- El barrido interviene al siguiente arranque, solo sobre temporales de más de una hora sin
  sesiones activas. Una parada brusca aún puede dejar restos hasta el siguiente barrido.

Aprendido: [[trampas-encargos]]

## Commit

fix(pruebas): G-BARRIDO, serializar la limpieza de roles caducados del motor (#0056)

Dos archivos podían borrar el mismo rol del clúster. Proteger todo el barrido con un candado
de sesión en la base de mantenimiento y liberarlo antes de crear los entornos. Una prueba
siembra dos roles caducados, observa ambos arranques en espera y verifica el cierre.
