# F4-CRIBAVERIF

## Skills usadas

- superpowers:test-driven-development para especificar el transporte y las decisiones con dobles antes de crear el módulo.
- superpowers:verification-before-completion para contrastar salidas, códigos, inventario de mutación y alcance.

## Bloqueado

Pendiente de comprobaciones.

## Cambiado

- `eval/criba-verificador.ts` exporta el arnés de diez rondas emparejadas con el lector y la validación efectiva de producto.
- `tests/eval/criba-verificador.test.ts` cubre calendario, copias, validación, privacidad, errores y reglas de decisión con datos inventados.
- `tests/pipeline/verificador.test.ts` añade la captura de ambos contratos y del mensaje fijo. Se conservan las pruebas de producto.
- `tmp_codex/RESULTADO.md` recoge el recibo. Los registros de ejecución quedan en `tmp_codex/salidas/`.

## Encontrado

La evidencia documenta el final de la terna y la reversión de HECHOSE en 4e4ad388. El contraste estudia conjuntamente instrucciones y esquema. Las pruebas sintéticas no acreditan mejora jurídica ni autorizan medición. No se ha usado proveedor real, red externa, API, credenciales ni datos de aplicación.

El resumen usa claves de caso y brazo, con contadores true, false e invalidas sobre el efectivo, y estado concluyente o no_concluyente por caso. Se comprueba refDate común dentro de cada caso. Las fechas pueden diferir entre casos. Se conserva la pregunta sin recortarla. La huella del mensaje corresponde al contenido UTF-8 y la del contrato a JSON.stringify([system, jsonSchema]). La función solo acepta entradas y proveedor. No carga informes, Git, CLI ni BD.

### Antes de cualquier ejecución posterior

Coordinación debe cotejar con la copia congelada las ocho identidades de versionesPrevias por caso en el orden de r1 de ea1bea78, informe SHA-256 cc11f47c58298ce2fe148ee69dda1cefc9b65ef525ae94b37390a8cbea49149e. Incluir huellaPasaje, fecha, títulos de norma y bloque y URL. Excluir la evidencia final filtrada. Usar las preguntas originales v1.1 en sin-lsc-firma y temp-lsc-capital-euro. En turn-lsc-informacion fijar explícitamente la autónoma antes de ejecutar. El informe no registra la autónoma del planificador. Son entradas nuevas.

El LlmProvider externo que suministre Claude debe limitar cada petición a 95 000 tokens de entrada y 4 000 de salida, sin reintentos ni advisor. Debe comprobar tarifa vigente y reserva D3 por llamada, y parar antes de superar 832 500 microeuros acumulados (estimación de coordinación de 60 × 13 875). Ante fallo de transporte, presupuesto o conteo debe lanzar una excepción. El arnés aborta con un error genérico y no devuelve resultados parciales. El transporte también debe evitar registrar contenido, motivos y secretos. Este cambio no implementa cobro.

## Órdenes ejecutadas

En todas las shells se exportaron COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Se mantuvo la cola compartida sin modificar sus variables. Cada verificación se ejecutó por separado, con timeout de 280 s y 8 s de gracia. Control de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. Dependencias presentes con el mismo storeDir que el principal. Sin instalación.
