# F4-LIMITE · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base 76d27ac, seis rutas autorizadas, 285 pruebas focales, 1.747 pases y una omisión en mi verificación, tres fuentes por encima del 85 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgo que impide integrar

**P2 en el contrato de la instantánea, reproducido con entradas sintéticas.** En
`src/server/limite-entrada.ts:19-32`, `structuredClone` precede a la estimación. El tipo público de
`jsonSchema` admite valores desconocidos (`src/llm/provider.ts:14`). En el punto 4 del encargo se
exige conservar los valores de la petición completa o fallar antes del recuento y de la generación.

Reproducción desde el árbol con `TSX_DISABLE_CACHE=1 node --import tsx -`, el envoltorio real y
dobles locales. Usé este esquema en una petición con sistema «recuento local», un único mensaje
de usuario y maxTokens 60. Modelo «local». Rellené el mensaje de equis ASCII hasta que la suma
del JSON UTF-8 de la petición, del modelo y de 1.024 bytes fuese 95.001.

```ts
const jsonSchema = {type: 'object', properties: {marca: {const: extra}}}
```

- Con `extra = {resumen: 'ejemplo'}`, contador que devuelve 95.001, una llamada al contador,
  cero generaciones y causa `tokens_contados`. Con `extra = Buffer.from([1, 2, 3])` se
  convierte a Uint8Array. Al proveedor le llega un JSON distinto, de 94.988 con el mismo
  margen, sin llamar al contador. Una generación. Incumple también la fórmula de ENCARGO:18.
- Con `extra = new Map([['dato', new Uint8Array(new SharedArrayBuffer(1))]])`, el contador
  cambió su byte a 77 y devolvió 3. La copia para generar recibió 77. El comprobador solo
  visita valores que recorre JSON.stringify. Este Map se serializa como objeto vacío.
- Los esquemas estáticos del planificador, verificador e implicación y el texto ordinario
  del redactor no activan esta situación. Sin llamadas ni cargos reales. No consta un caso
  de usuario. Para F4-LIMITEB pido rechazar de manera neutra las entradas que no se puedan
  conservar como datos simples, sin una lista de excepciones por clase. Mantener el rechazo
  de ciclos y memoria compartida y la prueba de las dos copias durante la espera.

## Evidencia de revisión

- META registra éxito y RESULTADO presente. Coinciden el índice de la entrega y el parche
  `5201dba1285fccf0fced2ec3e10efd4b72e4db8515f19279d8a09f137a8e77ad`.
  La sesión independiente `d32_limite_lanzar` revisó el borrador
  `ab1fb29ae84358887d58ebe85de0ea02abdb3509e0fe302d5a70de872f52f44a`.
  `d32_limite_resultado` revisó la entrega contra el plan 5, especificaciones y código.
  Informó de 24 contrastes y la separación del gasto. Consideró residual el caso Map.
  Mi comprobación posterior con Buffer demuestra además un cambio del umbral en el tipo
  admitido. Aplazo la integración por esa evidencia.
- Repetí las tres órdenes del encargo, rc 0 en `tmp_codex/salidas/coord-nucleo.wMCbP6`.
  La focal pasó 285/285. La verificación del autor registró 1.744 y 4 omisiones. La mía,
  1.747 y una omisión en los mismos 81 archivos, con 99,96 % de líneas globales. En Darwin
  se omite la prueba de rechazo fuera de Darwin. No atribuyo causa individual a las otras
  omisiones del autor. Observé una base temporal nueva durante la verificación y otra
  durante la mutación, sin persistencia de ninguna. Sin pruebas en la base de trabajo.
- Las fuentes de ambos informes son idénticas a la entrega. Sin tiempos agotados de Vitest
  ni de Stryker ni mutantes sin cobertura. Límite 39/39 (100 %, 21 no compilan), montaje
  51/53 (96,23 %, 29 no compilan) y proveedor 102/109 (93,58 %, 40 no compilan).
  Sobreviven siete literales previos en provider.ts:45,52,61,75,89,106,108 y dos cambios
  previos en deps.ts:28,56, sobre mensajes de configuración y zona horaria. Faltan
  aserciones exactas sobre esos textos y la frontera horaria. Ninguno mide la identidad
  de las copias que falla en la prueba anterior.
- En 40 combinaciones con JSON ordinario, cuatro estimaciones y diez respuestas del
  contador, observé los 16 cortes previstos, aislamiento de los cambios y ninguna causa
  ajena en el error de recuento. Un planificador de 200.000 pasó. Con un espacio añadido
  al sistema se bloqueó. El contador de producción sigue pendiente de G-SALIDA-RED y
  G-SALIDA-MIGRAR. Sin él se abstendrá ante una estimación superior al umbral, aunque
  los tokens reales puedan caber. No se ha medido calidad ni gasto.

Aprendido: [[trampas-encargos]]

## Commit

fix(chat): F4-LIMITE, limitar por petición la entrada al proveedor

Pendiente de F4-LIMITEB para conservar el valor de los esquemas al contar.
Separar estimación, recuento y reserva de gasto.
