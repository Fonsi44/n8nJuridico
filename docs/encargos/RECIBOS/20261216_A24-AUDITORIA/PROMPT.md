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

# A24-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `579705314179245a02b3a2abcf563848805874f7..49976a42a6d4dc3ad226b74744b06782d8798492`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `37d9f1abe80501068fd2e0bf0024a807983a1f89` fix(herramientas): peticion anexa hashes de solo dígitos y acredita solo Opus 5.5 con Fable 5.2
- `590b452dddbfe960cc281ce2db1879bad0ff131e` docs(encargos): avanzar D33 hasta 5797053 y agrupar las auditorías del coordinador
- `e04000c2c42a42792fa563ac24a0a37f6e448064` docs(encargos): H16-GANCHOSB, encargo para que el cerrojo de integrar no quede huérfano
- `ace842a18295cac09e4fb807b641a2b3b0acd358` docs(encargos): H16-GANCHOSB, el .integrar.lock existente es siempre un resto
- `518c545090ff4416025eb145579ba396f6df0517` fix(herramientas): peticion nombra lo que no cabe en los anexos y pone la lista de cambios delante
- `fc5096d6573aa6d14f7603fee1e391d2971d0659` fix(herramientas): H16-GANCHOSB, el cerrojo de integrar solo cuenta si su PID vive y se libera con señales
  Rutas para auditar: ["herramientas/lib/codex.test.mjs"]
- `3f15556ffd27d294f6882602e800caf3a7a42f1e` docs(encargos): recibo de H16-GANCHOSB y Fable solo como advisor
- `257045e1ff0fc39d5d05f8b5627d6a888ab006a7` docs(plan): fases del chat y sonda de EUR-Lex
- `03e9bd408a219849a2b374f2b95c4137f42ff8f6` docs(conocimiento): EUR-Lex responde con la contraseña propia del servicio web
- `46299794e4059565971c57d57daeba7e264ea6c9` docs(eval): aplicar la enmienda de cero errores técnicos en la regla de la beta
- `56b5e4a3a7a237f41d640180bfa233f4cfe42e9a` docs(encargos): preparar los seis encargos de medición de la fase 0 del chat
- `9ad42defcfee4f40b3e0a75aeca566c9b5d31f6f` docs(encargos): revisar tres entregas de fase 0 y preparar las dos reparaciones
- `f304bb326b46ee98189d2f05a994d89b99f8d456` docs(encargos): revisar el contador de entrada y acotar las pruebas de Postgres
- `f5b584a8c394e6f82aa8d83f4800f1d084cf1860` docs(encargos): documentar la publicación parcial y preparar su reparación en JUEZB
- `b4a0a3c1be9b74b248748cbfee39b280d0897daf` docs(encargos): aprobar CHATB y exigir la conservación de todos los cargos en RESERVASC
- `eac2ab0948a45fbc17abe5db240fdcd95a06ef9c` docs(encargos): revisar las fechas ambiguas y preparar ANIOSB
- `fdb34eac6b064da742690bf59c129a07a3b0e14f` docs(encargos): cerrar dos incidencias del chat y revisar entrada y reservas
- `4392935d9daa4e58af9c3dcb1c93ead08103338a` docs(encargos): completar la regla de limpieza del juez tras publicar las réplicas
- `f5ba869978413b6ebf0361bef629937b7eeff201` docs(encargos): aprobar la conciliación y tratar los importes coordinados como grupo
- `ff804a5b0d17702fc81d1a660a7798a4a20713fd` docs(encargos): revisar el juez y cerrar el alcance de las alternativas con importes
- `d3d26f5498af57b3ed126597d05d75ef23c583f0` docs(conocimiento): lecciones de RAG jurídicos ajenos para la fase 2 del chat
- `35e6d3d7c96667e519aa5d11ec9e18218c214032` docs(encargos): preparar F0-CORTE para conciliar cargos al interrumpir una réplica
- `00ce8fe255ca8624e1ab5f747193d5a9b319fb5f` docs(encargos): documentar la verificación de Fase 0 y preparar F0-CONEXION
- `afe13daaf435a558f1d10c022218427c8e79b3d2` docs(eval): exigir párrafo y cita en F0-BATERIAS y separar búsqueda y oráculo
- `dce61da88fec365f4d5805de4e3980f807b3a096` docs(eval): validar los lotes procesales y distinguir los escenarios de aclaración
- `20bbca01626943b0a4785e316b23ef9b7177217f` docs(memoria): registrar la corrección de las reservas por desconexión
- `712283c9771970902c74286e0d4b03f0dd795a55` docs(encargos): exigir puntuación web por archivo en H13-STRYKER-WEB-PUERTAB
- `6bfdc429b5d9ed0db3b40d5bd45266c7f27ccd2f` docs(encargos): preparar H16-GANCHOSC para bloquear ante fallos de PreToolUse
- `d6056d79ba8e80d4d808af36ebbaed5b4d0de163` docs(encargos): preparar H16-GANCHOSD para aplicar D18 a órdenes literales
- `825a3b38ddc497024c9f079761f1f218493e6fe1` docs(eval): separar la vigencia del oráculo y acotar el censo procesal
- `e162937de5389f3487dacc23600c5d5ed3ba3811` docs(encargos): preparar F0-CUERPO para respuestas HTTP ilegibles
- `1ef63f448a42ec75765597a86022a33c48042059` docs(eval): publicar el recuento procesal previo a la revisión por artículo
- `fe4f2cd4eff6eb0dfcb99f498730333241028f4c` docs(encargos): preparar F0-REFERENCIAS para validar la versión y los pasajes de desarrollo
- `e6e2a9d21b66729b95adcd9cd80330fdc90381aa` docs(encargos): preparar el corte horario de consumo y el cotejo de reparaciones
- `4de9e6e039fe4aacc1e84c3ea48d597fcd435281` docs(eval): separar la rúbrica antes de normalizar y contar las redacciones
- `14a19056a1df603727daac197d064c79d618497b` docs(encargos): preparar F0-CUERPOB para distinguir la lectura y los errores internos
- `32fe1685054857d6bc14b79010aa31bb78fe5648` docs(encargos): exigir plazo efectivo y conservar avisos en el gancho previo
- `9d547063707642397941ebea3327180f338236f0` docs(eval): separar las coincidencias únicas del contraste temporal
- `b8f329d58112bb92897ce629aee91e7205d4c5c1` docs(eval): publicar el inventario corregido antes de la revisión por artículo
- `9e0ad62867878a29c429c31b62d4145c0368f833` docs(encargos): preparar cuatro reparaciones de medición disjuntas
- `2beae2a667c459ded0eaf820ae00d08bf6e2373d` docs(eval): separar la custodia del sello y precisar el reintento del plan
- `0419255cfd375685db7992ea9ec85a5017ec5c68` fix(herramientas): exigir mutantes puntuables en la puerta web
  Rutas para auditar: ["docs/conocimiento/paginas/encargos-codex.md","herramientas/lib/codex.test.mjs"]
- `0555cb998ed0668d52cd8ed41f639747f3785ea0` docs(encargos): devolver CUERPOB y preparar REFERENCIASB con decisiones acreditadas
- `fbb109d38b4c46fed0c9ef399b457c24b011eb89` docs(expedientes): vincular las páginas del DOCX al PDF convertido localmente
- `0001bdcb1021f86314bbb58ed5f0f53a16d4026b` docs(encargos): preparar la reparación de integración y registrar el cierre de #0197
- `a2f49773c8470ecc35ebd6e5fe15bb6be7c922c5` docs(encargos): devolver VIGILANCIA y preparar CUERPOC con oráculo del SDK
- `8ecc8c1a9cb5405d782e33b8c5756852aea72c53` docs(eval): exigir aislamiento y comprobar inicios y cobertura del censo
- `109f686a3ac9d0d5d0a310f86bd88ec2694f8cef` docs(encargos): aprobar CONTEXTO y preparar VIGILANCIAB antes de validar
- `09405c5812b150c716d0b3288d346986f600f2f3` docs(eval): publicar los lotes con denominadores e inicios de vigencia
- `1b8b7b1bcd0e5dc74f84e339b87c6a8df93c3e58` docs(eval): cerrar la revisión de los ocho bloques y publicar la pérdida por formato
- `794f88d6cb602aecda1155705590fc503a0268bb` docs(encargos): unificar la interpretación de órdenes de D18 en H16-GANCHOSF
- `39ce9daba43bd8253197a34be079ee5a07fd7e56` docs(encargos): devolver REFERENCIASB y CUERPOC con propiedades ampliadas
- `48ac09302875d6b67415db92e8018d2a19d408e9` test(eval): exigir contraste temporal positivo y cerrar los hallazgos del lote 4
- `62da876c29ab454d3dca2477c2fdbf7d9ba6d8ed` docs(encargos): aprobar LONGITUD y preparar LOCUCIONES
- `8c9d60fbdf81898449445bbe997606e818a9902b` docs(encargos): cerrar #0190 y preparar recuperación, vigilancia y locuciones
- `3841056286e6c8c2e8e4e6728a7a8d9c42c6078c` docs(eval): acotar la acreditación de referencias y la custodia pendiente
- `8cb60e4d9a7127879e110757903f8a74618a2d1a` docs(encargos): preparar la retención tras respuesta y la validación del lector
- `a2fb8355094284adcb18281e5a35dc22406599eb` docs(encargos): exigir atribución de consultas y cotejo de partes observadas
- `76224cf1cfb02fb39ba4f46a4acf19131ed1dad5` docs(encargos): preparar plazo de PreToolUse y pruebas de normas en serie
- `7f284a7e27659d706ef4d31a2e0e01a18e1645ba` docs(encargos): aprobar locuciones y exigir una reserva por envío del SDK
- `fe1a612776bb9eab5882f4bc23c395738774861e` docs(encargos): exigir titularidad y cierre verificables en PreToolUse
- `0497659b23665d2438cc93d5b14115aae5454a90` docs(encargos): aislar vigilancias y descontar el agotamiento de Vitest en proveedor
- `e4743b60bde353cf79afb709c8cb71b37de4f9a6` docs(encargos): cerrar locuciones y exigir hechos y particiones inequívocos
- `5efeafc9f73d9ce9fd690b395f3696b849528046` docs(encargos): comprobar ambas barras en períodos dobles
- `5b6cf39bd5d10cb15c160397622fe75e535414cb` docs(encargos): preparar la corrección de las pruebas de normas y registrar #0229
- `b53fd8434ff614df0000ea50963bfc26e16126e3` docs(encargos): proteger cada rechazo concurrente y el estado privado del intento
- `9e3890f60e2518d0453d652ed159dec3b5e8edeb` docs(encargos): exigir reservas al delegar y preservar mapas de hechos entre contextos
- `dbfb95ee0aeb7db4d0092a379cbd0809964b3b7d` docs(encargos): exigir confirmación por el dueño y rescate verificable
- `ea2f956ea95b8073d947bb4c7b324f0e84d80b09` docs(encargos): cubrir consultas iniciadas en fábrica y esperadas en reintentos
- `e8fc1612bcfb5974cde9d8dd4fb2116f9d3f1b1a` docs(encargos): cotejar las tres réplicas de recuperación por id y entrada
- `fc275093da168e7997b0b9239375ddf5da25f955` docs(encargos): devolver dos entregas incompletas y exigir Unicode íntegro en las trazas
- `f42cfaa176fc69011c73a42f63bc167242485c18` docs(encargos): aplicar el dictamen de recuperación y acotar las reservas tras recepción
- `ef75ce8749b3a2a12503d449506d7a1e6d743b94` docs(eval): exigir autorización y aislamiento antes de generar la mitad ciega
- `3a69cc92d2e07fad5b03c179066ebd904bf11ec3` docs(eval): registrar la cuenta de custodia y el ensayo de aislamiento
- `fd8f36cca5e0f9d9e77b8838aed5192f325c6e95` docs(eval): proponer el reparto de penal y procesal sin modificar cuotas
- `be33d3cd2c12559b9188de53e45d438c914f4186` fix(herramientas): cerrar compara bytes y peticion compara con la copia que lee el auditor
- `13627993bf5c0ad67c3932d92b1967fc7d56c335` docs(encargos): revisar vigilancia y períodos y preparar las dos correcciones
- `002bf879057af85cef236b6c62379d1cc594e62b` docs(encargos): preparar D22E y las pruebas de H16-GANCHOSM y N
- `f354b4b6655e12a941845d3d3ac785a6c86fb3bd` docs(decisiones): D7, OpenClaw dirige el proyecto con Codex de gestor y Claude de auditor
- `b3e54be02d79c26c636fb5ed0d1fd5afad66a94b` H19-OPENCLAW: tarjeta para que OpenClaw dirija el proyecto (D7, 15/12)
- `9d856a078c12f09eac55b761aa611b9f5dc95162` docs(encargos): H19-OPENCLAW, encargo para que OpenClaw dirija con proxy, despachador y ensayos
- `d894d01d45b33b702c22e5dbf52cfe20a44dbd13` docs(decisiones): D7, OpenClaw estándar y retirar H19-OPENCLAW
- `c4a5c464f294d2dd807dd2b403e960ca577e55cb` docs(conocimiento): página de OpenClaw y modo ask hasta el «adelante»
- `aef5d4bbb67153cce03b525fe380c1bc3389b47f` docs(conocimiento): OpenClaw, borrada la instalación privada del piloto
- `4ecf93e8789e01bae530a923d398f0edae46c86f` docs(decisiones): D7, OpenClaw desde cero y con su propia organización de agentes
- `34a2c65682bc503cdd454211c743101e964d939c` fix(herramientas): A22-01, cerrar conserva rama y worktree de un encargo devuelto
- `01f9d2fb83801d47a90d82ad62e70eef5d194423` fix(herramientas): D22E, ctx-aislado deniega toda salida salvo loopback, sockets Unix incluidos
- `fa69af9d525d4e4d253cf25293df5298b38f9936` docs(decisiones): D16, el propietario autoriza publicar la historia de main en el repositorio público
- `7ffc4506c50db43d514468b0e22013414e253556` docs(encargos): recibos del 14 al 16/12, auditoría Sonnet de c4bcbf1 e incidencias pendientes
- `ac3584f6b5fc76e3ccd89cb82b91a065ea2b6d97` chore(git): unir c4bcbf1 de origin/main (F4-RANGOS ya está en main como 7a1f683)

## Lo que hay que hacer

Auditoría de solo lectura. ¿Se sostienen las decisiones de Claude con el código, la
configuración y la evidencia disponible? Examina el diff y la motivación de cada commit pendiente.
Si el commit indica rutas para auditar, ciñe la revisión a esas rutas.
Contrasta las afirmaciones con pruebas reproducibles. Para cada hallazgo P1/P2/P3,
indica archivo y línea, el fallo o riesgo concreto, su orden de prueba y la salida observada.
Identifica como sospecha cualquier hallazgo sin prueba. El autor corrige y el auditor verifica el arreglo.

Verifica en particular los arreglos de los hallazgos de A23 (`docs/encargos/RECIBOS/20261216_A23-AUDITORIA/RESULTADO.md`):

- A23-01 (P1, #0255), arreglado en 34a2c65. La reproducción de A23 solo llamaba al predicado
  `motivoParaNoCerrarDevuelto`, que no cambió y sigue devolviendo null. El arreglo está en `cerrarDevuelto`
  (`herramientas/codex.mjs`). Ejerce `node herramientas/codex.mjs cerrar` de extremo a extremo sobre un encargo
  devuelto, en un repositorio desechable bajo `tmp_codex/salidas`, en los casos CRLF (`core.autocrlf=input`) y
  textconv. Di si el worktree y la rama sobreviven y si se conservan los bytes originales. El guion de A23 está en
  `/Users/fonsi/Documents/n8nJuridico-trabajo/auditoria-a23/tmp_codex/salidas/cierre.mjs` (solo lectura), o
  reconstrúyelo desde las líneas 37-42 de ese RESULTADO.
- A23-03 (P2, #0256 y #0162), con 01f9d2f y el recibo de D22E.

Los P2 y P3 de A23 que no cambiaron se citan por id, sin repetir su análisis. Dedica el esfuerzo a estos dos
arreglos y a los commits posteriores a 4ecf93e.

## Comprobación previa

El generador fijó el rango en dos hashes y obtuvo la lista de commits del historial Git de ese rango.
El alcance de solo lectura coincide con las rutas de salida permitidas. No aplica un test en rojo de
implementación porque el encargo pide verificar cambios existentes con pruebas locales.

## Archivos que puedes tocar

Solo `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. Código, configuración, datos y docs son de solo lectura.

## Tests

Inspecciona cada commit con `git show <hash>` y usa pruebas locales que no escriban fuera de
los archivos permitidos. Usa fixtures, sin APIs ni secretos. Registra las órdenes y su salida resumida.

## Aceptación

Entrega el dictamen razonado y los hallazgos con sus pruebas en `tmp_codex/RESULTADO.md`.
Indica qué se verificó y qué queda pendiente. No pares a preguntar.
