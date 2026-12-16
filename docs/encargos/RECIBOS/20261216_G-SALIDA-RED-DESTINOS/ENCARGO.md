# G-SALIDA-RED-DESTINOS — Configurar destinos de la puerta, el proxy y las marcas

Complejidad: alta (aislamiento de destinos y compatibilidad en cuatro fronteras de autorización)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Primera entrega de G-SALIDA-RED, Plan 3, fase G (`docs/superpowers/plans/2026-12-12-motor-expedientes.md:60–64`). Integradas G-SALIDA (`3838227`), G-PROXY-AUTORIZACION (`368334c`) y G-PROXY (`eb9a4d3`), con G-CONCILIACION. Lee `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:145–161,274–280`, `docs/conocimiento/paginas/trampas-encargos.md` y D24 y D27 en `docs/DECISIONES.md`.

El cotejo de `Destino`, `Record<Destino, ...>`, `crearProxy`, `RegistroAutorizacionesEnMemoria` y `conciliarPeriodo` localizó los consumidores en `src/salida` y `tests/salida`. El `Destino` local de `claves-postgres.ts` describe la base de datos. El mapa proxy hoy exige dos claves y los validadores de marcas en autorización y conciliación repiten los dos destinos. La división acordada reserva el transporte HTTPS inactivo y las reservas económicas para entregas sucesivas. Ese adaptador de firma necesitará conocer la solicitud exacta. Este encargo solo prepara los identificadores y sus contratos, sin activar operaciones o conectar servicios.

## Lo que hay que hacer

1. En `registro.ts`, incorpora a `Destino` los identificadores `bedrock-ue`, `contador-ue` y `embeddings-ue`. Reutiliza una sola definición cerrada de valores permitidos en puerta, proxy, autorización y conciliación. Conserva `anthropic` y `openai` como conjunto predeterminado para todas las llamadas existentes, con las firmas compatibles. Permite indicar explícitamente un subconjunto no vacío de una sola familia. Rechaza destinos desconocidos, repetidos o mezclados entre familias. Conserva una copia al construir cada instancia y antes de esperar fuentes asíncronas en la conciliación de periodo.
2. En `crearProxy`, el mapa debe corresponder al conjunto permitido efectivo. Mantén la validación de sus claves propias y URLs, el cotejo de ID, destino, huella y longitud, la verificación de vigencia y las observaciones del transporte actual. Los consumidores del mapa histórico conservan el tipo y el comportamiento anterior sin declarar claves europeas. Un mapa de una sola operación europea debe ser válido con esa selección explícita sin exigir los dos destinos históricos ni los otros dos europeos.
3. En autorización y conciliación valida las marcas contra el mismo conjunto efectivo de la instancia o periodo. Una marca del otro conjunto no se consume ni se acepta como observación conforme. Dos marcas con igual ID, bytes y huella y distinto destino siguen sin coincidir. Conserva vigencia, historial, consumo único, copia del estado y diagnósticos existentes. La aceptación de un identificador en una marca no acredita que exista un transporte habilitado.

## Comprobación previa

Sonda Node de solo lectura sobre los módulos reales transpilados en memoria, con una marca sintética de `contador-ue`, huella del cuerpo inventado y mapa de una clave con HTTPS de `.invalid`. El proxy devolvió «Mapa de destinos inválido», la autorización «Marca inválida» y la conciliación «No se pudo conciliar el periodo». Ningún transporte ejecutado. El primer rojo en el worktree debe convertir esos tres rechazos en pruebas del camino explícito válido, conservando el rechazo si se omite la configuración europea.

## Tests

- Con datos sintéticos, recorre puerta, registro de coste, autorización, proxy y conciliación con una sola operación europea, usando exclusivamente un doble local del puerto de transporte ya existente. Registra el cuerpo y resultado del doble dentro de la prueba, sin red. Cubre cada identificador europeo admitido, el camino histórico por defecto y el subconjunto de una operación que rechaza las otras dos.
- Cubre una autorización de la otra familia y un cambio de destino con el mismo ID y huella. Especifica el rechazo de claves ausentes o adicionales, destinos duplicados o mezclados y valores desconocidos. Muta el mapa y la selección originales tras construir el proxy y los permisos tras comenzar una conciliación asíncrona. Verifica que la modificación externa no cambia los destinos ya decididos. Mantén las pruebas existentes de vigencia, copia de bytes, consumo único y resultado incierto.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/salida`
- `pnpm verificar --sin-mutantes`
- `pnpm mutar --mutate src/salida/registro.ts,src/salida/puerta.ts,src/salida/proxy.ts`
- `pnpm mutar --mutate src/salida/autorizaciones.ts,src/salida/conciliacion.ts`
- Pon timeout explícito a las pruebas asíncronas de espera y concurrencia. No hay persistencia, cuentas, tráfico ni gasto en este tramo.

## Archivos que puedes tocar

- `src/salida/registro.ts`
- `src/salida/puerta.ts`
- `src/salida/proxy.ts`
- `src/salida/autorizaciones.ts`
- `src/salida/conciliacion.ts`
- `tests/salida/puerta.test.ts`
- `tests/salida/proxy.test.ts`
- `tests/salida/autorizaciones.test.ts`
- `tests/salida/conciliacion.test.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

El recorrido histórico conserva sus dos destinos por defecto. Un subconjunto europeo explícito de una operación pasa por las cinco fuentes y rechaza el cruce de marcas. Las entradas mutables externas no cambian una selección en uso. Registra el rojo, el verde y al menos el 85 % de mutación por fuente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
