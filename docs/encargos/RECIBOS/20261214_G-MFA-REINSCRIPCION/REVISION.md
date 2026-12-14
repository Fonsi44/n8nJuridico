# G-MFA-REINSCRIPCION · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (codex/mfa-reinscripcion sobre 48d4f23, 72/72 focales, 439/439 de web y tres archivos por encima del 85 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance e independencia

- Antes de lanzar, revisión sin contexto de `d32_reinscripcion_lanzar` sobre el encargo de SHA-256
  `00f71123fbe9d282333e740988ac1c0e0fc6053ac9956dd511579144f24ddbb7`.
  Antes de integrar, una sesión nueva, `d32_reinscripcion_resultado`, contrastó el resultado con
  el plan 3, especificación, contrato, código y evidencias y dio dictamen favorable.
- META indica resultado presente, salida 0 y bróker cerrado. Los cuatro archivos del índice coinciden
  con `codex.diff` (SHA-256 `d67c549a2a7eb781102ad31aaab9f88d646812fd809367eb88e945b9f1329172`).
  Solo se modifican los dos módulos de cuenta y sus pruebas. La ruta existente ya delega las acciones.
  Sin cambios de migración, cookies, interfaz ni permisos. Sin diferencias en web entre la base y 5b4f68d.

## Contrato y pruebas

- `web/lib/cuenta/mfa.ts:137-161,177-214,237-262` separa la regeneración de los dos pasos de la
  reinscripción. Regenerar conserva el factor y las demás sesiones. Al iniciar una sustitución se
  consume la prueba y se conserva el factor anterior. Solo al confirmar la nueva semilla se renuevan
  el factor y el lote y se revocan las sesiones anteriores. `recuperacion.ts:23-30` sustituye solo
  el lote de la cuenta en la transacción existente. `sesion.ts:46-60` publica la sesión tras el commit.
- Revisé los casos de `cuenta-recuperacion.test.ts:595-675,687-1014` y `cuenta-mfa.test.ts`.
  Se prueban las dos vías, contadores, origen, autorización, repetición, caducidad, abandono, concurrencia
  y reversión. Se conserva el rechazo de la gestión de varias membresías. No se aflojan los casos previos.
  La comprobación de cero llamadas se mantiene con limpieza del espía en `finally`.
- Descarté el primer intento de coordinación `coord-web.oBW4Dp`. Por un error en mi preparación,
  Vitest y Stryker recibieron selectores literales sin archivos y el censo inicial fue inválido.
  Repetí desde cero las seis órdenes de Tests en `tmp_codex/salidas/coord-web.0wD8Bb`, todas con salida 0.
  Focal 72/72 (tres archivos), suite 439/439 (50), tipos, lint, compilación y mutación. El censo de
  esquemas de prueba antes y después coincide byte a byte (41 nombres). Retirado el entorno temporal.
  Esta tarjeta de servidor carece de pantallas. Los recorridos de la interfaz corresponden al encargo posterior.

## Mutación

| Fuente de web | Entrega sin tiempos | Entrega incluyendo agotados solo en el divisor | Repetición sin agotados |
| --- | ---: | ---: | ---: |
| `lib/cuenta/mfa.ts` | 114/117 | 114/120 (95,00 %) | 115/120 (95,83 %) |
| `lib/cuenta/recuperacion.ts` | 64/64 | 64/67 (95,52 %) | 64/67 (95,52 %) |
| `app/api/cuenta/mfa/route.ts` | 7/7 | 7/7 (100 %) | 7/7 (100 %) |

- Las fuentes de ambos informes son idénticas a las del parche. Se excluyen 111 errores de compilación.
  Cero eliminados por espera de Vitest. SHA-256 de la entrega
  `3b19eef5f70a7fa7ee0382b596665f515640e1bc48c334175e392ee196e5d8de` y de la repetición
  `4cfc58eff23da65fe77064e07893cd393344b8a3c90b4d5488e66cf48e5cb4ba`.
- Supervivientes de `mfa.ts` en líneas preexistentes. El 60 (57) sigue rechazando la configuración
  ausente y el 75 (63) cambia un mensaje interno sin alterar el 503 público. El literal 73 (61) queda
  sin cobertura. El 77 (68) deja pendiente acreditar aisladamente el bloqueo de la fila. El 95 (94)
  añade una consulta sin sesión anterior y sin fila afectada, diferencia no observada por la prueba.
- En `recuperacion.ts` los mutantes 267 (72), 272 y 275 (80) señalan falta de pruebas que distingan
  los dos controles de pertenencia cuando cambia el conjunto de miembros entre lecturas. El caso
  de otra membresía ya tiene prueba, pero no cubre todos esos órdenes. No se declaran equivalentes.
  Esas líneas son anteriores a la entrega. Estos tres y los dos de 68 y 94 agotaron el tiempo en la
  primera pasada. El sexto agotado (100, línea 97) resultó eliminado en la repetición.

## Hallazgos

Sin fallos nuevos reproducidos en el alcance del encargo. Registrar las carencias de prueba anteriores
para el trabajo de varias membresías y deuda web. Sigue pendiente G-MFA-UI-RECUPERACION.

Aprendido: [[trampas-encargos]]

## Commit

feat(cuenta): G-MFA-REINSCRIPCION, renovar códigos y confirmar el cambio del segundo factor

La prueba de recuperación se consume al iniciar la sustitución. La sesión nueva solo se emite
tras confirmar el factor. Regenerar los códigos conserva las demás sesiones y el factor actual.
Vitest 72/72 y 439/439. Las tres fuentes superan el 85 % sin tiempos agotados.
