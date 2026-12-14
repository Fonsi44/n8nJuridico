# Auditoría Sonnet de acce0d7

fix(pruebas): G-BARRIDO, serializar la limpieza de roles caducados del motor (#0056)

**Veredicto: el commit cumple el encargo y no veo defectos P1 ni P2.** Solo he leído código y documentos. No he ejecutado tests, ni he abierto `.env*`, ni he leído los registros `rojo.txt` y `verde.txt`. Los resultados que cito (rojo 1/1, verde, 1704 pruebas) son afirmaciones del RESULTADO.md, no comprobadas por mí. Tampoco he podido hacer el `grep` de otros consumidores de `crearEntorno`.

**Qué hace el commit**
- Toca solo `tests/expediente/bd/entorno.ts` y `tests/expediente/bd/entorno.db.test.ts`, dentro de la lista de archivos permitidos.
- El candado `pg_advisory_lock(185273099, 56)` se toma en la misma sesión `admin` antes de `barrer` y se libera en `finally` (`entorno.ts:90-95`). Cubre enumeración, umbral de antigüedad, sesiones activas y los borrados.
- El candado queda fuera de `CREATE DATABASE`, de la creación de roles y del cierre, como pedía el encargo.
- Se conservan la firma de `crearEntorno`, las guardas de URL, el umbral de una hora y la propagación de errores. Se añaden solo `export` en `mantenimiento` (`entorno.ts:5`), sin reintentos ni transacciones.
- Las migraciones, los secretos y los datos de clientes no entran en el alcance: no hay migraciones tocadas y el diff no contiene credenciales ni datos reales. La autorización por recurso (404 a lo ajeno) no aplica, porque es un ayudante de pruebas.

**Calidad del test** (`entorno.db.test.ts:45-90`)
- Es de comportamiento contra Postgres real. La sesión de control retiene el candado y siembra dos roles caducados (`:55-59`).
- Después comprueba en `pg_locks`, con `PGAPPNAME` único, que las dos sesiones esperan (`granted=false`) mientras los roles siguen presentes (`:64-69`).
- Tras soltar el candado verifica lo siguiente:
  - Los roles sembrados desaparecen (`:78`).
  - Las dos bases son distintas (`:79`).
  - Las sesiones ya no tienen el candado (`:80`).
- El rojo es determinista: sin candado no hay filas `granted=false`. La limpieza usa nombres exactos y no un borrado general (`:34-43`).

**Hallazgos**
- **P3 · `entorno.ts:91-95`**: el `finally` con `pg_advisory_unlock` no tiene test.
  - El propio RESULTADO.md dice que la vía excepcional se revisó "en el código, sin inyectar una avería".
  - Si `barrer` lanza, el `catch` llama a `cerrar()` y `admin.end()` libera el candado de sesión, así que el `finally` es redundante en la práctica.
  - Si el `unlock` lanzara, taparía el error original de `barrer`.
- **P3 · `entorno.db.test.ts:62`**: el rojo prueba la ausencia de exclusión, no la carrera real de doble borrado (`could not find tuple for role`).
  - Es lo que pedía el encargo y RESULTADO.md lo reconoce.
  - Aun así, una regresión que serialice a medias (por ejemplo, solo los borrados) podría pasar.

VEREDICTO: P1=0 P2=0 P3=2
