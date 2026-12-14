# F4-LIMITEC · Captura de la entrada al modelo del chat

integrar la rama: SÍ
verificado: SÍ (402 de 402 focales, 1837 aprobadas y 1 omitida en producto, cinco fuentes entre 88,89 % y 100 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Sin P1 ni P2 pendientes en el alcance ni P3 nuevos reproducidos. C corrige los dos efectos de B
en la frontera de entrada. El contador real queda para G-SALIDA-MIGRAR tras G-SALIDA-RED.
La salida inválida de #0009 se tratará en F4-VERIFICADOR. Ninguna llamada a modelos.

- META acredita ejecución terminada con salida 0, RESULTADO presente y cierre del ejecutor.
  Verifiqué la base `584f682`, la entrega y los diez archivos permitidos del índice contra el
  parche SHA-256 `c1d18f7ca7bc9f9cec453d2d21bf2f28ad1f299d704c49c93f736667ee1d03b9`.
  Ocho rutas coinciden byte a byte con B. Cambian el limitador y su prueba.
- `d32_limitec_encargo` comprobó la huella
  `e747b5e0d2fd569148a4fc66b31dd804c78a0c7473526caa426d3ff4175302e3`.
  `d32_limitec_resultado` revisó el acumulado, las mutaciones y la conducta con dobles.
  Ambas revisiones independientes son favorables.
- En `src/server/limite-entrada.ts:20-105,129-137` la comprobación de la raíz precede
  a la exención. Se descartan proxies antes de observar descriptores. Para las demás
  peticiones se construye un grafo de datos privado antes de serializar o delegar. Se
  conservan orden, alias, claves especiales y números finitos, incluido el signo de cero.
  El contador y la generación reciben copias independientes. A 95.000 bytes estimados
  todavía se genera sin recuento. Por encima se exige un entero seguro entre 0 y 95.000.

## Reproducción y límites

- Repetí los 28 casos de la sonda de las líneas 29–61. B fallaba en 20. En C las 20
  negativas devuelven `instantanea_invalida` con 4000 intacto, cero lecturas, recuentos y
  envíos. Pasan los ocho controles, incluido el planificador ordinario con identidad
  conservada. Amplié con 158 rechazos y dos controles de alias. D32 probó además 276
  negativas y 144 combinaciones de tamaño, recuento, prototipo y texto multibyte.
  Los esquemas de verificación e implicación conservaron 307 y 359 bytes.
- El alcance presupone productores de objetos ordinarios e intrínsecos de confianza.
  Al quitar el prototipo, una instancia con estado privado, un iterador de array,
  `WeakRef` o `URL` puede parecer un registro. Observamos esa limitación sin ejecutar
  métodos del objeto ni perder bytes del JSON en las sondas. La inspección de propiedades
  propias no demuestra la procedencia de un objeto arbitrario.
- Repetí la focal y `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, ambas con
  salida 0. En producto se ejecutaron 82 archivos. El ejecutor obtuvo 1834 aprobadas
  y cuatro omisiones, coordinación 1837 y una. Los registros de la repetición están en
  `tmp_codex/salidas/coord-f4lim-c` del worktree. El censo posterior de PostgreSQL
  no añadió bases temporales, roles ni bloqueos del motor. El ejecutor documentó la
  retirada de seis bases de la tanda final.

## Mutación

Cotejé los bytes y estados de los cinco informes finales `C-*.json`. Sin agotados, errores de
ejecución ni mutantes sin cobertura. Se excluyen errores de compilación.

| Fuente | Eliminados / puntuables | Porcentaje | Supervivientes |
| --- | ---: | ---: | --- |
| src/server/limite-entrada.ts | 131/135 | 97,04 % | 18, 82, 128, 134 |
| src/server/deps.ts | 51/53 | 96,23 % | 21, 72 |
| src/llm/provider.ts | 102/109 | 93,58 % | 20, 33, 52, 80, 107, 123, 128 |
| src/pipeline/verificador.ts | 16/18 | 88,89 % | 2, 21 |
| src/pipeline/implicacion.ts | 15/15 | 100 % | Ninguno |

En la repetición dejaron de sobrevivir 135 y 147 del limitador. Entre los cuatro restantes
hay guardas redundantes y la detección de ciclos, cuyo fallo puede acabar en el mismo error
público al agotar la pila. Se conservan las guardas. Las otras ubicaciones y mutadores
constan en RESULTADO, líneas 90–97. No se declaran equivalentes.

Aprendido: [[trampas-encargos]]

## Commit

fix(chat): F4-LIMITEC, capturar los datos antes de estimar y contar la entrada

Aplicar el límite de 95.000 al modelo efectivo. Comprobar la raíz y construir la copia
privada desde descriptores para evitar lecturas ajenas y cambios entre recuento y envío.
Cubrir las fronteras, el planificador, los fallos del contador y las abstenciones.
