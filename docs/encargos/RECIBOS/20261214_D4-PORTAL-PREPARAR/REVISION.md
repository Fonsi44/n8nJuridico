# D4-PORTAL-PREPARAR · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (base 1081819, 33/33 focales y 500/500 web, 90/90 en el servicio y 5/5 en la ruta. Dos esperas de bloqueo observadas en Postgres)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance del dictamen

Plan 6, fase 4. Solo se acepta la preparación privada por el creador del asunto, con expedientes
sintéticos de demostración. La confirmación del formulario de entrada autoriza esta operación local.
D4-PORTAL, la EIPD propia, la identidad del receptor y la aprobación ligada al contenido final siguen
pendientes. La API no distingue por sí sola una entrada real de una sintética. Se mantiene la
prohibición de datos de terceros. No hay enlace de cliente ni emisión o canje de acceso, publicación,
envío de documentos o recepción. La ficha de riesgos técnicos no resuelve cuestiones jurídicas.

- META indica salida 0, RESULTADO presente y cierre del ejecutor. Cinco altas, todas previstas.
  El índice de `codex/portal-preparar` coincide con el diff del recibo, SHA-256
  `05f0a4ab2cdadb09bc7a058845c4d70bdaaf2e70974ca2948338bdd74fbaaba7`.
  La última migración de main en `af2defc` era 027. Se reserva la comprobación final antes de integrar.
- `d32_portal_nuevo_lanzar` revisó el encargo corregido, SHA-256
  `88c21df545e1de8fb269d79018f5d70a5d89f3a698dbed9d8fa2cb9339ab001e`.
  Otra sesión sin contexto, `d32_portal_resultado`, contrastó entrega, plan, diseño, migración,
  código y pruebas. Verificó en memoria 3 acciones, 6 fechas inválidas, 21 entradas rechazadas y
  24 combinaciones de estado. Coincidimos en el dictamen limitado a la preparación privada.

## Autorización, integridad y alcance

- `web/lib/expedientes/permisos.ts:11-48` obtiene la pertenencia y bloquea la fila del expediente.
  En `web/lib/despacho/portal.ts:137-168,230-244` el creador aún autorizado pasa después al control
  de alcance y de documento dentro de la misma transacción. Expediente, despacho y autor delimitan
  preparación, reintento y cancelación. Las FK compuestas de `028_c_portal.sql` y la selección
  de documento con bloqueo de lectura impiden cruzar asuntos. Se mantiene el 404 para lo ajeno.
- `portal.ts:63-120,173-227` no genera clave al leer. Comprueba diez orígenes de datos protegidos
  antes de crearla. La subclave de portal y los metadatos autenticados ligan el detalle al asunto,
  autor, operación, acceso, documento y vencimiento. Actividad genérica y cambio se confirman juntos.
  El detalle descifrado se valida y se contrasta con el documento. Se probaron falta de clave,
  mezcla de sobres, repetición y reversión. Las respuestas HTTP son privadas y sin caché.
- `docs/evidencia/d4-portal-eipd-tecnica.md:34-50,66-78` identifica datos relacionables visibles,
  fechas fuera de la autenticación, clave local en la misma base, actividad que pueden ver otros
  miembros, límites y decisiones pendientes. Ni la custodia independiente ni la rotación se acreditan.

## Repetición por coordinación

- Con la cola oficial y el entorno de verificación, `pnpm -C web test pruebas/despacho-portal.test.ts pruebas/migraciones.test.ts pruebas/despacho-horas.test.ts`
  dio 33/33 y la suite de web 500/500 en 52 archivos. `typecheck`, `lint`, `build`,
  `git diff --cached --check` y la mutación del encargo dieron 0. No hay pantalla o página en el
  parche. El inicio de sesión no se probó en navegador para esta ruta. Las pruebas sustituyen
  la cuenta de sesión y sí usan Postgres, almacén local y PDF sintético.
- La entrega conservó un timeout en la línea 66. En `lib/despacho/portal.ts` registró 89 eliminados
  de 90 si se penaliza ese tiempo (98,89 %). Mi repetición eliminó los 90, sin tiempos,
  supervivientes ni falta de cobertura. Hubo 72 errores de compilación y dos de ejecución al
  sustituir los discriminantes de Zod en 22 y 29, sin crédito. En `app/api/expedientes/[id]/portal/route.ts`
  ambos informes dan 5/5 eliminados y 16 descartados por compilación. Las fuentes coinciden
  byte por byte con los informes SHA-256
  `306baa93d29204a0c2efa00ca124256fba8b61da3c9629f5d953e48c47ee8c6d` y
  `ca6fd6242b5cef8b612a5f6b6c2968192e3176eb37275c6d088b7513361b06a2`.
- Registros en `tmp_codex/salidas/coord-web.MC1pX5` del worktree. El catálogo pasó de 51 a
  53 esquemas temporales mientras había trabajos simultáneos. Ninguno de los dos añadidos
  correspondía a los nombres observados en el almacén de esta prueba. Al repetir el censo
  quedaban 51 y ninguno de esos dos.

## Observación y prueba adicional

La prueba de `web/pruebas/despacho-portal.test.ts:461-480` comprueba la respuesta 409 sin acreditar
por sí sola que la segunda transacción llegó a esperar. En una copia del índice con esquema aleatorio,
repetí el reintento con dos operaciones previas sin confirmar, cambio de acceso y baja del miembro.
La primera sonda con `pg_stat_activity` solo vio una de las dos esperas. La repetición con
`pg_locks` exigió una espera efectiva sobre la transacción retenida antes de soltarla.

```sql
SELECT EXISTS (
  SELECT 1 FROM pg_locks WHERE NOT granted AND locktype='transactionid'
  AND pg_backend_pid()=ANY(pg_blocking_pids(pid))
);
```

Pasaron los dos casos con 409 y 404 respectivamente. Una sola preparación sin cancelar y dos
actividades, incluida la creación del asunto. Tras actualizar el alcance, el reintento seguía en
conflicto y sí se pudo cancelar. La lectura tras la baja devolvió 404. La sonda fue adicional al
parche y se ejecutó en una copia desechable con Vitest y la cola oficial. Se excluyeron los otros
22 casos en esta repetición focal. Sin hallazgos bloqueantes dentro del alcance.

Aprendido: nada nuevo

## Commit

feat(despacho): D4-PORTAL-PREPARAR, guardar y cancelar preparaciones privadas por asunto

El creador conserva el detalle cifrado y confirma el vencimiento. No se emiten enlaces.
La actividad es genérica y se registra en la misma transacción. EIPD propia pendiente.
Vitest 33/33 y 500/500. La mutación por fuente supera el 85 % sin tiempos agotados.
