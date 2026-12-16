# G-MFA-UI-RECUPERACIOND — Conservar el rechazo recuperable y el retorno en frío durante una pausa

Complejidad: muy alta (vigencia de una apertura, respuestas concurrentes y retirada de secretos)
Carril: E
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0130 P1 y #0131 P2 del Plan 3, docs/superpowers/plans/2026-12-12-motor-expedientes.md:82–112 y docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240–245. Lee D7, D27, D35, docs/conocimiento/paginas/trampas-encargos.md y ENCARGO.md, RESULTADO.md y REVISION.md de docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACIONC/. Rige el corpus acumulado de C. La revisión de C fue NO. La observación P3 sobre Equipo no se confirmó por interacción ordinaria. No amplíes alcance a ella, QR ni al cambio de reloj de RECORRIDOS.

En tu árbol nuevo verifica el SHA256 d283d53ad5d20c96cf71aa57aaceafd6e84b9c00a0fa688cae8e5e61ff379cf2 de `docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACIONC/codex.diff`. Usa `git apply --check docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACIONC/codex.diff` y luego `git apply docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACIONC/codex.diff`. Aplica una sola vez C, que ya contiene A y B. Conserva idénticos a C Equipo, su prueba y cuenta.spec.ts. Limita la reparación incremental a SegundoFactor y su prueba, menos de mil líneas.

## Lo que hay que hacer

1. Empieza por el rojo de ambos defectos en cuenta-mfa-ui.test.tsx. Usa promesas controladas, StrictMode, Activity y Suspense. Compara respuesta visible, respuesta en pausa con vuelta a la misma apertura y respuesta tras volver. Repite el ciclo de visibilidad. Cuenta peticiones, avisos y continuaciones. En Suspense distingue el contenido oculto del visible. No extraigas ni imprimas secretos.
2. En SegundoFactor.tsx:492–522 separa vigencia de la apertura y del controlador, clasificación de la respuesta y efectos visibles. Revalida tras cada espera y justo antes de entregar efectos pendientes, también al reanudar. Una pausa reversible por sí sola no invalida. Si hay que diferir un efecto, guarda solo la intención y la identidad necesaria para consumirla una vez. No retengas cuerpos, códigos, claves, referencias a nodos retirados ni callbacks de una apertura anterior.
3. #0130. En confirmar, recuperar, regenerar y reinscribir, el rechazo directo sin redirección 400, 401, 403 o 429 conserva al reanudar el formulario y el mensaje correspondiente de la rama visible con posibilidad de reintento explícito. Sin segundo envío automático, navegación, entrega de acceso o regeneración espuria. Verifica un reintento deliberado con una petición nueva. Conserva sinConfirmacion y la incertidumbre de C para 503, redirecciones incluso a un rechazo, transporte ambiguo y 200 con cuerpo no verificable. Prueba pausa durante lectura del cuerpo. No conviertas una respuesta incierta en rechazo recuperable ni difieras una entrega secreta.
4. #0131. El 401 de preparar en frío sin alCancelar debe llevar a `"/mesa" + fragmentoAcceso` por router.replace una sola vez al volver a ser visible y vigente. Cero navegaciones en pausa. Un único POST de preparación. Con alCancelar conserva el manejo del diálogo sin navegación automática. Incluye la rama visible como control.
5. Invalida definitivamente con pagehide, desmontaje real, cierre o pérdida de open aunque se reponga en la misma tarea, y sustitución de apertura. Intercala cada caso aplicable antes de resolver y entre resolución y vuelta. Ni pageshow ni otra reconexión pueden restaurar campo, secreto, aviso, petición, continuación o navegación caducados. Preserva #0108, #0109, #0110 y #0122, la limpieza del Text original y la observación de montajes transitorios. Sin cambios de servidor, límites, capturas, controles ni migraciones.

## Comprobación previa

Parche comprobado sobre 25d81b3. Reconstruí en memoria el TSX de C y ejecuté la sonda rc2-pausas de coordinación con Activity. Con cada rechazo directo hubo dos POST en total. Visible conservó campo sin incertidumbre, en pausa desapareció y apareció el aviso de regeneración. Con 503 hubo incertidumbre en ambos órdenes. Con 401 en frío hubo una preparación en ambos, una navegación visible y cero tras pausa. Suspense consta en D32. No dependas de archivos temporales de otro árbol.

## Archivos que puedes tocar

- `web/componentes/cuenta/Equipo.tsx`
- `web/componentes/cuenta/SegundoFactor.tsx`
- `web/pruebas/cuenta-equipo-mfa.test.tsx`
- `web/pruebas/cuenta-mfa-ui.test.tsx`
- `web/recorridos/cuenta.spec.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Órdenes en serie, cola compartida incluso tras reintentos. Para Node y pnpm antepón `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0`. Para Git conserva el repositorio real. Postgres del proyecto en esquemas temporales propios. Sin abrir puertos. No habilites captura, vídeo, traza ni volcado del árbol en error. Solo coordinación ejecuta el navegador.

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx`
- `node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx`
- `pnpm -C web exec playwright test cuenta.spec.ts --list`, `pnpm -C web exec playwright test --list`, `git diff --check`

## Aceptación

Ambos rojos y matriz verde sin pérdida de controles, ≥ 85 % de mutación por fuente sin contar agotados como eliminados. Coteja source con los bytes finales y conserva informes separados. Documenta por separado los pendientes de coordinación para base efímera, pausas, entrada en frío, diálogos, control nativo y recorridos completos de C. Sin datos sensibles en pruebas, registros ni informes.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
