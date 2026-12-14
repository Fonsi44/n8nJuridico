# Auditoría Sonnet de acce0d7

fix(pruebas): G-BARRIDO, serializar la limpieza de roles caducados del motor (#0056)

Sin P1 ni P2. El commit `acce0d75` cumple el encargo y la aceptación; solo encuentro dos P3.

No ejecuté nada, tal como pediste. Los resultados de las pruebas son los que declara el RESULTADO.md, que no pude contrastar.

**Cumplimiento del encargo**
- `tests/expediente/bd/entorno.ts:90-95` toma `pg_advisory_lock(185273099, 56)` en la misma sesión `admin`, antes de `barrer`. Lo libera en `finally`, y ese bloque cubre enumeración, umbral y borrados.
- El candado se suelta antes de `CREATE DATABASE` (línea 96) y no queda retenido durante la vida del entorno. No hay transacción alrededor de `DROP DATABASE`.
- Firma, retorno, guardas de URL, nombres, umbral de una hora y protección de sesiones activas siguen igual (líneas 5-47 sin cambios, salvo `export` en la línea 5).
- El commit toca solo `entorno.ts` y `entorno.db.test.ts`, ambos dentro de la lista permitida. No hay migraciones ni `.env`.

**Tests de comportamiento**
- `entorno.db.test.ts:45-90` usa Postgres real. La sesión de control retiene el candado, siembra dos roles caducados y lanza dos `crearEntorno()`.
- Observa en `pg_locks` (líneas 9-19, 64-68) que las dos sesiones propias esperan con `granted=false`. Las distingue con un `PGAPPNAME` único, y el sondeo está acotado por tiempo.
- Verifica que los roles sembrados desaparecen, que las bases son distintas y que, antes de cerrar, el candado ya no está retenido (línea 80). Limpia solo lo propio.
- No es un doble que suba cobertura. Contra el código original fallaría en la línea 66, porque sin candado no hay sesiones en espera. El RESULTADO.md registra ese rojo dos veces, con `expected [ null ] to deeply equal [ false, false ]`. Esa evidencia es coherente con el código.
- La autorización por recurso (404 a lo ajeno) no aplica, porque es infraestructura de pruebas. No hay secretos ni datos reales: los nombres son sintéticos con `randomBytes`.

**Hallazgos**
- **P3 · `tests/expediente/bd/entorno.ts:94`:** si `barrer` lanza y luego el `pg_advisory_unlock` también falla, el error del unlock tapa el original. Además, el resultado booleano del unlock no se comprueba. Es poco probable y el encargo no lo pedía.
- **P3 · `tests/expediente/bd/entorno.db.test.ts:55-71`:** el control retiene el mismo candado global hasta unos 4 s mientras sondea. Otros archivos `*.db.test.ts` que arranquen en ese tiempo esperarán sin `lock_timeout`, lo que solo añade latencia. El límite de 4 s lo acota, y es un coste inherente al diseño pedido.
- **Sin comprobar:** el rojo mostró una sola sesión (`[null]`) y no dos. Que el segundo `crearEntorno` aún no hubiera conectado es una explicación plausible, pero no la pude confirmar sin ejecutar. El verde (`[false, false]`) sí exige las dos sesiones, así que la prueba es correcta.

VEREDICTO: P1=0 P2=0 P3=2
