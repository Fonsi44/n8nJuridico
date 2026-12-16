# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
