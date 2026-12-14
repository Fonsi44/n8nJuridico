# F4-PALANCASE · Trazabilidad de una réplica

integrar la rama: NO
verificado: SÍ (297 focales, 2.014 correctas y una omitida en la general, cuatro informes de mutación y fallo de atribución reproducido)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Retener `codex/gasto-replicas` para F4-PALANCASEB. D32 y coordinación coincidimos en el NO.
El saldo cuadra en el contraejemplo y la atribución es falsa. Esta señal no sirve todavía
para decidir si hay que detener la primera réplica de Sonnet. Sin medición de pago, gasto
real, cambio de modelo, adopción o autorización de una siguiente réplica.

### P2 · #0106, se certifica una lectura del redactor para una petición de plan

En `eval/run.ts:153,162-164` la etapa se elige antes de esperar a la cota de entrada. La
petición que recibe el proveedor puede cambiar. `eval/gasto.ts:281-287` contrasta el modelo
emitido y deja sin contrastar el sistema. Incumple los apartados 3, 8 y 10 del encargo.

En el worktree ejecuté `/bin/zsh -e "$d/etapa.sh"`, rc 1, con `d` igual a
`/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica`.
SHA-256 de la sonda `b23bd600b90e9c638739383e77edced1507cb519ef7db57d6f0eef5f7b509142`.
Usa el proveedor Anthropic, el libro PostgreSQL y el limitador reales con cliente y pool
en memoria. El cliente compara por igualdad el texto de sistema emitido. Para reproducir
el primer fallo se inicia la llamada y se cambia la petición antes de esperar su resultado.

```ts
const datos = { system: WRITER_SYSTEM, maxTokens: 4000, messages: [] }
const tarea = obs.intento(1, 1, () => llm.complete(datos))
datos.system = PLANNER_SYSTEM
datos.maxTokens = 2000
await tarea
```

Con el cambio del llamador y también con un contador inyectado que cambia la petición
durante el recuento, el cliente recibió planificación y máximo 2.000. El informe asignó
`redactor`, clave `[1,1,1,1]`, 4 µ€, `completo: true`, `lecturaRedactorSonnet: positiva`
y ninguna incidencia. El control estable recibió redacción y máximo 4.000. D32 reprodujo
además un sistema con sufijo desconocido que también se certificó. No observamos que los
llamadores actuales muten la petición. La reproducción es sintética.

Cotejar por intento la etapa y el sistema en la emisión efectiva. Ante discordancia,
conservar libro, cobro, reintentos, delegación y errores originales. La medición debe
declararse incompleta y la lectura indeterminada. Releer los argumentos al regresar del
cliente permitiría que una reversión del cambio ocultara la discrepancia.

### Observaciones de uso directo

- En `eval/gasto.ts:307-309` un llamador JavaScript puede pasar `MARCADOR_SINTETICO` a
  `incidencia` y la marca aparece literalmente en el informe. Exigir códigos cerrados
  también en ejecución. No vimos texto libre en las llamadas tipadas presentes.
- En `eval/gasto.ts:215-220,249`, dos `intento(1,1,...)` en la misma réplica producen dos
  claves iguales, total 8 µ€ y observación completa. El bucle actual suministra ordinales
  distintos. Distinguir colisiones de una segunda planificación legítima y del reinicio
  de ordinales en otra réplica. Ambos casos se ven en la misma sonda.

## Comprobaciones de coordinación

- Base `0fe8494da5b2be92e2a48205b574b9bac753823f`, seis rutas permitidas.
  `git diff --binary HEAD` coincide con el recibo
  `4c5f7cfcdbd1ac3a908eaef38cb02510a7773164bdb63455e2cb48726ad0f4f1`.
  Índice y árbol sin diferencias de contenido entre sí ni errores de espacios.
  META registra salida 0, 1.696 s, resultado y cierre del broker. Encargo
  `5f93fba23059c75f8251891a70cf9bd1375192117ce3dfe55c38f3c9d234dc92`.
- `/bin/zsh -e "$d/sonda.sh"` y `/bin/zsh -e "$d/429.sh"`, rc 0. Cinco cargos
  sintéticos de 55, 55, 3, 3 y 3 µ€ y dos proyecciones distintas en el libro.
  Secuencia 429, 200, 500, 200 con cuatro reservas, dos liberaciones, dos cargos de
  3 µ€ y detección `[true,false,false,false]`.
- Repetí la orden focal del encargo con `node herramientas/verificar.mjs producto env
  GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test` y sus siete rutas. Pasaron 297 de 297.
  `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, rc 0 en 87 archivos,
  2.014 correctas y una omitida de 2.015. El ejecutor informó 2.011 y cuatro omitidas
  de los adaptadores, una del llavero temporal y tres del trabajador aislado.
  La prueba de `trabajador-aislado.test.ts:60` se omite en Darwin por diseño.
- Repetí `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar
  --mutate` con `eval/gasto.ts`, `eval/run.ts:1-395`, `eval/run.ts:396-801` y
  `eval/cli.ts`. Las cuatro órdenes dieron 0 dentro del límite por orden.
  Cotejé los bytes de fuente y la clave de posición inicial, final, mutador y sustitución
  en los JSON. Sin duplicados ni diferencias de claves o estados frente a la entrega.
  D32 contrastó los inventarios del instrumentador. Los dos tramos de run suman 502 y
  623 claves disjuntas y cubren el archivo entero.

| Fuente | Eliminados | Sobreviven | Sin cubrir | Agotados | No compilan | Tasa sin agotados | Agotados solo en denominador |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| gasto.ts | 211 | 18 | 1 | 0 | 195 | 91,74 % | 91,74 % |
| run.ts | 605 | 75 | 4 | 5 | 436 | 88,45 % | 87,81 % |
| cli.ts | 70 | 8 | 1 | 0 | 47 | 88,61 % | 88,61 % |

Cero ignorados y errores de ejecución. Los cinco agotados corresponden a bucles en
`run.ts:614,779`. No cuentan como eliminados. Quedan ramas sin cubrir en `gasto.ts:299`,
`run.ts:121,126,253,435` y `cli.ts:55`. Las supervivencias incluyen controles de
atribución y defensas de conciliación. Superar el umbral por fuente no prueba que el
sistema emitido sea el que determinó la etapa. Se exige el contraejemplo en la reparación.

Aprendido: nada nuevo

## Commit

feat(eval): F4-PALANCASE, conciliar el gasto por etapa e intento de cada réplica

Propuesta retenida hasta resolver #0106 y los dos controles de uso directo.
