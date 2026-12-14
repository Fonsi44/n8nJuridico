# P1-SSO · Vínculo institucional local

integrar la rama: NO
verificado: SÍ (118/118 focales y 630/630 web ordinarias, dos rechazos técnicos adicionales fallan en PostgreSQL 17)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Un P2 bloqueante. Sin P1 ni P3 nuevos reproducidos. Devolver las cinco rutas acumuladas a P1-SSOB.
La migración 029 está libre en el corte, pendiente de confirmar al integrar. Sin aplicar a la base del proyecto.
Este paso sigue limitado al vínculo local. No habilita acceso institucional, sesiones ni proveedores externos.

- META indica salida 0, RESULTADO presente y ejecutor cerrado. Cotejé los cinco archivos del worktree
  `codex/sso-vinculo` en `f224bb5` contra el parche SHA-256
  `e4646ed2391fa2b4be1fcc4ecf49b31f12484a762537d9627fcb35b6ceece9f8`.
- `d32_sso_encargo` comprobó el encargo de huella
  `470ec0f9e90fbefb67ecc778f41ab667894e856eccc3f8eb286b4454842436b6`.
  `d32_sso_resultado` detectó la discrepancia y la reprodujo en memoria con firma efímera y
  cliente sintético. Repetí la prueba con PostgreSQL 17 desechable y el código de A.

## P2 · Se confirma una operación que dejó el intento sin consumir

En `web/lib/cuenta/sso.ts:108-130`, si el intento faltaba al bloquear, corresponde devolver
`false`. Cuando ya se comprobó su existencia con `FOR UPDATE`, un borrado condicionado que
no devuelve fila deja la operación incompleta. La línea 130 lo convierte en rechazo ordinario.
Contradice los puntos 6 y 7 del encargo. La misma anomalía en creación y revocación sí produce
el error técnico neutro. `web/pruebas/cuenta-sso.test.ts:869-881` exige hoy el rechazo ordinario.

Repetí en una copia temporal de la prueba, con dos casos que usan sus funciones reales de siembra,
firma y disparador. Conservo `tmp_codex/salidas/coord-sso-aislado-1/{extra.ts,sonda.ts,borrado.log}`
en el worktree. Ejecuté por la cola `env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/<copia>.test.ts`.
Salida 1, 25 aprobadas y dos fallidas. Tras el bloqueo el disparador de prueba omitió el borrado.

| Prueba local | Resultado obtenido | Intentos pendientes | Comprobación válida después de retirar el disparador |
| --- | --- | ---: | --- |
| Firma válida | false | 1 | true |
| Entrada nula | false | 1 | true |

B debe exigir el error técnico neutro sin causa en ambos casos y revertir antes de comunicarlo.
Comprobar el consumo único al retirar el disparador. Sin anomalía, una prueba local inválida
consume el intento y responde `false`. Conservar rechazos ajenos, concurrencia, bloqueos y relojes.
Los fallos diferidos de COMMIT ensayados demuestran reversión de la transacción rechazada.
Una pérdida de conexión al confirmar puede dejar el desenlace sin conocer.

## Controles de coordinación

El lanzador aislado ofreció una conexión BOE de sustitución. Ocho casos de consulta fallaron por
SASL para el autor. Repetí las órdenes del encargo en el entorno web ordinario. Las siete suites
focales dieron 118/118 y la general 630/630 en 56 archivos. Tipos, lint y compilación terminaron
con salida 0. Sin esquemas nuevos. Registros en `tmp_codex/salidas/coord-sso-web-1/`.

Repetí por separado la mutación de ambas fuentes en PostgreSQL temporal. Cotejé bytes y ubicaciones.
La primera pasada de SSO dejó 14 agotados y cuatro esquemas solo en su instancia desechable, ya retirada.
Con `--timeoutMS 15000 --concurrency 3` los 14 se resolvieron en diez supervivientes y cuatro eliminados.
La segunda instancia acabó con cero esquemas y también se retiró. Ambos resultados finales coinciden
con `oidc3.json` y `sso3.json` del autor, sin agotados ni casos sin cobertura.

- OIDC, 95/98 (96,94 %), tres supervivientes y 31 errores de compilación. Los 12, 96 y 126
  se solapan con el uso de verificación, las validaciones de campos o la normalización pública.
- SSO, 122/133 (91,73 %), once supervivientes y 48 errores de compilación. Los 15, 73 y 154
  afectan a rechazos tempranos. Comprobar especialmente el 73 al separar ausencia y omisión.
  Los 42, 43 y 51 se solapan con los controles de forma y longitud. Los 93, 95, 96, 98 y 100
  dejan sin distinguir igualdades temporales o retrocesos de reloj en la decisión final.

Aprendido: [[ganchos]]

## Commit

feat(cuenta): P1-SSO, comprobar vínculos institucionales locales de un solo uso

Propuesta retenida hasta corregir la escritura omitida y repetir los controles en P1-SSOB.
