# G-MFA-MULTI · Recuperación cuando la cuenta pertenece a varios despachos

integrar la rama: SÍ
verificado: SÍ (95/95 en tres archivos, 619/619 en web, tipos, lint, build y repetición con cero agotados)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance y dictamen

El parche añade pruebas de servidor y una guía. Sin P1 ni P2. Una precisión documental
menor de D32 se incorpora en la línea 43 de la guía. Cada uno de los tres archivos focales
prepara su esquema. La suite contiene también pruebas puras. El recuento de la guía
corresponde a la ejecución del autor. Sin cambios en producción, pantallas ni migraciones.
PENDIENTE DEL PROPIETARIO decidir si habrá recuperación asistida cuando falten tanto el
segundo factor como todos los códigos y, en tal caso, quién podrá autorizarla y registrarla.

- Base `584f682`. META con salida 0, RESULTADO presente y proceso cerrado. El índice
  inicial y la entrega coinciden con el recibo de tres rutas. SHA-256 de `codex.diff`
  `cff553bf920a558f4992aeddf5fec188b9c85cf670a5abfcc9d6170e0b54d81f`.
  La aclaración de coordinación sólo afecta a la guía, marcada en el trailer de autoría.
  Huella del parche con esa línea incluida sobre la misma base
  `41ce462e3992047cdfb845ac70dd9ffc633181f9a8940665344ce34ecd6b1dea`.
- `d32_multimfa_encargo` comprobó el encargo
  `4f8656ac4c3a7fbf9dd335abc2ca59e68e523140d5c2f097c107306a4eab7b9e`.
  `d32_multimfa_resultado` revisó el parche, los registros y las 28 referencias de la
  guía. Ambas revisiones independientes son favorables.
- En `cuenta-recuperacion.test.ts:1053-1371`, los navegadores tienen sesiones distintas.
  Ningún titular puede restablecer el factor para una cuenta compartida. Se distinguen
  los efectos de usar el último código para entrar o para cambiar el factor. En 1373–1494
  se observa espera en PostgreSQL, una sola regeneración efectiva y las dos comprobaciones
  de pertenencia. En `cuenta-mfa.test.ts:617-722` se aísla el bloqueo de la fila de factor
  y la retirada condicional de la sesión anterior.
- Repetí la focal y la suite con `GIT_DIR=/nonexistent`, los tipos, lint y compilación,
  todos con salida 0. En los tres censos del ejecutor se mantienen los mismos 52 nombres.
  No hay pantallas nuevas. La interfaz de recuperación se evalúa por separado.

## Contraste adicional de la mutación

La entrega sólo modifica pruebas y documentación. Para contrastar las lagunas observadas
en G-MFA-REINSCRIPCION ejecuté por la cola, en el worktree de esta tarjeta,
`pnpm -C web mutar --mutate 'lib/cuenta/mfa.ts,lib/cuenta/recuperacion.ts'`. Repetí la
focal y la mutación con `--timeoutMS 15000 --concurrency 3` en una instancia desechable de
la misma imagen de PostgreSQL 17 con rol y base web. Un ejecutor de pruebas y dos de tipos.
Ambas fuentes coinciden con Git y los 290 mutantes coinciden entre informes por archivo,
identificador, ubicación, mutador y sustitución. Se excluyen 103 errores de compilación.

| Fuente | Primera sin agotados | Agotados | Repetición sin agotados |
| --- | ---: | ---: | ---: |
| mfa.ts | 98/101 | 19 | 117/120 (97,50 %) |
| recuperacion.ts | 64/64 | 3 | 67/67 (100 %) |

Los 22 agotados pasaron a eliminados. No hubo otros cambios de estado ni eliminaciones
por tiempo de Vitest. Las cinco variaciones de interés quedan detectadas por aserciones
concretas. La numeración local corresponde a esta selección de fuentes.

- `mfa.ts`, línea 68, 62 suprime la consulta de bloqueo. En 94, 80 hace incondicional
  el borrado. Los detectan las pruebas 139 y 140.
- `recuperacion.ts`, línea 72, 252 fuerza falso. En 80, 257 y 260 fuerzan falso y
  verdadero. Los detectan 111 y 112. Se contrastaron líneas y operación con la revisión
  anterior, sin extrapolar puntuaciones históricas.
- Siguen vivos 45 y 60 en 57 y 63 de MFA. El 58 de 61 carece de cobertura. Afectan al
  valor por defecto de configuración y al mensaje interno. No se declaran equivalentes.

Informes bajo `tmp_codex/salidas/` del worktree, `coord-mfa-varios-1/mutacion.json`
(`8eba2ee58bea4a709f4a89ffe4be3fb590d8c0969cad360f11c07a07bb93e8a1`) y
`coord-mfa-aislada-2/repeticion.json`
(`918b441cd32fe2b35d844980b68c7ff364db00bc2d5b49baa512b607d27607ec`).

## Limpieza

La primera mutación de coordinación dejó 22 esquemas adicionales entre las 07:09:40
y las 07:12:06 UTC. Comprobé los nombres nuevos exactos respecto al censo inicial,
las 28 huellas de migración, la propiedad, las cuentas sintéticas, la separación 19 y 3
por familia, la ausencia de otras sesiones, bloqueos y dependencias ajenas. La primera
transacción agotó el límite de bloqueos y revirtió íntegramente. Repetí con grupos de
hasta tres y guardas por lote. El censo volvió a los 52 nombres iniciales, verificados
con `cmp` y SHA-256 `1e0b7f47750e28293ab6b9cfdb4a0ef52f7e700b9f37f26f9ea8ae7168a62e19`.
La instancia aislada terminó con cero esquemas de prueba y quedó retirada.

Aprendido: [[trampas-encargos]]

## Commit

test(cuenta): G-MFA-MULTI, comprobar la recuperación en varios despachos

Cubrir ambos usos del último código, los límites del titular y las carreras de permisos,
regeneración y sesión. Explicar las vías disponibles y la pérdida total aún pendiente.
