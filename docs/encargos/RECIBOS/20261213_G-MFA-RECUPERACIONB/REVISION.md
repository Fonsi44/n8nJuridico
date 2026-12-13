# G-MFA-RECUPERACIONB · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-mfa-recuperacion-b`, RESULTADO y pruebas leídas)

## Criterios fijados antes del resultado y comprobación

- `resultado_md: true`. Los archivos nuevos del diff reaplicado están en el índice (`recuperacion.ts`, la ruta de
  restablecer, la migración y su prueba).
- Suite web completa a 0 (`GIT_DIR=/nonexistent … pnpm -C web test`, RESULTADO:238).
- Prueba dedicada de la fila del límite (`cuenta-mfa.test.ts:562-610`): con una fila de solo contador
  (`semilla_cifrada` nula) y un código plantado, `usarCodigoRecuperacion` devuelve false, `recuperar` responde 401,
  suma un fallo y no consume el código, y no se abre sesión.
- Mutación sin contar tiempos agotados: `recuperacion.ts` 95,38 %, `mfa.ts` 94,39 % y la ruta 100 %.
- Orden de respuestas del restablecimiento probado: 401, 403 de origen, 400, 403 propio con su mensaje y el resto.

## Cambios del coordinador al integrar

- La migración pasa de `025_e_mfa_recuperacion.sql` a `026_e_mfa_recuperacion.sql`: D3-HORAS integró antes la 025.

## Hallazgos

- P3: hasta G-MFA-UI-RECUPERACION, el alta descarta los códigos en la interfaz; añadir «regenerar códigos» a esa tarjeta.

Aprendido: nada nuevo

## Commit

feat(cuenta): G-MFA-RECUPERACION, códigos de recuperación de un solo uso y restablecimiento por el titular

Por qué: decisión del propietario: recuperación con 10 códigos guardados como huella y restablecimiento por el titular
del despacho, registrado en la actividad.
Qué: migración 026 con codigos_recuperacion_mfa; diez códigos de 80 bits en el alta, consumo atómico que cuenta para
el límite de fallos; POST /api/cuenta/mfa/restablecer solo para el titular, con 404 para lo ajeno, 403 neutro con otra
membresía y 403 propio; la fila del límite no cuenta como factor.
Prueba: suite web a 0; mutación 95,38 % (recuperacion.ts), 94,39 % (mfa.ts) y 100 % (ruta) sin tiempos agotados.
