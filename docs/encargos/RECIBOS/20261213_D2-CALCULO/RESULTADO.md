# D2-CALCULO · Propuestas civiles con calendarios sintéticos

Worktree en `f7eec03`. Sin commit. No acredita vigencia normativa, publicaciones ni validez jurídica.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo. Revisé las guías locales. `encargo-codex` e `integrar-encargo` corresponden al coordinador. `cierre-de-sesion` remite a Codex a este recibo.
- `superpowers:test-driven-development` para probar primero los contratos, el recorrido y los límites.
- `superpowers:systematic-debugging` para diagnosticar las dependencias, la espera en cola y la complejidad detectada por ESLint.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, cobertura, mutación por fuente y coincidencia entre zonas.

## Bloqueado

No hay impedimento para la propuesta sintética. El uso real queda pendiente del coordinador y del propietario según D0. El coordinador debe cerrar #0036, verificar la versión normativa aplicable y comprobar las publicaciones nacionales, autonómicas y locales. El propietario debe validar jurídicamente la sede, las excepciones y habilitaciones. Si difieren tribunal y domicilio profesional y sigue sin determinarse qué sede rige, el llamador debe pasar `sedeConfirmada: false`. Este contrato recibe una sola sede y carece de datos para detectar la discrepancia.

## Cambiado

- `src/plazos/calendario.ts` valida la colección anual estricta con zod, unicidad de sede y año, tres ámbitos y fechas válidas sin duplicados internos.
- `src/plazos/calculo.ts` propone el vencimiento civil en UTC, explica cada decisión y separa la referencia de presentación. No hay persistencia, red ni reloj del sistema.
- `tests/plazos/calendario.test.ts` cubre validación estricta, versiones, coincidencias, años y sedes.
- `tests/plazos/calculo.test.ts` prueba el contrato discriminado, las cinco jurisdicciones y una desconocida, abstenciones, límites, calendario, desglose y presentación.
- `tmp_codex/RESULTADO.md` documenta decisiones, pruebas, incidencias y dependencias.

## Encontrado

### Alcance y decisiones

- Plan 6 y D0, líneas 19–34, 55–75 y 242. El antecedente A13-02 (recibo de A13, línea 42) y `pjm search "inhábiles"` confirman la reserva de #0036. Las pruebas usan únicamente datos inventados. `LEC-D0-20261213` identifica el informe del 13/12/2026. Solo se calcula civil y para comunicación efectiva posterior al 23/12/2022. Las otras cuatro jurisdicciones válidas se abstienen con `regla_no_verificada` (#0037).
- `calendario` valida la lista. Las claves de sede y los identificadores se cotejan literalmente, sin espacios externos. Un ámbito omitido, una fecha imposible, una clave repetida o una cantidad que no sea entera positiva segura invalidan la entrada. Una lista anual ausente de la colección, una sede ajena o un ámbito pendiente, aun con fiestas anotadas, impiden cubrir ese año. Se exigen también el año de la comunicación y los intermedios. Cada fuente identifica año, CCAA, municipio, ámbito, fuente, versión del boletín y versión anual.
- La comunicación marca el origen del desglose. Se empieza a contar al día siguiente. En meses y años el paso nominal conserva el ordinal solicitado y usa una fecha ISO existente. Si falta ese ordinal se explicita el ajuste al fin del mes. Solo se excluyen días a partir de la fecha nominal. Se limita el cálculo al año ISO 9999 y un desbordamiento del vencimiento da `fuera_de_rango`.
- Agosto urgente conserva fines de semana y festivos. Por prudencia, la urgencia que toca Navidad, incluso en la comunicación, dentro de un plazo por meses o años, o al buscar la presentación, da `regla_no_verificada`. Si únicamente falta cobertura posterior o se acaba el rango ISO tras un vencimiento comprobado, la fecha de presentación queda en `null`. No debe mostrarse como fecha utilizable. Las 15:00 de LEC 135.5 son una referencia separada para presentación sujeta a plazo.
- D2-LEXNET debe determinar antes `comunicacionEfectiva`, incluida la revisión de LEC 162.2. No se deduce de la descarga ni se resuelven notificación presunta, plazos de horas, interrupciones o habilitaciones particulares. D2-AGENDA debe mostrar desglose, versiones, fuentes y referencia separada, obtener confirmación humana explícita antes de guardar y volver a calcular y confirmar si cambia una entrada o versión. El cálculo no acepta un indicador para guardar.

### Cómputo administrativo pendiente, sin implementar

- Recoger la sede del órgano y el domicilio de cada interesado, con CCAA y municipio de cada lugar. Mantener un plazo individual por interesado cuando haya varios.
- Determinar si el origen es notificación, publicación o silencio y su fecha aplicable. Aplicar LPAC 30.2–5 a días hábiles, comienzo al día siguiente, meses y años de fecha a fecha, falta de ordinal y prórroga del último inhábil.
- Aplicar LPAC 30.6. Basta que el día sea inhábil en la sede del órgano o en la residencia del interesado para excluirlo. Exigir para ambos territorios los calendarios anuales publicados antes de comenzar el año en los diarios oficiales, incluidas las entidades locales, conforme a LPAC 30.7. No trasladar automáticamente las excepciones civiles.

## Órdenes ejecutadas

Salidas completas de pruebas y diagnósticos en `tmp_codex/salidas/`. Se fijó `TMPDIR="$PWD/tmp_codex"`, se desactivaron los tests en vivo y se retiraron del entorno de pruebas las variables de conexión heredadas. Los procesos largos llevan `timeout -k 6s 285s`. La primera espera en la cola por defecto agotó ese límite sin ejecutar Vitest. Las siguientes tandas usaron la cola aislada documentada en `docs/conocimiento/paginas/cola-pesados.md:11`, con `N8N_PESADO_DIR="$TMPDIR/pesado"` y el cupo calculado por `pesado.mjs`.

### Inspección y preparación

- rc 0 en `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, lecturas con `cat`, `head`, `tail`, `grep`, `sed`, `rg` y `wc` de instrucciones, skills, documentación, memoria y configuración. Se leyeron AGENTS, mapa, páginas citadas, plan, diseño, D7, D27, D35, D0, contrato de agenda, fechas ISO, guía Next de Vitest y scripts de verificación.
- rc 0 en `rg -ni 'inhábiles|D2-CALCULO' docs/`. Desde el principal, rc 0 en `pjm brief`, `pjm search "inhábiles"`, `pjm search "0037"` (sin coincidencias), `pjm precheck src/plazos/calculo.ts`, `pjm precheck src/plazos/calendario.ts`, `pjm precheck tests/plazos/calculo.test.ts` y `pjm precheck tests/plazos/calendario.test.ts` (sin avisos).
- rc 1 en `ls src/plazos tests/plazos` y `rg -ni 'calcularPlazo|plazoProcesal' src web/lib/agenda` antes de crear los módulos. Las consultas iniciales con `ls` a dependencias ausentes devolvieron 1. rc 0 en `command -v` de las herramientas usadas, `node -v` (24.22.2), `pnpm -v` (12.8.1), `df -h .`, `uname -a`, `cmp` de manifiesto, lock y guía de Vitest frente al principal, y comprobaciones puntuales de fechas y zod con `node -e`.
- La instalación sin red falló por `ERR_PNPM_NO_OFFLINE_TARBALL`. Tras copiar las dependencias ignoradas del principal, pnpm reconstruyó automáticamente la instalación desde el registro de paquetes durante el primer intento. No se consultaron APIs de producto, de pago ni de Anthropic.
- rc 0 en `node herramientas/pesado.mjs estado`, lectura de estado de tickets con Node y `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db`. El contenedor Postgres 17 figura sano en el puerto 5433. `ps -p 77548,27283,37483 -o pid,etime,stat,comm` y la comprobación de `ps` sobre el propio shell fueron denegadas por el entorno (rc 127 al reproducirlo). El verificador local usa `entornoPostgres`, valida el destino 127.0.0.1:5433 y crea y elimina su propia base `verif_*`. No se usó la base del proyecto.

### Pruebas y diagnóstico

- El rojo inicial de las dos suites fue la ausencia de módulos. Con la estructura básica se observaron 32 fallos de comportamiento (29 de cálculo, 3 de calendario). El calendario aceptaba entonces días duplicados, fechas de otro año y dos ediciones de la misma sede. Las nuevas pruebas del límite ISO también fallaron antes de implementar el recorrido. Pasaron 25 pruebas de calendario y luego 76 de los dos módulos. Se añadió después el caso de un ordinal existente que coincide con el fin del mes.
- La primera verificación detectó complejidad 11 en `resolver` para un máximo de 10. Se extrajo la comprobación de años intermedios y se aisló el predicado de Navidad. Pasó la siguiente verificación con 1284 pruebas y una omitida.
- En esta versión, `pnpm test -- tests/plazos` pasa el separador a Vitest y lanza la suite general. En las dos zonas, las primeras ejecuciones en verde tuvieron 1228 pruebas aprobadas y 57 omitidas. En la tanda final se aprobaron 1229 y se omitieron 57 (60 archivos aprobados y 8 omitidos), sin `DATABASE_URL`. La orden sin el separador comprueba solo los dos archivos pedidos.
- Comprobación adicional con `node --import tsx -e` y `cmp` (rc 0). Se precalcularon listas de días hábiles sintéticos y se contrastaron 21 912 combinaciones por zona de 2023 a 2027, con 17 256 propuestas y 4656 abstenciones por zona. Los resultados completos serializados tienen el mismo SHA-256 en UTC y Europe/Madrid, `75b34de8f5ab4e27d997b2a4d3e3cb0670e5b4636991855a5837145c1252bec4`. Otra prueba puntual con Node procesó 315 variantes de forma sin excepciones (rc 0).
- Tanda final focal en UTC y Europe/Madrid sin `.git`, 77/77 por zona. Verificación final con base temporal, 68 archivos aprobados, 1285 pruebas aprobadas y una omitida fuera de plazos. Pasaron tipos, lint, cobertura y duplicados. `node -e` sobre `coverage/coverage-final.json` (rc 0) confirmó en cálculo 117/117 sentencias, 84/84 ramas y 18/18 funciones, y en calendario 13/13 sentencias, sin ramas instrumentadas y 7/7 funciones. El único clon detectado está en `cache/migrate.ts` e `indice/cargar.ts`, fuera del encargo.
- La primera mutación se cortó por el límite de tiempo con un solo ejecutor y 266/330 mutantes procesados en el último mensaje. No se le atribuye puntuación. Tras comprobar la liberación del turno, se retiró su directorio temporal con `mv` y `node -e` (rc 0). La repetición obtuvo tres ejecutores de la cola, manteniendo el mismo alcance y umbral.
- Primera tanda completa de Stryker (`mutar-final.txt`), 100 % en calendario y 96,60 % en cálculo. Se revisó el JSON con Node (rc 0). Entre los supervivientes había cambios en el límite para años y en la cita de LEC 131.3. Reforcé los casos existentes para comprobar el desbordamiento de un año desde enero de 9999 y evitar atribuir la excepción de agosto al agosto ordinario o a enero urgente. Repetí las órdenes sobre las aserciones finales.
- Stryker de cierre, solo las dos fuentes, rc 0 en 2 min 6 s. Informe `reports/mutation/mutation.json` contrastado con Node (rc 0). Global 98,28 %. En `calendario.ts`, 100 % con 27 mutantes eliminados y 2 descartados por compilación. En `calculo.ts`, 98,06 % con 201 eliminados, 1 por tiempo, 4 supervivientes y 95 descartados por compilación. Cero sin cobertura. Sobrevivieron cambios de desigualdad en los límites de cantidad, último día ISO, último año a comprobar y 24 de diciembre (`calculo.ts:85,152,167,183`). El mutante que vació el bucle de la línea 152 agotó su tiempo. El umbral del 85 % se supera por archivo. Estos resultados no prueban la corrección jurídica.

| Salida en salidas/ | Orden | rc |
|---|---|---:|
| deps.txt | `pnpm install --offline --frozen-lockfile --ignore-scripts` | 1 |
| dependencias.txt | `rsync -a --exclude=.cache --exclude='.vite*' ../n8nJuridico/node_modules/ node_modules/` | 0 |
| rojo-cal.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/plazos/calendario.test.ts` | 124 |
| rojo-ambos.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 1 |
| rojo-reglas.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test tests/plazos` | 1 |
| verde-cal.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test tests/plazos/calendario.test.ts` | 0 |
| rojo-limite.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test tests/plazos/calculo.test.ts -t 'limita el recorrido'` | 1 |
| verde-ambos.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test tests/plazos` | 0 |
| verificar-inicial.txt | `pnpm verificar --sin-mutantes` | 1 |
| verificar-2.txt | `pnpm verificar --sin-mutantes` | 0 |
| mutar-1.txt | `pnpm mutar --mutate src/plazos/calendario.ts,src/plazos/calculo.ts` | 124 |
| contraste-utc.txt | `TZ=UTC GIT_DIR=/nonexistent node --import tsx -e "$(cat tmp_codex/salidas/contraste.txt)"` | 0 |
| contraste-madrid.txt | `TZ=Europe/Madrid GIT_DIR=/nonexistent node --import tsx -e "$(cat tmp_codex/salidas/contraste.txt)"` | 0 |
| utc-1.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 0 |
| madrid-1.txt | `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 0 |
| utc-final.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 0 |
| madrid-final.txt | `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 0 |
| verificar-final.txt | `pnpm verificar --sin-mutantes` | 0 |
| focal-utc.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test tests/plazos` | 0 |
| focal-madrid.txt | `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test tests/plazos` | 0 |
| mutar-final.txt | `pnpm mutar --mutate src/plazos/calendario.ts,src/plazos/calculo.ts` | 0 |
| mutar-cierre.txt | `pnpm mutar --mutate src/plazos/calendario.ts,src/plazos/calculo.ts` | 0 |
| focal-utc-cierre.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test tests/plazos` | 0 |
| focal-madrid-cierre.txt | `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test tests/plazos` | 0 |
| utc-cierre.txt | `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 0 |
| madrid-cierre.txt | `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test -- tests/plazos` | 0 |
| verificar-cierre.txt | `pnpm verificar --sin-mutantes` | 0 |

- rc 0 en `git diff --check`, `git diff --cached --check`, `git ls-files --others --exclude-standard` y `git status --short --untracked-files=all`. Los dos diff están vacíos porque los cuatro archivos son nuevos y siguen sin añadir. Se comprobaron directamente con `rg -n '[[:blank:]]+$|^(<<<<<<<|=======|>>>>>>>)' src/plazos tests/plazos` (rc 1, sin coincidencias). El recibo y los registros quedan ignorados por Git. Las escrituras de los archivos permitidos y las lecturas finales del recibo dieron rc 0.

Siguiente paso: auditar la entrega y mantener la propuesta en pruebas sintéticas hasta cerrar #0036 y la validación jurídica de sede y excepciones.
