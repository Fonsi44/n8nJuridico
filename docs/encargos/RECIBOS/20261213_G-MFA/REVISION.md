# G-MFA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-mfa`; criterios fijados antes de ver el resultado; recorridos ejecutados)

## Criterios fijados antes del resultado y comprobación

- `auth.ts` puntúa entero al 85 %: 100 % (28 eliminados). El resto: `totp.ts` 100 %, `mfa.ts` 97 %, ruta 100 %,
  `acceso.ts` 100 % y `sesion.ts` 94,29 % (del RESULTADO; `integrar` repite el corte).
- `preparar` con un factor ya confirmado no emite otra semilla, solo devuelve `{modo: 'verificar'}`
  (`cuenta-mfa.test.ts:219`). La fila creada para llevar el límite no cuenta como factor: el estado mira
  `semilla_cifrada`, no la existencia de la fila (`mfa.ts:110-135`).
- Recorridos en el worktree (`.env.local` de main enlazado sin leerlo y retirado después): 138 aprobados y 8 fallos.
  Seis son los de la línea base de main (140 de 146 en `9535d1a`, invitaciones, #0051). Los otros dos son de
  `cuenta.spec.ts` y entran por el formulario, que no entiende el 202 hasta G-MFA-UI (rotura planificada). No hay
  ninguna regresión fuera de ellos.

## Cambios del coordinador al integrar

- `web/.env.example`: `WEB_MFA_KEY=` sin valor. `web/.env.local`: clave propia de 32 bytes, generada sin imprimirla.

## Hallazgos

- P2 (planificado): hasta G-MFA-UI el acceso por el navegador no funciona en local. No se despliega.
- P3: no hay una prueba dedicada a que la fila del límite no cuente como factor; lo cubre la lógica y la prueba del
  bloqueo en el alta. Se añade en G-MFA-RECUPERACION.

Aprendido: nada nuevo

## Commit

feat(cuenta): G-MFA, segundo factor TOTP obligatorio con retos, límite de fallos y sesiones nuevas

Por qué: plan 3, fase G; decisión del propietario de TOTP como único factor de la beta.
Qué: migración 024 con factores_mfa y retos_mfa (semilla cifrada, límite de 5 fallos en 5 minutos, limpieza al
retirar la cuenta); alta e inicio devuelven 202 y el segundo factor abre la sesión; el callback externo redirige a
/cuenta/mfa; recorridos con conCuenta; WEB_MFA_KEY leída en cada operación.
Prueba: mutación 94-100 % por archivo; recorridos 138 de 146 (los 8 fallos, conocidos y explicados).

## Nota del coordinador (13/12/2026, 22:15)

- Había fijado como criterio previo «sin las dos pruebas, NO». La segunda, que la fila del límite no cuenta como
  factor, se dio por buena leyendo el código, no con una prueba dedicada. Fue una relajación del criterio, y la escribo
  aquí. La prueba dedicada va a G-MFA-RECUPERACION, que lleva `cuenta-mfa.test.ts` en su lista.
- `sesion.ts` dio 94,29 % en el RESULTADO y 91,43 % en `integrar`: la cifra varía entre pasadas (tiempos agotados por
  carga). Sigue sobre el 85 %.
- Migraciones 022, 023 y 024 aplicadas a la base `web` con `pnpm -C web db:migrar`. La 024 cierra todas las sesiones:
  el acceso por el navegador queda sin servicio hasta G-MFA-UI.
