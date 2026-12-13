# A10 · Barrido de la rama web previo a D7

**NO FUSIONABLE** en el estado examinado. El lint de la raíz termina con código 2 cuando solo están instaladas las dependencias de la raíz. Reproduje el fallo y aislé su causa en una copia mínima. Hay un P1, cinco P2 y tres P3. La revisión de seguridad queda parcial.

13/12/2026 · Base común `c1acab92a803e8b8e5661b5c37b90bea6aa5c86a` · Web `f6871cc3f5322cac5070d5818cc2bada7181a134` · HEAD y main `3964ea3a20ad5d56cc506f5f51c5779f7c33df45`. Las rutas bajo `web/` se refieren a ese objeto Git. Las demás, a HEAD. Hay 47 commits, 394 altas bajo `web/`, 51.668 inserciones y cero rutas fuera. Main carece de árbol web. Las dos listas de rutas coinciden. Véanse órdenes 11, 18–20, 49, 116 y 118.

## Skills usadas

- `superpowers:using-superpowers` para delimitar el trabajo. Consulté las reglas locales. `encargo-codex` reserva la preparación al coordinador y `cierre-de-sesion` remite al ejecutor a este recibo. No procede integrar.
- `superpowers:requesting-code-review` para fijar los SHA y pedir una revisión independiente de pruebas. Contrasté sus tres observaciones con el código de la rama y una sonda de texto.
- `superpowers:verification-before-completion` para repetir el ensayo de ESLint, comparar salidas, verificar alcance y revisar Git. TDD no aplica al barrido de lectura.

## Bloqueado

- La parte de seguridad se limita al inventario estático de controles y requisitos. No hice búsqueda de vulnerabilidades ni pruebas de inyección SQL, abuso de sesión, evasión de controles o fugas entre despachos. Quedan sin dictamen la eficacia de los controles y el aislamiento efectivo. El inventario no acredita §20.
- Sin red, APIs, BD, instalación ni ejecución de la aplicación. No se ejecutaron CI, `pnpm verificar`, Vitest, Playwright, Stryker ni restauraciones. El ensayo local de ESLint usa dos configuraciones reales y una muestra mínima de archivos. No es una ejecución de la fusión. No repetí el ensayo de Git ni gitleaks del coordinador. La auditoría D7 sigue pendiente y no se modifica `AUDITADO_HASTA`.
- Licencias contrastadas con metadatos locales para las 50 dependencias directas. Faltan 118 fichas del conjunto de 574 entradas únicas del lock, incluidos paquetes de otras plataformas y herramientas del gestor. No se infiere su licencia.

## Cambiado

- `tmp_codex/RESULTADO.md` recoge dictamen, pruebas, límites y decisiones.
- `tmp_codex/salidas/` contiene sondas, muestras y registros por orden. `ordenes.txt` y `qa-ordenes.txt` registran los comandos y sus códigos. Ningún cambio versionado ni en el índice.

## Encontrado

Las referencias R remiten a la orden exacta y salida de `salidas/ordenes.txt`. Para repetir los extractos desde la raíz, usar `w=f6871cc3f5322cac5070d5818cc2bada7181a134` y `d=tmp_codex/salidas`. Las sondas de calidad leen los objetos de R69–70 sin importar código del producto. En las pruebas de ausencia se indica el patrón buscado. Un resultado vacío se limita al conjunto consultado.

### P1 · La instalación de la raíz deja roto el lint

`.github/workflows/verificar.yml:71-73` instala con el lock raíz y arranca `verificar.mjs ci`. `herramientas/lib/verificar.mjs:11,15` incluye lint y `herramientas/verificar.mjs:167-174` ejecuta `pnpm lint`. `package.json:16-17` invoca ESLint sin acotar las rutas. `eslint.config.mjs:20-33` deja entrar `web/`. ESLint 10.16.0 carga la configuración anidada `web/eslint.config.mjs:1-4`. Sus plugins pertenecen a la instalación independiente de `web/package.json:49,63-69`. El resultado depende de que el desarrollador ya haya instalado la web.

**Prueba R103–104 y R117**. Ejecutar `sh "$d/ensayar-lint.sh"` con los módulos de la raíz ya presentes en el repo principal. El script extrae ambas configuraciones por SHA y usa un fichero de control y `web/vitest.config.mts`. Con `GIT_DIR=/nonexistent` se obtuvo `v10.16.0`, `antes rc=2`, `ERR_MODULE_NOT_FOUND: Cannot find package '@next/eslint-plugin-next' imported from …/web/eslint.config.mjs`. Añadir solo `'web/**'` a `globalIgnores` en la copia dio `rc=0`. El script requiere ambos resultados y terminó a 0. No se tocó la configuración real.

**Para integrar** en la tanda 0, excluir `web/**` del lint raíz y exigir en CI una etapa independiente con `pnpm -C web install --frozen-lockfile`, typecheck, lint y las pruebas propias. Preparar las condiciones de la web para build y recorridos con datos ficticios y base aislada según `web/README.md:13-20` y plan paralelo 63-64,87. Repetir la verificación de raíz desde instalación limpia. Evitar que la exclusión deje la web sin comprobar. `tsconfig.json:27-40`, `vitest.config.ts:9,15` y `.jscpd.json:2` ya acotan sus entradas. `docs/README.md:52` admite la carpeta. La comprobación de lock de `herramientas/verificar.mjs:85-86` solo menciona el de raíz. Incorporar el de web a la cobertura de CI. R27, R29, R35–38, R57, R85 y R112.

### P2 · Antes de datos reales

**1. El chat guarda por defecto el historial personal.** `web/app/api/chat/route.ts:19-30,72-79` registra el resultado final válido. `web/lib/chat/historial.ts:98-106` persiste los primeros 120 caracteres como título inicial, la pregunta y el JSON de respuesta. `web/migraciones/001_cuentas_y_consultas.sql:38-55` registra fechas. El archivo compartido sí selecciona el turno, mediante una referencia al historial personal en `web/migraciones/002_expedientes.sql:48-55`. El plan de empresa, líneas 132 y 503-509, propone consulta privada sin guardar por defecto, historial opcional de 30 días y política propia para lo archivado. Separar ambos ciclos antes de purgar para conservar lo incorporado al asunto.

Prueba R52, R69, R94 y R110. `git grep -nE 'await guardarTurno|INSERT INTO conversaciones|INSERT INTO turnos|turno_id uuid NOT NULL REFERENCES turnos' "$w" -- web/app web/lib web/migraciones` devuelve `route.ts:24`, `historial.ts:98,102` y `002_expedientes.sql:51`. R94 dio 1, sin coincidencias de borrado directo de esas tablas ni intervalos literales de 30 o 90 días. No atribuyo conservación perpetua a instalaciones externas.

**2. Falta cerrar la conservación y supresión de expedientes, correo y restos.** `web/README.md:106,112,184,208` reconoce almacenamiento provisional, posibilidad de ficheros sin ficha y ausencia de borrado de expedientes. `web/migraciones/003_documentos.sql:2-10` y `016_correos.sql:1-11` separan fichas de originales. El borrado de una fila no demuestra la eliminación de sus bytes, derivados ni copias. §22 líneas 509-516 requiere validar calendario, excepciones, supresión y restauración. Acordar conciliación del almacén, plazos y prueba de no reaparición. El plazo de 24 horas para restos y la ventana de 30 días para copias son propuestas. No se observó un resto real.

Prueba R39, R95 y R110. `git show "${w}:web/README.md" | rg -n 'archivo huérfano|No se ofrece borrado|cifrados sin registrar'` localiza 112, 184 y 208. `git show "${w}:web/lib/documentos/almacen.ts" | nl -ba | sed -n '16,30p'` devuelve el directorio absoluto `WEB_ALMACEN_DIR` y la ruta de pruebas (R65).

**3. La actividad y el consumo necesitan una política explícita.** `web/migraciones/002_expedientes.sql:1-8,21-28` conserva actor, despacho o expediente, detalle y fecha. `web/lib/cuenta/despacho.ts:124-125` persiste el mensaje de gestión y `web/lib/expedientes/permisos.ts:52` añade actividad. `001_cuentas_y_consultas.sql:30-34` guarda el consumo por cuenta y día. Distinguir actividad del expediente, telemetría y accesos relevantes antes de asignar plazos. §22 línea 511 propone 90 días para registros operativos sin contenido y doce meses para accesos relevantes. No consta que toda actividad pertenezca a esas categorías.

Prueba R94, R101, R105 y R108. `git grep -nE 'INSERT INTO (actividad|actividad_despacho)' "$w" -- web/lib` devuelve `despacho.ts:124` y `permisos.ts:52`. R94 no localizó `DELETE FROM` o `TRUNCATE` de actividad o consumo. Falta acreditar qué proceso revisa y elimina cada clase.

**4. El PDF podría perder el final de una cita sin que estas aserciones lo detecten.** `web/pruebas/exportacion.test.ts:76-84,100-116` busca 20 caracteres o un fragmento y comprueba índices y posición. `web/recorridos/exportacion.spec.ts:106-125` exige el literal completo en Word y otros elementos en PDF. Comparar en el PDF cada literal reconstruido y su nota. Es una laguna de cobertura, sin evidencia de truncamiento real.

Prueba R78–79, R82 y R115. `git show "${w}:web/pruebas/exportacion.test.ts" | rg -n 'slice\(0, 20\)|arrendamiento será'` devuelve líneas 77 y 103. La sonda R115 retira «por las partes» de la cita y obtiene `{ prefijo: true, fragmento: true, integro: false }`. Solo se evaluaron los predicados de texto.

**5. El recorrido móvil no mide el reenvío que promete evitar.** `web/recorridos/chat.spec.ts:74-93` envía, pulsa F1 y comprueba folio, fecha, accesibilidad y foco. Un segundo POST que no altere la vista escaparía a esas comprobaciones. Contar las solicitudes a la ruta de chat al abrir y cerrar el folio. Una consulta admitida consume cuota según `web/README.md:85`.

Prueba R76, R113–114. `git grep -nE 'request|route\(|\.on\(|/api/chat|post' "$w" -- web/recorridos/chat.spec.ts web/recorridos/utiles.ts` solo devuelve `utiles.ts:27` con `page.request.post("/api/cuenta", …)`. No se observó un reenvío real.

### P3 · Seguimiento

**1. La comprobación de tema inicial acepta el valor por defecto.** `web/recorridos/mesa.spec.ts:19-30` selecciona claro antes de recargar. `web/lib/tema.ts:5-6` devuelve claro si falta la preferencia. `web/app/layout.tsx:26` lee la cookie. Una respuesta inicial que ignore la cookie satisfaría la aserción. Usar oscuro o sistema y comprobar el atributo en la etiqueta HTML inicial. Prueba R77 y R93. `git show "${w}:web/recorridos/mesa.spec.ts" | sed -n '24,28p'` muestra `selectOption("claro")` y `data-tema="claro"`. `git show "${w}:web/lib/tema.ts" | tail -3` devuelve `temas.catch("claro")`.

**2. Cuatro tipos exportados sin consumidor visible.** `web/lib/chat/contrato.ts:123` (Norma), `web/lib/nucleo/contratos.ts:29,31` (FuenteDocumental y GastoMensaje) y `web/lib/redaccion/escrito.ts:37` (Plantilla). Confirmar si se reservan para contratos antes de retirarlos. Son tipos sin coste en ejecución. Prueba R71–72, R82 y R118. `GIT_DIR=/nonexistent node "$d/calidad.cjs" | rg '^unico '` devuelve solo esos cuatro identificadores con una aparición en el árbol sintáctico analizado, incluidas las pruebas.

**3. Registrar obligaciones de distribución.** `web/package.json:20-23,42,48` y `web/pnpm-lock.yaml:337,639-648,692,2080,2500,2564,6111`. Figuran MPL-2.0 para @axe-core/playwright de desarrollo, axe-core y lightningcss con su variante Darwin, LGPL-3.0-or-later para @img/sharp-libvips-darwin-arm64 1.3.5 opcional de sharp y OFL-1.1 para cuatro paquetes de fuentes. Revisar avisos y condiciones según el artefacto distribuido. No se ha demostrado incompatibilidad ni que todas esas dependencias se entreguen al navegador.

Prueba R71, R111 y R118. `GIT_DIR=/nonexistent node "$d/calidad.cjs" | head -10` da `lock 574 metadatos 456 directas 50 sin verificar []` y las fichas anteriores. La sonda cruza nombre y versión con los package.json ya instalados en el worktree web, con número de línea y ruta en `salidas/calidad.txt`. Los metadatos locales no certifican el contenido de cada binario.

### Inventario de datos y controles observables

| Ámbito | Persistencia y tiempo observado | Evidencia en web/ |
|---|---|---|
| Cuenta y despacho | Postgres web, correo, derivación de contraseña, identidad externa, pertenencia, roles y asignaciones. Continuidad del historial del asunto al retirar un miembro. Sin plazo general acreditado. | README.md:77,83,93, migraciones/001,004,006 |
| Sesiones y preferencias | Huella de sesión local en BD con vigencia de siete días y baja explícita. Sesión de Auth.js configurada a 60 s. Tema y atajo en cookies de 31.536.000 s. Caducidad y eliminación física son distintas. | lib/cuenta/sesion.ts:9,32,46-65, lib/cuenta/auth.ts:53, componentes/Tema.tsx:13, Consulta.tsx:195-196 |
| Consultas y despacho | Preguntas, resultados, cuota, guardados, notas, tareas, plazos, citas, reuniones y actividad en Postgres. Ver P2 1 y 3. | migraciones/001,002,013,019,020 |
| Borradores y clientes | Un escrito JSON por cuenta y asunto con versión. Copia DOCX cifrada durante revisión, descartada al cambiar versión. Eliminación explícita. Hasta 50 fichas por asunto con nombre, correo y origen cifrados. Selección de contacto de 5 min. | migraciones/005:3-10, 018:23-27, README.md:222,228-230, lib/redaccion/borradores.ts:49 |
| Documentos y correo | Postgres conserva fichas y huellas. Originales cifrados por asunto en almacén local externo al repo. PDF, DOCX, PNG y JPEG. 20 MiB por defecto, rango 1–64, 50 documentos y 2.000 páginas contabilizadas, DOCX sin paginación determinada. Hasta 50 correos, 10 adjuntos por mensaje, límite menor entre 10 MiB y el configurado. Comparación de copia en navegador. | README.md:108-120,204-208, lib/documentos/formatos.ts:8-19, almacen.ts:16-32 |
| Conexiones y entregas | Acceso y renovación cifrados en Postgres. Solicitudes y avisos de 10 min. Al desconectar se retira el acceso local. Sobre de retirada Google con 24 h y limpieza posterior. Registro de vencimiento separado. Referencias de salida e intentos. Copias ya entregadas bajo gestión del destino. | README.md:174,182-186,198,222, migraciones/007,010-012,014-015, lib/integraciones/retirada.ts:108-110 |

R39, R41–44, R46, R54, R59, R61, R64–65, R84, R86–87, R91, R93, R95, R100–105 y R110 documentan el inventario. Hay 21 migraciones y 31 sentencias CREATE TABLE en ellas. La tabla de control de migraciones se crea aparte. Los plazos de sesión, selección y autorización no son plazos de conservación del expediente. No hay medición de volúmenes o antigüedad de registros reales.

**§20**. El plan, líneas 457-467, restringe el uso local a material ficticio o autorizado sin datos de terceros. La rama declara ese mismo límite en `web/README.md:106,204`. Mantenerlo hasta documentar las pruebas entre dos despachos, retirada de acceso, MFA, custodia y ciclo de claves, cuarentena y análisis de archivos, autorización de salidas y la restauración de §22 en la línea 514. Las declaraciones de la rama no prueban esos resultados.

- En la identificación, `web/lib/cuenta/auth.ts:18-24,53` configura los proveedores. En la autorización de servicios, `web/lib/integraciones/google.ts:28-36` y `microsoft.ts:45-51` construyen `redirect_uri`, estado y PKCE S256. `oauth.ts:48,70-71` gestiona la cookie temporal y compara el estado. `web/INTEGRACIONES.md:9-15,23,191` documenta los retornos locales y la particularidad de localhost para Entra. No se extrapola el comportamiento de servicios al inicio de sesión.
- `web/lib/integraciones/cifrado.ts:3-15,23-31` declara AES-256-GCM, clave de 32 bytes de `WEB_TOKEN_KEY` en base64 y contexto autenticado de proveedor, servicio y cuenta. `web/proxy.ts:6-18` genera nonce y establece la CSP que compone `web/lib/csp.ts:5-15`. R53, R58, R63, R68, R86, R90, R106 y R107.
- `web/README.md:93-95,112,120` describe la pertenencia, la asignación y la lectura mediante el repositorio. `web/lib/expedientes/permisos.ts:38` define `conExpediente`. `web/lib/bd/conexion.ts:15,47-62` usa la base de web y transacciones. `web/lib/bd/migraciones.ts:6-17,22-34` comprueba numeración, orden y SHA-256, toma bloqueo transaccional y registra migraciones. R81, R83, R100 y R107. No certifico las consultas SQL ni la aplicación uniforme de los controles.

### Observaciones sin clasificar como defectos

- R71, R88 y R118. `GIT_DIR=/nonexistent node "$d/duplicados.cjs"` encontró dos coincidencias de 73 y 71 tokens exactos en Google/Microsoft y rutas de agenda/escrito. Ninguna justifica por sí sola unificar funciones. En 267 archivos de producto incluidos estilos tampoco se repitieron 12 líneas consecutivas recortadas con al menos 150 caracteres. El análisis no detecta toda duplicación semántica.
- R56, R85, R92 y R97. El mayor archivo mide 786.682 bytes, por debajo de 1 MiB. Lychee offline sobre los Markdown web dio 37 válidos, 0 errores y 127 excluidos al incluir el archivo OFL ya versionado, omitido en la primera muestra. Los enlaces externos quedan sin verificar.
- R98. `git diff --check c1acab9...codex/web-workspace` dio 2 por línea vacía final en `web/fixtures/chat-abstencion-auditoria.sse:48`, `chat-abstencion.sse:36` y `chat-respuesta.sse:39`. En SSE la línea vacía delimita eventos. No propongo recortarla.
- §5 líneas 123-137 define la mesa. La cobertura previa `docs/empresa/fuentes/2026-12-13-cobertura-web.md` distingue maqueta, proveedor y función construida. Los límites declarados de la demostración y las funciones pendientes de la beta no se elevaron automáticamente a bloqueos de fusión.

## Órdenes ejecutadas

El registro adjunto [ordenes.txt](salidas/ordenes.txt) contiene las órdenes principales, sus códigos y la salida asociada. [qa-ordenes.txt](salidas/qa-ordenes.txt) contiene las 106 de la revisión independiente. Las órdenes compuestas llevan el código de la cadena. Los filtros de lectura se indican aparte. R21 falló por expansión de zsh y se repitió en R28. R60 y R67 tuvieron patrones sin citar, corregidos en R61 y R69. La ordenación inválida de R51 se corrigió en R56. R94 sin coincidencias dio 1. Las pruebas relevantes se repitieron con `GIT_DIR=/nonexistent` una vez extraídos los objetos. No se modificó la rama ni se ejecutaron comandos de escritura en la base.

Siguiente paso: corregir el P1 en la tanda 0, verificar la raíz con instalación limpia y la web por separado y completar D7 antes de fusionar.

**NO FUSIONABLE**
