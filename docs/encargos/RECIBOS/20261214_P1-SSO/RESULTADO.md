# P1-SSO · Vínculo institucional local

Base verificada en este worktree `f224bb5bdbdc9be9f4006a722347dfe766b68d7f`. La última migración previa era `028_c_portal.sql`. Confirmar el número 029 al integrar. Sin commit ni cambios en los accesos existentes.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables. La ficha local `encargo-codex` excluye al ejecutor y las de integración y cierre corresponden a coordinación.
- `superpowers:test-driven-development` para empezar por el sujeto sin correo y la revocación, reproducir los rojos y añadir las pruebas de comportamiento antes de las ramas.
- `superpowers:systematic-debugging` para aislar el fallo de tipos, la complejidad, las representaciones no canónicas y los efectos de una sentencia que no afecta filas.
- `superpowers:verification-before-completion` para contrastar pruebas, recibos de mutación, bytes y limpieza.

## Bloqueado

La suite general terminó dos veces con rc 1. Pasaron 622 de 630 pruebas en 56 archivos. Los 8 fallos muestran el mismo error de pg, `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`, al usar la copia de consulta del BOE. Afectan a cita-documento (2), copia (1), escrito-nube (1) y normas (4). La conexión de solo lectura en `web/lib/boe/copia.ts:6-15` usa WEB_BOE_DATABASE_URL. PostgreSQL de cuentas usa WEB_DATABASE_URL y sí completó las transacciones. No comprobé el contenido de las variables ni cambié la configuración. No se acredita la puerta global ni el cierre de P1-SSO.

## Cambiado

- `web/lib/cuenta/oidc.ts` valida y copia la confianza, verifica firmas RS256 locales y calcula el índice por HMAC-SHA256 con huella JWK y kid.
- `web/lib/cuenta/sso.ts` crea, comprueba y consume intentos de un solo uso y retira el vínculo con la sesión del titular.
- `web/migraciones/029_e_sso.sql` añade vínculos por pertenencia e intentos por vínculo, con integridad referencial y borrados en cascada.
- `web/pruebas/cuenta-oidc.test.ts` contrasta el índice independiente, firmas y límites con claves efímeras y hora fija.
- `web/pruebas/cuenta-sso.test.ts` verifica PostgreSQL real en esquema aleatorio, navegadores separados, concurrencia, caducidad y rollback.
- `tmp_codex/RESULTADO.md` reúne decisiones, pruebas, límites y pendientes.

## Encontrado

- La configuración procede exclusivamente del servidor. Zod crea una instantánea privada, copia los 32 bytes de índice y mantiene la referencia a la clave pública. Cada fecha queda reducida a milisegundos antes de esperar. El emisor conserva ruta y barra final y el sujeto conserva espacios y caja. Se exige clave pública RS256 exportable para la huella y RSA de al menos 2048 bits. La cabecera admite alg, kid y typ opcional. Se rechazan referencias o claves incluidas. La sonda de fetch comprueba que la verificación local no intenta descargar claves.
- Una clave nueva, incluso con el mismo kid, o un kid nuevo con la misma clave producen otro índice. Es posible validar la firma nueva bajo la confianza nueva y aun así fallar ante el vínculo previo. No se prueban alternativas ni se actualiza el vínculo. El perfil personal y el correo quedan fuera de esta decisión. No se llama a la resolución de Google y Microsoft, que puede enlazar o crear cuentas.
- Solo una cuenta verificada con la pertenencia exacta y el vínculo vigente puede emitir o consumir. Los identificadores iniciales sirven para localizar. Se bloquean en orden cuentas, sesión del actor cuando procede, miembros, vínculo e intentos. El reloj de Postgres se consulta después de las esperas y al decidir. El ayudante interno de OIDC devuelve también la ventana firmada para volver a comprobarla después del borrado. La API de verificación devuelve solo índice o null. El booleano de consumo informa de una comprobación puntual.
- El nonce se devuelve tras COMMIT. Se guarda la huella, vínculo y plazo. El intento ajeno o de representación inválida se preserva. La prueba local rechazada se consume. Si se retira la pertenencia, la cascada elimina sus vínculos e intentos y la readmisión no los recupera. La retirada por el camino previo sí genera su propia actividad de despacho. La revocación SSO conserva cuentas, sesiones personales, retos, factores, roles y las demás pertenencias.
- La biblioteca jose acepta una representación distinta de los mismos bytes de firma en una sonda sintética. Se exige recodificación exacta de cada segmento. Los disparadores de prueba que omiten una sentencia sin lanzar excepción mostraron que hay que comprobar también cuántas filas se insertan o retiran. Los fallos técnicos salen sin causa y con mensaje neutro tras el rollback.
- Ninguna ruta, alta real de vínculos, botón, redirección, proveedor, reto, cookie, sesión ni autorización nueva. Antes de dar acceso quedan el intercambio de código con estado, navegador y PKCE, aprovisionamiento seguro, integración con G-MFA, restricción al despacho, revocación de retos y sesiones emitidos, registro de accesos y ensayo de extremo a extremo. Antes de desplegar se debe definir y probar rotación y revinculación verificable. Proveedor, cuentas, configuración real, custodias y gasto quedan en manos del propietario.

## Órdenes ejecutadas

Desde la raíz, con `TMPDIR="$PWD/tmp_codex"`. Salidas largas en `tmp_codex/salidas/`. Las órdenes pesadas se lanzaron una por invocación con límite externo de 290 s y 4 s de gracia. En los comandos de pruebas y mutación se fijó `GIT_DIR=/nonexistent`.

- rc 0 en `git status --short`, `git rev-parse HEAD`, lecturas con `head`, `tail`, `sed`, `grep` y `rg` de las reglas, guías, planes, decisiones, precedentes y configuración, incluida la búsqueda de P1-SSO indicada. Node v24.22.2 y pnpm 12.8.1. rc 0 en `node herramientas/pesado.mjs estado`.
- Desde el principal, rc 0 en cada `pjm brief`, `pjm search "P1-SSO"` (evt_c1ea7a03188d467eb2fd y evt_b73d46fef0334074afe8), `pjm search "revocación"` (sin resultados) y `pjm precheck` de cada fuente y de 029 (sin avisos).
- Diagnóstico auxiliar. `ps` denegado, sin usarlo para gestionar procesos. Búsquedas sin coincidencia de rutas opcionales de Prettier en raíz, ficheros internos de jose y notas de Stryker con rc 1. Se usaron las rutas instaladas de web. `pg_isready` rc 0. `psql -w` al catálogo local sin contraseña rc 2. Consulta de catálogo mediante `node --import ./pruebas/entorno.ts --input-type=module` y `enWeb` desde web rc 0, con configuración automática de pruebas. Ninguna lectura manual del fichero de entorno.
- Ediciones locales mediante heredoc, sed y Python, formato de los cuatro TypeScript con `web/node_modules/.bin/prettier --write`, rc 0. Sondas de jose con Node en memoria rc 0.
- Con prefijo `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` se ejecutaron los casos siguientes.

| Salida | Selección | rc | Observación |
|---|---|---:|---|
| rojo1 | cuenta-oidc y cuenta-sso | 1 | Ambas suites sin módulo oidc. |
| rojo2 | cuenta-oidc y cuenta-sso | 1 | 8 pruebas de OIDC pasan y falta el módulo sso. |
| rojo3 | cuenta-sso | 1 | Falta la relación vinculos_sso, 10 fallos. |
| rojo4 | cuenta-sso | 1 | Migración verde, 9 fallos con las operaciones aún ausentes. |
| rojo5 | cuenta-sso | 1 | Tras crear, 15 fallos y 2 éxitos. Faltan consumo, revocación y bloqueos. |
| verde1 | cuenta-oidc y cuenta-sso | 0 | 25/25. |
| focal1 | Siete ficheros del encargo | 0 | 110/110 al incluir la caducidad durante el borrado. |
| rojo6 | cuenta-oidc | 1 | El alias de la firma se aceptaba, 1 fallo de 9. |
| rojo7 | cuenta-sso | 1 | Inserción y retirada omitidas, 2 fallos de 25. |
| focal2 | Siete ficheros del encargo | 0 | 118/118 en 19,25 s. Incluye 9 pruebas OIDC y 25 SSO. |
| focal3 | Siete ficheros del encargo | 0 | 118/118 en 22,30 s, también con clave corta y huella de alias sembrada. |

- `pnpm -C web typecheck` rc 2 por nbf deliberadamente textual en una prueba, después tres pasadas con rc 0. `pnpm -C web lint` rc 1 por complejidad 12, después tres pasadas con rc 0 tras separar la ventana temporal.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-oidc.test.ts pruebas/cuenta-sso.test.ts pruebas/migraciones.test.ts pruebas/identidades.test.ts pruebas/cuenta-despacho.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts` rc 0 (focal1, focal2 y focal3).
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` rc 1 en dos ejecuciones, 58,22 s y 61,23 s de Vitest (completa y completa2). En ambas pasaron 622 de 630 y los ocho errores fueron de autenticación SASL en la copia del BOE. Véase Bloqueado. `pjm search "SASL"` y `pjm search "WEB_BOE_DATABASE_URL"` en el principal rc 0 sin coincidencias.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` rc 0, compilación y tipos de Next finalizados. `web/node_modules/.bin/prettier --check` sobre ambos módulos y ambas pruebas rc 0.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cita-documento.test.ts pruebas/copia.test.ts pruebas/escrito-nube.test.ts pruebas/normas.test.ts` rc 1. Selección independiente de las pruebas SSO, 4 éxitos y los mismos 8 errores SASL en 1,19 s (boe). No se sustituyeron credenciales ni se omitieron esas pruebas de la puerta global.

### Mutación y contraste de informes

Se ejecutó `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/oidc.ts` y la misma orden para `lib/cuenta/sso.ts` por separado. Tras los rojos adicionales y después de reforzar dos pruebas se repitió cada archivo con `--concurrency 4` para reducir la presión de 9 comprobadores y 8 ejecutores a 2 y 2. Se mantuvieron los umbrales y plazos de Stryker. Cada JSON se copió antes del siguiente trabajo. Los tiempos de la tabla son del ejecutor. La puntuación propia es K / (K + S + N), excluidos tanto los tiempos agotados como los mutantes que no compilan. K indica detectados, S supervivientes, N sin cobertura, T agotados y C errores de compilación de mutantes.

| JSON en salidas | rc | Tiempo | K | S | N | T | C | Sin agotados | Fuente |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| oidc1.json | 0 | 87 s | 78 | 1 | 0 | 22 | 29 | 98,73 % | Intermedia |
| sso1.json | 0 | 122 s | 104 | 6 | 1 | 16 | 48 | 93,69 % | Intermedia |
| oidc2.json | 0 | 118 s | 94 | 4 | 0 | 0 | 31 | 95,92 % | Final |
| sso2.json | 0 | 121 s | 119 | 14 | 0 | 0 | 48 | 89,47 % | Final |
| oidc3.json | 0 | 81 s | 95 | 3 | 0 | 0 | 31 | 96,94 % | Final, pruebas reforzadas |
| sso3.json | 0 | 104 s | 122 | 11 | 0 | 0 | 48 | 91,73 % | Final, pruebas reforzadas |

La copia de cada informe con `cp`, el recuento en Node y el contraste de bytes con `Buffer.equals` y `shasum -a 256` terminaron con rc 0. Un fichero mutado por ejecución. Los primeros JSON corresponden a fuentes anteriores de 4166 y 7410 bytes. Los dos últimos de cada módulo coinciden byte por byte con la fuente entregada. No hubo exclusiones manuales ni cambios en la configuración de mutación.

- `oidc.ts` tiene 4520 bytes, SHA-256 `9c47a623abfea8830761b242c42b6eb04a1f5b16a50565e8b61392e363b2af78`.
- `sso.ts` tiene 7659 bytes, SHA-256 `42cb862d676ba61f4a59c1d0e1a8f25ada19721d593faac680340676a8921e13`.

Los ficheros `*-resumen.txt` y `*-contraste.txt` de salidas detallan los estados, identificadores, líneas y sustituciones. Se compararon mutador, texto, posición y sustitución porque cambió la numeración. De 22 agotados iniciales de OIDC se detectaron 18 en la segunda ejecución, 3 sobrevivieron y desapareció el mutante 57 de la expresión regular al exigir la recodificación. En SSO se detectaron 3 de los 16 agotados iniciales y sobrevivieron 13. El mutante sin cobertura 132 de SSO pasó a 135 y se detectó. Las terceras pasadas mantuvieron idéntico código de producto y añadieron prueba de clave RSA corta (detecta 22 de OIDC) y de huella sintética para el alias del nonce (detecta 48, 50 y 53 de SSO). Ningún agotado se contabiliza como detectado.

Supervivientes finales y límites de la evidencia

- OIDC 12 en línea 18 omite el tipo público. Las claves privadas probadas se excluyen también por uso. El 96 en línea 139 vacía requiredClaims mientras las demás validaciones siguen exigiendo los campos. El 126 en línea 153 vacía el catch interno y la envoltura pública sigue normalizando a null.
- SSO 15 en línea 33, 73 en línea 112 y 154 en línea 200 omiten el rechazo temprano al faltar miembro, intento o sesión. La cascada o las comprobaciones posteriores impiden observar una aprobación en esos casos.
- SSO 42 y 43 en línea 78 quitan un ancla del alfabeto. El 51 en línea 81 elimina la longitud decodificada. La recodificación y la otra comprobación de longitud siguen limitando las representaciones.
- SSO 93, 95, 96, 98 y 100 en línea 133 alteran igualdades o la comparación final con el inicio de la ventana. Se probó la caducidad real tras bloquear y durante el borrado. No se forzó coincidencia exacta al milisegundo en el reloj real ni retroceso del reloj del servidor. Los bordes de la verificación OIDC sí usan una fecha fija.

### Limpieza y sonda final

- Catálogo de esquemas desechables con `enWeb` y `pg_namespace`, rc 0. Antes había cero. Los agotados iniciales coincidieron con cuatro esquemas residuales en cada primera ejecución. Tras terminar los procesos se verificaron los nombres, las dos tablas, la huella de esta 029 y las cuentas sintéticas de cada esquema antes de retirar exclusivamente esos ocho con `DROP SCHEMA ... CASCADE` (rc 0). Listados en `catalogo1-identificados.txt`, `catalogo2-identificados.txt` y sus respectivos `-limpios.txt`. Los sucesivos esquemas se limpiaron automáticamente. Después había cero, `cmp salidas/antes.txt salidas/despues.txt` desde tmp_codex rc 0. Ningún esquema ajeno retirado.
- Sonda posterior indicada desde web con `GIT_DIR=/nonexistent node --input-type=module`, rc 0 en ambas ejecuciones. Firma y nonce locales true, sin correo true, lista de faltantes vacía. Segunda compilación por la cola, rc 0 (build2). `git status --short` y `git diff --check` rc 0. Los cinco archivos nuevos están sin añadir al índice, por lo que la comprobación de diff no los cubre. Se comprobaron directamente los archivos y los informes.

Siguiente paso: coordinación debe restablecer la autenticación de la copia del BOE y repetir la suite completa antes de decidir la integración, confirmar 029 y mantener P1-SSO abierta.
