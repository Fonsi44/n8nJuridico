# P6-PILOTOS · Protocolo interno y material ficticio

integrar la rama: SÍ
verificado: SÍ (30/30, 853/853, tipos, lint, build y dos recuentos de 50/52)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance

Solo `web/lib/pilotos.ts` y `web/pruebas/pilotos.test.ts`. Es una entrega parcial de
Plan 8, fase 6. No da por hecha P6-PILOTOS ni habilita P6-ENSAYO o P6-APERTURA.
Pendientes del propietario la equivalencia del material, la participación, la captación,
la privacidad y las condiciones de apertura. Quedan fuera los contadores, el tablero
alimentado, el cronometraje y los resultados de personas. Ninguna pantalla, persistencia,
llamada de red, activación comercial, contacto o cambio en el catálogo.

`d32_p6_encargo` aprobó el lanzamiento tras contrastar el ciclo con §11.
`d32_p6_resultado` revisó por separado las dos rutas, fuentes y mutantes. Integrar SÍ.
Base `eefa3a853c04312356c98522fe91f8438854fd0b`. Salida 0 en 337 s. Cotejé
`git diff --binary HEAD` con `codex.diff` y `tmp_codex/RESULTADO.md` con el recibo.
Parche de 330 líneas, SHA-256 `1cf7fae2514c476b9a5a05e865db2fa890cd46f015327e73b4815f53d9587935`.
Sin P1 ni P2. Sin P3 de producto.

## Contrastes independientes

- Antes de encargarlo enumeré las seis distribuciones posibles con cinco inicios por
  herramienta y cinco usos de cada combinación. Los inicios de A son pares. 6/4 y 4/6
  minimizan la diferencia. Se usa 6/4. Repetí ambas sondas del encargo, material de rc 1
  a 0 y aritmética rc 0. En cada plaza se usa una vez cada tarea y cada herramienta.
- Con `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx --input-type=module`
  apliqué una tabla independiente de veinte turnos. Examino las claves propias, cotejo la
  afirmación con el apartado indicado y compruebo una discrepancia sintética por hoja
  en distinta posición según la tarea. Cuarenta filas sin observar, 426 objetos distintos,
  60 entradas válidas, 1.831 inválidas y cero lecturas de accesores. D32 verificó además
  20 válidas y 1.162 inválidas con sus propias sondas. Sin garantía frente a código hostil
  en el mismo proceso.
- P3 de la prueba aritmética señalado en la revisión previa. Los valores centrales del
  ejemplo son iguales. Repetí con milisegundos habituales de 10.000 y los del segundo
  instrumento `[14000,13000,12000,11000,10400,4000,3900,3800,3700,3600]`. El guion conserva
  los negativos. La mediana es (−4 + 60) / 2 = 28 %. Recortarlos a cero daría 30 % y
  cambiaría la decisión. D32 reprodujo además el límite exacto con cinco −10 y cinco
  +70. El otro control acepta 299.999 ms y excluye 300.000 ms. Solo ejemplos inventados.

## Verificación

- Vi el rojo del autor por módulo ausente y los registros de 6/6, 30/30 y 853/853.
  Repetí las órdenes del encargo para el foco con vecinas, tipos, lint, suite de 65
  archivos y build. Todas dieron 0, 30/30 y 853/853, sin omisiones. PostgreSQL 17
  desechable y datos de prueba. Para las pruebas vecinas del BOE copié solo las 12.505
  fichas públicas y 259 bloques de las dos normas del ejemplo en lectura. Verifiqué
  cero esquemas de prueba al salir y la retirada del contenedor. Sin migración de
  proyecto ni pantallas que requieran recorridos.
- Repetí `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/pilotos.ts`.
  En ambos informes cotejé los 6.662 bytes de fuente y las 103 claves por posición,
  operador y sustitución. Los estados coinciden. 50 eliminados, dos supervivientes,
  51 errores de compilación y cero en los demás estados. 50/52 = 96,15 %.
  En las líneas 98 y 128 sobreviven la retirada del filtro numérico anterior a Zod
  y el vaciado del bloque de captura antes del retorno por ausencia de datos.
  Permanecen la validación y el rechazo en las entradas comprobadas.

Aprendido: nada nuevo

## Commit

feat(web): P6-PILOTOS, preparar dos ejercicios ficticios y el protocolo interno

Separar el material de cada turno de la guía de organización. Mantener sin observaciones
las cuatro semanas y reservar la participación y la medición para una fase posterior.
