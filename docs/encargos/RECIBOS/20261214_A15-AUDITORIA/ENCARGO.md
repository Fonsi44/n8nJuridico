# A15-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `11506d55a76ef044948be74189a896fae1cada17..35e587e9290c540e932ce64ea9b3b2b1dba9ce35`

Commits solicitados por el propietario para esta revisión parcial de D33

- `d70606b1b6501606faa958082db8fd5c1adbd91a` docs(planes): congelar F2-REFERENCIAS y F2-DIMENSIONES hasta replantear su diseño
- `c30190458afa8e4551ada4a7b2a6eaf0d39ef5e8` feat(ganchos): aplicar a las sesiones de Codex las normas neutrales del proyecto
- `4704391149705c1efee0d65a02cc6f15a40d2946` docs(ganchos): anotar la prueba en vivo de los ganchos de Codex y su alcance
- `35e587e9290c540e932ce64ea9b3b2b1dba9ce35` feat(herramientas): contar solo tiempo despierto en los topes y limitar a 2 los trabajos pesados a la vez

## Lo que hay que hacer

Auditoría de solo lectura. ¿Se sostienen las decisiones de Claude con el código, la
configuración y la evidencia disponible? Examina el diff y la motivación de cada commit pendiente.
Si el commit indica rutas para auditar, ciñe la revisión a esas rutas.
Contrasta las afirmaciones con pruebas reproducibles. Para cada hallazgo P1/P2/P3,
indica archivo y línea, el fallo o riesgo concreto, su orden de prueba y la salida observada.
Identifica como sospecha cualquier hallazgo sin prueba. El autor corrige y el auditor verifica el arreglo.

Por encargo expreso del propietario el 14/12, se revisan exclusivamente los cuatro commits
listados, cada uno frente a su propio padre. El rango delimita esos cambios y contiene también
09d794d, que queda fuera. La base del worktree en INICIO.json puede ser posterior. Mantén en
cada prueba los archivos de la revisión que evalúas. No atribuyas a Claude los cambios intermedios
del coordinador ni confirmes otras tandas.

1. Congelación en d70606b. Contrasta el Plan 5 y las restricciones que estaban vigentes en esa
   fecha. Distingue órdenes y documentación de controles ejecutables. Las ramas antiguas se
   conservan. No examines sus entregas. El rediseño posterior queda fuera de este dictamen.
2. En c301904 y 4704391 contrasta D18, la configuración, los dos eventos, las rutas y el
   alcance de la evidencia de los ganchos. Distingue el checkout principal y los worktrees,
   las pruebas puras y una sesión aprobada. No ejecutes órdenes denegadas, no busques eludir
   controles y no cambies la confianza del usuario. Evalúa entradas simuladas como datos.
3. En 35e587e comprueba el reloj en ambos consumidores, los cortes, la inactividad y la
   liberación de recursos con tiempo simulado. Verifica la admisión en la cola, el límite
   predeterminado, la espera, los exclusivos y la compatibilidad con clientes anteriores.
   Distingue una cola homogénea de otra en la que corren worktrees anteriores al cambio.
   Emplea escenarios inertes y aislados. No interfieras con la cola del usuario ni suspendas
   el equipo.

Sin cambios de herramientas, ganchos ni configuración. Sin acceso a secretos, almacenes,
ficheros de entorno, sesiones personales, red, API, cuentas, bases verdaderas ni instalaciones.
No lances otros encargos ni agentes. Cualquier material de ensayo se limita a tmp_codex/salidas/
en tu worktree. No muevas la marca ni la rama. Explica las limitaciones sin suplir una prueba
por una hipótesis.

## Comprobación previa

Coordinación cotejó la selección con la salida de auditar y los hashes del historial Git.
El propietario acotó esta auditoría a cuatro commits. El resto de pendientes sigue sin cubrir.
El alcance de solo lectura coincide con las rutas de salida permitidas. No aplica un test en rojo de
implementación porque el encargo pide verificar cambios existentes con pruebas locales.

## Archivos que puedes tocar

Solo `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. Código, configuración, datos y docs son de solo lectura.

## Tests

Inspecciona cada commit con `git show <hash>` y usa pruebas locales que no escriban fuera de
los archivos permitidos. Usa fixtures, sin APIs ni secretos. Registra las órdenes y su salida resumida.

## Aceptación

Entrega el dictamen razonado y los hallazgos con sus pruebas en `tmp_codex/RESULTADO.md`.
Indica qué se verificó y qué queda pendiente. No pares a preguntar.
