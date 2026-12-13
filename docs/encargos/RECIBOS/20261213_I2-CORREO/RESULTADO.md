# I2-CORREO · Retirada del permiso de Gmail

Worktree n8nJuridico-wt-correo, base local `8653566`. Sin commit, cambios de rama, migraciones de producto ni cambios de rutas.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables. La ficha local `encargo-codex` reserva su uso al coordinador.
- `superpowers:test-driven-development` para comparar la base y los fallos nuevos antes de tocar el catálogo y el buzón.
- `superpowers:systematic-debugging` para diagnosticar las dependencias, la clave foránea de identidades y el tratamiento de errores de lectura.
- `superpowers:verification-before-completion` para separar pruebas locales, descubrimiento y comprobaciones pendientes.

## Bloqueado

- No se cumplió íntegramente la condición de red externa. Faltaba `web/node_modules`, la instalación offline no encontró `shebang-regex@3.0.0` y copié dependencias locales del mismo manifiesto y lockfile. En el primer test de base pnpm reinstaló automáticamente paquetes de registry.npmjs.org. Se ve en `tmp_codex/salidas/base.txt`. A partir de ahí fijé modo offline en pnpm y desactivé la reinstalación automática. No hubo consultas a proveedores de correo ni llamadas a Anthropic.
- El coordinador tiene pendientes los recorridos con y sin conexiones. Solo se pide descubrimiento, sin servidores. Tampoco se verificaron cuentas externas, disponibilidad o versión real de Graph, consentimiento externo ni revocación remota. No se activaron sincronización ni envíos.

## Cambiado

- `web/lib/integraciones/activas.ts` excluye Gmail con independencia de las mayúsculas y de la bandera.
- `web/lib/integraciones/servicios.ts` conserva la ficha de retirada con ámbito vacío y rechaza el alta antes de componer la URL.
- `web/lib/correo/buzon.ts` admite solo Outlook, limita ambas respuestas y conserva los dos controles de permiso y recurso.
- `web/pruebas/conexiones.test.ts` cubre banderas, catálogo, POST, retorno firmado, acceso histórico y DELETE con sesión y aislamiento de sujeto, proveedor y cuenta.
- `web/pruebas/buzon.test.ts` cubre rechazos, parámetros y cabeceras de Graph, selección, límites, privacidad y carreras con Outlook.
- `web/pruebas/cotejo.test.ts` reproduce la procedencia histórica en el esquema efímero y comprueba la copia única tras añadir Outlook.
- `web/recorridos/buzon.spec.ts` exige ausencia de Gmail, rechazos 404 y mantiene los dos estados y las pruebas de consentimiento y accesibilidad de Outlook.
- `web/recorridos/permisos-pendientes.spec.ts` pasa foco y captura a Outlook y cuenta las opciones más la local.
- `web/recorridos/integraciones.spec.ts` exige 13 filas activadas o dos apagadas, seis de Google y siete de Microsoft.
- `tmp_codex/RESULTADO.md` recoge decisiones, resultados y pendientes.

## Encontrado

- En la base local se reprodujeron el ámbito restringido y el host de Gmail. El catálogo conserva 14 fichas. Para cuentas nuevas con banderas activadas se esperan 13. La pantalla mantiene visible una conexión histórica para retirarla.
- El retorno de OAuth consume la solicitud antes de comprobar disponibilidad. Se probó con cookie firmada, sesión de PostgreSQL y el contexto de petición de la versión instalada de Next.js. Este último usa módulos internos de Next que conviene revisar si se actualiza. La prueba comprueba que la solicitud no se reutiliza y no se genera aviso de canje. La retirada autenticada deja la revocación pendiente al mantenerse el bloqueo local de proveedores.
- El primer montaje de otra identidad chocó con la clave foránea de conexiones. Se insertaron identidades sintéticas válidas. La clave primaria de identidades impide repetir el mismo sujeto y proveedor en dos cuentas.
- Se mantuvieron el contrato y los esquemas históricos. El cotejo parte de un original local cifrado. Solo se sustituye su procedencia local en una transacción de prueba.
- Pendiente del coordinador con E y C, fuera de alcance, `web/app/legal/[pagina]/page.tsx:72-73` sigue diciendo «Lectura de Gmail y Outlook». Revisar también `web/.env.example:26`, `web/README.md:218-220` y `web/INTEGRACIONES.md:120-131`. Confirmar Graph antes de usar cuentas externas. CASA, cuentas y gastos quedan reservados al propietario.

## Órdenes ejecutadas

Se usó `TMPDIR="$PWD/tmp_codex"`, salidas en `tmp_codex/salidas/` y límite de 278 segundos más 6 de gracia para las comprobaciones largas. Se agrupan las consultas locales repetidas por finalidad.

| Orden o grupo de consultas | rc | Resultado |
| --- | --- | --- |
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `mkdir -p tmp_codex/salidas` | 0 | Base limpia y directorio de trabajo |
| `rg` en la memoria local por I2-CORREO y pesado.mjs, `head`, `sed`, `grep`, `cat` y `wc` en AGENTS.md, docs/README.md, trampas, plan, D2/D3/D7, I0, skills, guías Next, fuentes y pruebas | 0 | Normas y contrato revisados |
| `rg -ni 'gmail.readonly\|I2-CORREO' docs/` | 0 | Plan 7 |
| Desde el principal, `pjm brief` y `pjm search "I2-CORREO"` | 0 y 0 | Sin coincidencias en la búsqueda |
| `node --version`, `pnpm --version`, `which pnpm node pjm timeout` | 0 | Node 24.22.2 y pnpm 12.8.1 |
| `ls`, `du`, `df`, `rg --files` y `wc` de diagnóstico | 0 y 1 | Faltaban node_modules, rutas iniciales de guías y reports. entrada.ts está en integraciones y Vitest usa .mts |
| `pnpm -C web install --offline --frozen-lockfile` | 1 | Faltaba snapshot en almacén local |
| `cmp web/pnpm-lock.yaml ../n8nJuridico/web/pnpm-lock.yaml` y `cmp web/package.json ../n8nJuridico/web/package.json` | 0 y 0 | Idénticos |
| `cp -cR ../n8nJuridico/web/node_modules web/` | 0 | Copia local de dependencias |
| `node herramientas/pesado.mjs estado` | 0 | Consulta repetida para distinguir cola y trabajo |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/conexiones.test.ts pruebas/buzon.test.ts pruebas/cotejo.test.ts` | 0 | Base 24/24. Reinstalación automática ya indicada |
| `ps -axo pid,ppid,command` | 1 | Denegado en sandbox al comprobar la reinstalación. Ya había terminado al consultar la cola |
| `pnpm -C web config get offline` | 0 | true |
| `python3` para ediciones acotadas, `cat` para añadir pruebas y redactar este recibo | 0 | Sin scripts permanentes |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/conexiones.test.ts` | 1, 1, 0 | Primer rojo con FK del montaje. Segundo rojo por bandera, ámbito, POST 503 en vez de 404, aviso de canje y acceso vigente. Verde 19/19 |
| `pnpm -C web exec prettier --write --print-width 110 pruebas/conexiones.test.ts` y `pnpm -C web exec prettier --print-width 105 --write pruebas/buzon.test.ts pruebas/conexiones.test.ts` | 0 y 0 | Formato de pruebas |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/buzon.test.ts pruebas/cotejo.test.ts pruebas/correos.test.ts` | 1 | Cuatro rojos, se construía URL de Gmail y faltaban las tres funciones extraídas |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/buzon.test.ts pruebas/conexiones.test.ts pruebas/cotejo.test.ts pruebas/correos.test.ts` | 0 | 41/41 antes del caso adicional de flujo |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/integraciones/activas.ts,lib/integraciones/servicios.ts'` | 0 | activas.ts 100 % (11 muertos, 1 error de compilación), servicios.ts 100 % (114 muertos, 9 plazos agotados, 60 errores de compilación). Sin supervivientes. Aun excluyendo los plazos del numerador, 114/123 = 92,68 % |
| `node -e` sobre el informe JSON de Stryker | 0 | Desglose de estados antes de la siguiente ejecución |
| `node --input-type=module -e` con un flujo sintético fallido | 0 | Se reproduce que cancelar propaga el error original |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/buzon.test.ts` | 1 y 0 | El fallo al cancelar exponía el mensaje sintético. Se convierte en 502 genérico igual que el fallo de lectura. Verde 8/8 |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/correo/buzon.ts'` | 0 | 97,22 %, 35 muertos, 0 plazos agotados, 1 superviviente y 26 errores de compilación. El superviviente cambia null por undefined en el catch de accesoVigente, ambos producen el mismo 409 en la comprobación inmediata |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | 41 archivos, 246/246 pruebas locales en 22,09 s, incluida la suite de .eml y adjuntos |
| `pnpm -C web typecheck` | 0, 0, 0 | Sin diagnósticos |
| `pnpm -C web lint` | 0 y 0 | Sin avisos |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | Next.js 16.5.1, compilación y 22/22 páginas estáticas |
| `pnpm -C web exec playwright test --list` | 0 y 0 | Descubrimiento de 146 pruebas en 30 archivos. No se ejecutó el navegador |
| `pnpm -C web config get verify-deps-before-run` | 0 | false durante las verificaciones posteriores a la base |
| `rg -n 'gmail\.(readonly\|send\|modify\|compose)\|Mail\.(Send\|ReadWrite)\|gmail\.googleapis\.com' web/lib web/app` | 0 y 1 | Dos coincidencias en la base y ninguna en el resultado |
| `rg -c '^    servicio:' web/lib/integraciones/servicios.ts` | 0 | 14 fichas |
| `git diff --stat`, `git diff --check`, `git status --short`, `git check-ignore` y revisión del diff por archivo | 0 | Nueve rutas versionadas permitidas. Recibo y salidas ignorados |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/integraciones/activas.ts,lib/integraciones/servicios.ts'` repetida al cierre | 0 | Misma puntuación y recuentos en 3 min 5 s. Los nueve plazos agotados de servicios.ts corresponden a las líneas 41, 51, 81, 91, 121, 131, 141, 151 y 170. No se cuentan como muertes comprobadas |
| `git diff --name-only`, `wc`, `grep`, `head`, `tail`, `date` y comprobación con `python3` de rutas, secciones y pie | 0 | Salidas locales y cierre revisados |

Siguiente paso: El coordinador debe revisar la incidencia de pnpm, ejecutar los recorridos con ambas configuraciones y coordinar los textos y la validación externa de Graph antes de habilitar cuentas.
