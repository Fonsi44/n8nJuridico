# F0-CACHED · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (pruebas locales, inventario completo y sondas con dobles)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 estático favorable. Sin P0, P1 ni P2. P3 de cobertura en tests/llm/anthropic-cuerpo.test.ts:584-593. La prueba falla al leer cacheWrite. Falta simular un Symbol.toPrimitive que lance al multiplicar después de obtener la tarifa. En la entrega ambos eurCost se completan antes de observar el desglose.

#0279. El cargo histórico conserva diagnóstico y orden. Si hay desglose, exige ambos contadores propios antes de ejecutar accesores. La suma segura debe coincidir con el total y la hora debe ser cero. No hay tarifa autorizada de una hora. Un fallo del desglose mantiene la reserva y bloquea el almacén. La ausencia de desglose conserva el tratamiento anterior. No hay garantía sobre datos alterados antes de su primera observación.

## Verificación

META no vencida y salida 0. Solo proveedor y prueba de cuerpo sobre 7cc424c3. SHA-256 de git diff HEAD y codex.diff 41768602a8db15ff9f5bc469e91258391cea23dfeffcfb5b945b3e99a7f623bb. Rojo de 15 casos en C y verde declarados por el ejecutor. Repetí con almacén local y red de paquetes deshabilitada las sondas de gasto, saldo, propiedad, estado, cálculo y delegado. Seis sumas inseguras con cero observaciones y tres controles con una. El asesor concilia 15 y 1415 microeuros cuando el total es 1400. Sin tráfico real.

Repetí 1220 focales y pnpm verificar --sin-mutantes con 3565 verdes y una omitida. Ejecutor 3562 y cuatro omitidas de las mismas 3566, sin desglose de las tres diferencias. Seis informes cotejados con la fuente e inventario por posición, operador y reemplazo. 403 exactos, 196 errores de compilación, 196 muertos, diez vivos y un agotado. Descuento tres muertos solo por tiempo de Vitest. Neto 193/207 (93,24 %), incluso excluyendo otros tres sin motivo explícito 190/207 (91,79 %). Ningún superviviente en charge. Permanecen las líneas enumeradas en RESULTADO, incluida 230 donde un cambio de suma no distingue una hora cero y la hora positiva ya se rechaza.

## Aclaración tras la revisión de bloque de las 22:55

En el informe 214-274, el mutante 13 de la línea 217, ArrayDeclaration, sustituye los argumentos vacíos de Reflect.apply por ["Stryker was here"]. Los accesores probados ignoran los argumentos. Un getter que devuelve arguments.length distingue 0 de 1 en una sonda local. Es un hueco de cobertura y cuenta como superviviente. La justificación de la hora cero solo corresponde al mutante 40 de la línea 230, ArithmeticOperator, que resta en vez de sumar.

D34 exige formular una regla general tras dos devoluciones. El detalle técnico consta en el encargo y en el registro de la mesa del 16/12 a las 22:19:02. Se documenta en la página del proveedor.

Aprendido: [[plataforma-claude]]

## Commit

fix(llm): F0-CACHED, bloquear el gasto ante un desglose de caché contradictorio

Validar los contadores de cinco minutos y una hora al terminar el cálculo de cada cargo. Conservar reservas y diagnósticos. Cubrir principal, beta y asesor con dobles y controles de liquidación.
