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

# A19-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `5c4b6f1c9f9f2a6af155a2661c237141953750b4..579705314179245a02b3a2abcf563848805874f7`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `a566a86acaaec7bacbe8f63025845a0f64270c74` docs(encargos): pedir el rediseño temporal y la auditoría cruzada hasta 5c4b6f1
- `6b3d9058837604c30a642d16f8e782d612944150` docs(planes): separar los antecedentes y concretar las reparaciones del segundo factor
- `ff612970c46e7dead34eceed298a379364dd198a` docs(eval): sellar la regla de la beta sobre D20 (cobertura 80 %, citas 100 %, P0 0)
- `67196161aa38a873ff1e66f501e48571dc8f6491` docs(planes): F4-HECHOS, F4-LIMITEC y las reparaciones B y C del doble factor en el tablero
- `acd6a99fce3dfd5c36e214b90da9f60fc68ccec4` docs(encargos): verificar A17 y encargar la referencia independiente por artículo
- `9d8c889760021aa8e6736e7715a329533cde4a8e` feat(herramientas): elegir el modelo de Codex por la complejidad del encargo (D24)
- `ad31bf1adb5d48357dbe29fe2abf2657d67cfae6` docs(encargos): avanzar D33 hasta 5c4b6f1 y reparar la retirada del QR
- `0287b6b796dc8d9d809685ed7846aa6c270d8f57` docs(planes): separar F6-CHAT de F6-V12 y exigir un juez que coteje la conclusión
- `afdbdc7dec9bfe76f29dea127af6459b9d968ce1` docs(eval): auditar F0-FUENTES y F0-BATERIAS y fijar tolerancias y tamaño de F6-CHAT
- `f75c1701c8a8da75b74deaf6fd96b3fecdcc71f4` feat(herramientas): context-mode obligatorio en Codex, aislado sin red ni escritura exterior (D22)
- `709a59c8925bc3cb082fed1c21b80aedf27ea39a` feat(herramientas): actualizar context-mode solo, medir el consumo de Codex y compactar antes
- `c807b5d642067ceeddd334956af714f28b038253` docs(eval): acotar F0-BATERIAS al chat y proponer custodia y controles de la mitad ciega
- `2f684cc74653f9de71d3ab94b13686c82e04ee20` docs(encargos): devolver fechas, gasto y QR y preparar dos reparaciones del chat
- `11ada24fe61b80847d52342d90cd0432d3b1d4cd` docs(encargos): registrar las bases del chat y retomar el cierre de recuperación MFA
- `9a2231d23bc3e53b8dc5bb52fc2995df1f8ed413` docs(encargos): preparar diagnósticos del chat y registrar el corte del oro de artículo
- `1dfb87b1007fb9d52e3a01cb72d25dc1400aebc6` feat(herramientas): que Codex reciba al empezar solo lo útil de projectmem
- `289cce7fd6fb781036358ec15a5b4c70fb05837a` feat(herramientas): regla de code mode en los encargos, agrupar y filtrar dentro del bloque
- `40db6fcb0a240b7c989679ac3f7041582916e383` feat(herramientas): arranque resumido y regla de agrupar y filtrar también para Claude
- `95433d4ad9ed99c0c4469972a316ef4db00cb3bc` docs(encargos): pedir el rediseño de la selección de vigencia en F4-FECHASF
- `da75d6f87d933ff3f4cf1818984ae828614c76c6` fix(herramientas): la configuración de Codex copiada a los worktrees ya no bloquea el rebase de integrar
- `dbe48b3517c249f304b2aaa8624224d71a9a466b` docs(plan): el plan de empresa ya no figura como prioridad actual
- `072b2ca21da683b4f083bb72ce198d4032d2b48c` fix(herramientas): el plan resumido recoge solo las líneas que empiezan por Prioridad
- `f97f5e487be6e333cb4e7e361fd533a2b7f4bedf` docs(encargos): exigir sello propio y corte válido para ambas referencias
- `6082b7d28c89f6f147c26ce1e40a629734e782b5` feat(herramientas): D32 exige consultar al advisor también al tocar herramientas/ y .codex/
- `737a04363a719980b3d929bf623fa2dc71186fbb` fix(herramientas): ctx_execute y ctx_batch pasan por D18 y D32 también en Claude
- `0464ac1e8f8a76aa3dc6846b4c13c822c6491e8a` docs(encargos): exigir observar la redacción y el delimitador final SSE
- `2d7f23d6b84a2945ad31bad1ce15e8109d69066a` docs(planes): segunda auditoría de F0-BATERIAS, devuelta por custodia, viabilidad y errores técnicos
- `a99ad567ac5e9724739049827f81167361c8997b` docs(eval): condicionar la batería al censo y reservar la medición tras el ensayo
- `7a8fc97513e1397f26e04fda70d6117ef2432792` docs(encargos): exigir aislamiento de excepciones y observación única en V
- `98d70370351aea54c04a364a264109a2d8f2a8c0` docs(encargos): comprobar la clasificación de Ley Orgánica en el buscador
- `97191e63b8225511d1b9596c32528400894827c8` docs(eval): cuantificar capacidad y concentración por norma antes de generar casos
- `392aa8ee0c902c7f9693d4b6bf0fcb0587f036fa` docs(encargos): distinguir la pregunta y los turnos del usuario ante el verificador
- `bb3f1fe69656cc6ad98b0e3f102963e432e6bf7c` docs(eval): condicionar la capacidad y definir controles previos por artículo
- `6ef7cbbbf45833807e393ccf68d39eb660f126f9` docs(eval): ampliar D30 para evitar que una norma aparezca en ambas mitades
- `8895e3c6fed4c8a5486c1e3ec9e8fd727b7cb278` docs(encargos): exigir independencia del objeto en el anclaje temporal
- `f6a2f40faff03c2ec6c65f30379806e7f5d2d017` docs(eval): publicar la consulta exploratoria y fijar denominadores de revisión
- `0293f89e5fb36b6faa65ba26d4c557e8faae30dd` docs(encargos): separar la observación de la pregunta y de la reformulación
- `23c3c05303d3e9d9adbe6d5bcc13bcb093a3e230` feat(herramientas): D24 muy alta con high, reparaciones sin alta, modo peticion y F4-ALCANCE hecha
- `6cf5bd25a5ac19664242ae9bbe5d9d3ea992a750` docs(eval): fijar controles pareados de hechos ausentes y abstenciones indebidas
- `c70e5aa4cbfd487ede77ce857afa51cf9619a161` docs(eval): contrastar las 52 señales por disposición sin dividir normas
- `db6d8d8b8db2de3709986b88dc63575a5e4fd915` docs(eval): fijar la decisión del cribado pareado de búsqueda por artículo
- `dab757c2a32bf0fee9bc6aa06c1d11887f169528` docs(eval): exigir control publicado y vigencia de cada selección antes de aceptar
- `5b33ec7c1d8bf1dfa734eaf9facd143607eb1b2d` docs(encargos): fijar la reproducción del plan compartido para F4-PALANCASG
- `f151a458c583c98917ca361bc47b8df52e2b00de` docs(eval): aplicar los controles de clasificación a todas las versiones sin mover normas
- `0d35923780d1b5e245c70b1570364db4d0df1098` docs(eval): unificar identidad, vigencia y coste del cribado de artículo
- `c09ffca0b1a7268372f2718c36b9dc192cb97ad5` docs(conocimiento): documentar el dictamen de Claude por la CLI
- `568983044dfcbf77f585744133ab019d3edfde36` docs(eval): fijar controles de abstención indebida antes de valorar el verificador
- `b7dba627d0188ddbb9f9cb95b226e83705b0aec3` docs(encargos): F4-NUMEROS, encargo para que artículos e importes no se tomen por años
- `b36f162c043026f38d4f424a3a26cbcc2e2f143c` fix(herramientas): peticion lee la versión citada, mide el gasto y no acepta un P1
- `4616766fd70d281de26af818ea427c3cc2b2a320` fix(herramientas): peticion sin topes ni gasto, va con la suscripción del propietario
- `579705314179245a02b3a2abcf563848805874f7` docs(encargos): recibo de F4-NUMEROS y hallazgos de la segunda pasada de la auditoría

## Lo que hay que hacer

Auditoría de solo lectura. ¿Se sostienen las decisiones de Claude con el código, la
configuración y la evidencia disponible? Examina el diff y la motivación de cada commit pendiente.
Si el commit indica rutas para auditar, ciñe la revisión a esas rutas.
Contrasta las afirmaciones con pruebas reproducibles. Para cada hallazgo P1/P2/P3,
indica archivo y línea, el fallo o riesgo concreto, su orden de prueba y la salida observada.
Identifica como sospecha cualquier hallazgo sin prueba. El autor corrige y el auditor verifica el arreglo.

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
