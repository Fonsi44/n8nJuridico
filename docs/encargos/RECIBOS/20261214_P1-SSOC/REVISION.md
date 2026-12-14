# P1-SSOC · Vínculo local, intento único y revocación en presencia de otras escrituras

integrar la rama: SÍ
verificado: SÍ (158/158 focal, 779/779 web, 18/18 cruces adicionales y mutación repetida por archivo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y alcance

Sin P1, P2 ni P3 reproducidos en el acumulado de las cinco altas. C corrige los interbloqueos de
#0075, #0076 y #0077. B ya había corregido la omisión del borrado del intento. P1-SSO sigue
abierta para el flujo completo, MFA y la gestión de sesiones. Esta parte carece de pantallas,
rutas y proveedor externo. No inicia una sesión de usuario. PENDIENTE DEL PROPIETARIO decidir
la configuración externa y cualquier gasto.

- `d32_ssoc_encargo` pidió incluir las dependencias de expedientes tras encontrar el segundo
  tipo de cruce. Reproduje también los de asignaciones y selecciones. Tras ampliar el alcance
  de las pruebas, aprobó el encargo de SHA-256
  `e878cacef7c516f215c1a693da4e2bb47526976a361406e9d926f7512909a3db`.
  `d32_ssoc_resultado` revisó código, pruebas, registros y cobertura y aprobó la integración.
- META da rc 0, 777 s, resultado presente y ejecutor cerrado. Resultado cotejado por bytes.
  Base `8000620`, sin diferencias en web con `785a233`. El parche de las cinco altas coincide
  con el árbol de trabajo. SHA-256 `1b71c671d108f9dd48bd84adfa328afdd2f2a367588ce7e9ca2f9c1b0e83357b`.
  Solo cambian `sso.ts` y su prueba frente a B. Última migración del principal 028, 029 libre.

## Qué se comprobó

1. Confianza local y verificación de firma, emisor, audiencia, identificador de clave, reto y
   plazos en `web/lib/cuenta/oidc.ts:16-78,119-166`. El índice derivado vincula identidad y
   despacho. La migración solo conserva huellas y claves internas.
2. En `web/lib/cuenta/sso.ts:23-49,165-225` la búsqueda inicial propone claves. Se toma
   `FOR SHARE` del despacho antes que las cuentas. En cuentas, sesión y pertenencias,
   `FOR NO KEY UPDATE` conserva la exclusión ante cambios y admite las referencias de
   expedientes, asignaciones y selecciones. Vínculo e intentos mantienen `FOR UPDATE`.
   Tras las esperas se comprueban de nuevo autorización, vigencia y existencia del destino.
3. En las líneas 103-160 y 188-251, consumo único incluso con rechazo ordinario, plazo
   contrastado tras el borrado, reversión ante escritura omitida y error técnico neutro.
   La revocación distingue sesión perdida (401), destino ajeno o desaparecido (404) y
   escritura confirmada (204). Sigue siendo incierto el desenlace si se corta la conexión
   justo al confirmar. No se repite una operación en ese estado.

## Evidencia

- Autor sobre B, 10 fallos de 37 y después 14 de 42. Las nueve esperas directas se
  comprobaron por PID y modo. El orden inverso distinguió una fila libre de una bloqueada
  con NOWAIT. Los cuatro casos restantes comprueban la espera y la pérdida del destino o
  de la sesión. Sobre C, 42/42. Detalle y órdenes en RESULTADO.
- Coordinación había reproducido 16 interbloqueos de B en seis instancias desechables.
  Repetí sobre C las sondas con las utilidades de B y las esperas adaptadas al nuevo SQL,
  en PostgreSQL 17 aislado. Cuatro cruces con edición del despacho, tres con creación de
  expediente y dos con asignación y selección. Para esta última se ejercitó el SQL de
  selección bajo `conExpediente` sin invocar un proveedor. Dos pasadas con `-t coordinacion:`,
  9/9 cada una y 27 excluidas por el filtro. En ambas constan las nueve parejas de esperas
  por PID y los efectos posteriores. Contador de interbloqueos de 0 a 0. Evidencia local
  en `tmp_codex/salidas/coord-relevo/ssoc-cruce/arbol/tmp_codex/salidas/cruce-C/`.
  El resultado cubre esos órdenes y operaciones.
- En el worktree repetí `pnpm -C web test` con los siete archivos de la focal (158/158)
  y después todos (779/779), tipos, lint y build, rc 0. En base aislada, 44/44 al añadir
  dos controles propios de DELETE omitido. Con entrada válida y nula comprobé el error,
  la reversión de la marca y del borrado y un único consumo posterior. En ambos entornos
  se conservaron los censos inicial y final. Los 52 esquemas de prueba de la base compartida
  coinciden por nombre. La muestra intermedia de 53 del autor volvió a 52 al terminar la focal.
- Repetí Stryker por archivo en PostgreSQL desechable. Coinciden con los dos JSON de C la
  fuente por bytes y los 331 resultados por posición, mutador y sustitución, sin duplicados.
  OIDC 95/98 (96,94 %) y SSO 140/154 (90,91 %). Tres y catorce supervivientes, respectivamente.
  Cero agotados, sin cobertura o errores de ejecución. Fuera del denominador los 31 y 48
  errores de compilación. Los dos contenedores de coordinación fueron retirados.

Aprendido: [[trampas-encargos]]

## Commit

feat(cuenta): P1-SSOC, verificar y revocar vínculos SSO con intentos de un solo uso

Coordinar los bloqueos con la edición del despacho y las claves ajenas de expedientes.
Aplicar la migración web 029. Mantener el acceso con proveedor y MFA para la siguiente entrega.
