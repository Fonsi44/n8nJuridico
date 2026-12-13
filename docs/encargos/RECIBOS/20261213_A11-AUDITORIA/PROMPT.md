# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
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

# A11-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Rango: `cb034e5727a43e1a00bb53c079d1dc72e4861ec7..01c249df841cb8020fa18767edba484e02b6571a`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `a59d33346f671cb280870887585b3c97f1f8bd00` docs: plan 1 (núcleo verificable con BOE)
- `85cb7a6ecbc7a5a2dc08aa2e46db60d9d8820a8e` docs: plan 1 ajustado al comportamiento real de la API del BOE
- `b8756801a44a3fc73924fd849abb0e2bb8b32e29` chore: projectmem inicializado (pjm init)
- `0d6431cbe1c9efec8fa1cbe898575420ac726628` docs: segundo cerebro y ciclo de encargos a Codex
- `de0427c7b5873efe93b94ed95684384a7d552805` fix(codex): lanzar recoge el diff aunque tmp_codex esté ignorado; plan con D7/D9
- `9fd7af60eba517746f8cd46a45c1677702ee84f8` chore: graphify y context-mode configurados; ganchos de git
- `6b760a0d4fe62ce350904098c661198800069dcb` docs: D6 y D10 confirmadas; D16-D18 (GitHub privado, perfil Codex, bloqueos git)
- `03d59e015ab109579bec85d34d4a40fe62d4a291` chore(herramientas): topes de CLAUDE.md y DECISIONES, y reglas de los recibos en el lint
- `f084fcce3e0dec8cf955dbfae1d92e4dbf9c3076` chore(ganchos): gitleaks, tope de 1 MiB, formato del asunto y pre-push
- `013e505684ae57300f5c3924479e7a847bd3f490` chore(claude): bloquear reset --hard, push forzado y saltarse los ganchos
- `d5274cc9051a4e69db69e37fbb88fdfd6f4a55b9` chore(codex): los encargos solo cargan los MCP context-mode y projectmem
- `b55a6e06e10d1ac3d65c6ed9e2c95018a9515c32` docs(plan): criterios de aprobado prerregistrados y cambios en las Tareas 1, 7 y 12
- `f8bf3b0aff2c010f99c182d3804369289093c1a9` ci: workflow que ejecuta herramientas/verificar.mjs en GitHub
- `2dbcf1a97249270e00acfe874306b894a4bad910` fix(saber): las rutas absolutas de otros proyectos no se exigen en el lint
- `170b0d56a53b44bb9e7ba537c63a5a6d17f11c69` T01-ESQUELETO: encargo a Codex con versiones comprobadas
- `60e96e6bf18eb8ad505fa3772494c29c8c24466f` docs: D21-D23 (ganchos y documentación, CLI antes que MCP, carga progresiva y skills)
- `79979c00a2ab68a06a8d20eb0e02e0aeec08bece` chore(codex): modelo gpt-6.2-sol fijo y esfuerzo según la complejidad del encargo
- `cce19aad4bd049de87c1941643c26147239800a0` T01-ESQUELETO: esqueleto Next.js 16, pnpm verificar y tipos del dominio
- `16264d0d4f49c5a0f0ff00a287242324d399ad4b` docs: revisión de T01 y lo aprendido sobre las dependencias JS
- `462fdd0b347fbd65147b95b63ff8b5399ab7a8be` docs(plan): Tarea 1 integrada (cce19aa)
- `96d3605b81be5263bbe4ff5aceaa200a8926b7a0` docs(projectmem): lista de pendientes antes de la Tarea 2
- `abc20c39ff95b00ad6fd7abb1f4481ec742988cd` docs(saber): los documentos dicen solo lo vigente (D25)
- `e1ae8bf5c574a52c6daacc3496697f67d9056df2` chore(ganchos): salud de context-mode, puerta de documentación e índice automático (D21)
- `43f49037487b4be0f21fefc48cbddc6d9b558aed` chore(codex): encargos sin MCP y projectmem por pjm (D22)
- `ed13719ef8913c7536018929eade265ecf5a3da8` chore(skills): --help en las herramientas, skills del proyecto y regla de usarlas (D23)
- `a50b35c229c7a9c7fdfe74e1b3499fe6661bb1d4` docs(estructura): lista cerrada del primer nivel del repo, comprobada por el lint (D26)
- `8ba8ae671f8dd8eef4c430f8d1505be2e9369ee8` chore(claude): línea de estado con contexto, caché de prompt y coste
- `8af15d0c8dc081568b7168ff0c86ba6614df074d` docs: respaldo de pjm brief, plan al día con D22 y comprobaciones para T02
- `6672d4b6a0664fb26e6cc98620a7aad18543b62e` T02-VIGENCIA: encargo de la Tarea 2 (resolveVigencia)
- `95ff1c11d114dfb0de518ab4758123e9998c9480` docs(decisiones): fusionar D13 y D14 en D13
- `a4f2a32d6dde45a92d1c057393edb92d37071dbd` T02-VIGENCIA: resolveVigencia, la versión de un bloque que aplica en una fecha
- `0493583af3792ec92c046457ec2b3de613d708c3` docs: revisión de T02 y lo comprobado del ciclo sin MCP
- `7d944c9d1e6b2cc8e95307e124726be4bf27e71a` T03-CITAS: encargo de la Tarea 3 (normalización y cita literal)
- `05ee03b05ed9c1ba4c2bf7810265757772e9264a` chore(calidad): Stryker, cobertura, complejidad, jscpd y knip (D27)
- `32efd8faca26159b8b6ac9501b57d18c1514f17f` T03-CITAS: normalizeText, normalizeArticleNumber y verifyQuote
- `440ec1a6a295377620119b87bf30b6e01ed04368` docs: revisión de T03 (Stryker 97,1 %) y Tarea 3 marcada
- `bb87033c72ac77a905cc7f61eed340143477bca3` chore(ganchos): lefthook y commitlint en vez de .githooks; actionlint, lychee y osv-scanner (D27)
- `fb175dc56f36bc6e3ef45736a2eb308b94ad4999` ci: descargar los binarios fuera del repo
- `794185455749b4abcb389f298645887d8cbd84ed` docs: modo orquestador (D29) y pendientes nuevos
- `cd2a2aafc0df8675c8275affec6124d0db6ce81c` docs: estudio de la cola de trabajos pesados de corpushonduras
- `925a6554e06ca8aac05e57f495aa1e691c4307d3` T04-AUDITORIA: encargo de la Tarea 4 (auditoría línea a línea)
- `4802dd43db73608372ebebf46b74c37eb641dfaf` docs(plan): ejemplo del Review Focus 7 con el texto real del BOE
- `c394839bd0993b50b926f0f586d88548cb668c3b` T04-AUDITORIA: auditDraft, auditoría del borrador línea a línea con abstención
- `eadb771f84fa63d06ed66fd28f4922b588a5711a` docs: revisión de T04 (P1 de cifras corregido) y Tarea 4 marcada
- `9b5a91d437eba79848fa51ccd8720ecfa3ef4b1a` chore(pesado): encargo H01-PESADO (cola con el máximo de potencia y un 15 % libre)
- `9ec3820fbe97b6e01c3ddbae3178a2b04456183b` chore(ganchos): toda norma con su hook, con context-mode obligatorio (D28)
- `8bbd44c8532a1fb78c7fb7a5c705567a508e4e68` docs: solo Haiku por la API; Sonnet apagado por defecto (D9, D12)
- `e77e293198ec425781860ddb7f51b762822c199f` docs(projectmem): pendiente del chat de pruebas como artefacto
- `38d672be15f48672a76c37117119666c5659264a` test(boe): fixtures reales del BOE; spec y plan a solo Haiku (D9, D12)
- `086240a4f06ec0f9089651d5f0fb087270122b62` T05-BOE: encargo de la Tarea 5 (conector del BOE)
- `04a2526a8fc58460ac5f7cbf6a1b8979b8bec270` feat(pesado): cola de trabajos pesados con el máximo de potencia y un 15 % libre (H01-PESADO)
- `ab0847fecd2996a1fdd1ce29cf917ad1ad12884b` chore(ganchos): lo pesado solo por la cola; tarjetas H01 en commitlint
- `1c22fbd9560c815387976d886506282c2efd8e1a` fix(codex): cerrar descarta el summary.md regenerado del worktree
- `09264a26361e8ba797d044a3f8f12163b677027b` T05-BOE: conector de legislación consolidada del BOE con fixtures reales
- `f21fdbdb85b96a0d5ffd80a40f697faaa0be09c7` test(boe): casos que señaló Stryker en el conector
- `1e35c90b3650097ddf12c8791a16531d2fccf3a2` docs: revisión de T05 (BOE) y Tarea 5 marcada
- `9c2287bc2a27e7ee67959a5dfc9031af06839b9d` chore(calidad): fast-check para tests de propiedades (D27)
- `969559d0945c2edb2a19332bd9371650ac9ee3ca` H02-PROPIEDADES: encargo de tests de propiedades con fast-check
- `79a0928a0dd9fe511ae64b63b1e2e0713fdf7853` T06-CACHE: encargo de la Tarea 6 (caché en Postgres)
- `998c2bdc546dd5e09887c898c21a481ab1467549` test(core): propiedades con fast-check y los dos fallos que encontraron (H02-PROPIEDADES)
- `7eb4f29fad1baae3bcc26142f4c1d8238c3a1320` docs: revisión de H02 (fast-check) y la lección en calidad.md
- `cda3e47c249b0b9de3f643f564bbe52c3caca0b5` T06-CACHE: caché en Postgres para las fuentes, con migraciones idempotentes
- `622e6afa7427ec0f5a7134e95bec027b168b896d` docs: revisión de T06 (Postgres real) y Tarea 6 marcada
- `e770407f387b505a1518e7cb34273ae0ced0ea13` fix(ganchos): una asignación de entorno delante ya no salta las normas
- `055ec90968eb52ddcdfff41c939992662f3db077` docs(plan): T7 y T8 ajustadas a la API real de Anthropic
- `5ec3991e4693d45ca8554ff5cb97d04c46f0efd4` T07-LLM: encargos de las Tareas 7 (proveedor Anthropic) y 8 (plan y prompts)
- `81c753087cd0553c8e1d805dc105c27ec213e538` feat(pipeline): contrato de tipos para paralelizar las Tareas 9 a 12
- `0f2b74a406e9e74a532763c63d307066a933c773` T10-API: encargos de T10 (API), T11 (interfaz) y T12 (juez) en paralelo
- `100e64714d24c6e1aa11371a7687f94868e1a011` fix(codex): lanzar no ocupa la cola de trabajos pesados
- `f34090b56806600e5536cf54cee75fb49786a13b` T08-PLAN: plan de búsqueda validado y prompts del pipeline
- `a8cff111db0e9774088a3e1ed9fba4f3d89d0441` docs: revisión de T08 (plan y prompts) y Tarea 8 marcada
- `2bbf564d8c6787e1349d4603a19c344f3c1de547` T07-LLM: proveedor Anthropic (Haiku 5.5) con tope de gasto
- `de021cd2b686d262270e94a055f96990815abbe9` docs: revisión de T07 (proveedor Anthropic) y Tarea 7 marcada
- `51e8625675abe1b120130a2ad765cef0efe838fc` T09-ORQUESTADOR: encargo de la Tarea 9 (runQuestion)
- `1fb955caf2b8520a09d2a6f67b969dfabf22c1a6` T10-API: endpoint SSE de chat y conversaciones persistidas
- `1480a40167233a2a14ec84d6ba9847c407b41d88` docs: revisión de T10 (API SSE); falta el cableado de deps.ts
- `7e1368eca0aa7e1586a7a8c74e414bec37d60f5d` T11-UI: interfaz de chat con progreso, fuentes y abstención
- `818ea1e095f16b5effc9d9fd7121703262efa5e8` docs: revisión de T11 (interfaz); la prueba manual queda para después del cableado
- `e00043153883a3caa801414abaee46a36e23946d` T12-JUEZB: encargo de los tests que faltan en eval/
- `04d9a0613e2d9f3c73cb34eef85a8c55817950e7` H03-JSX: encargo para pasar la interfaz a JSX
- `34fbafc287859ea0b87325b8c9c169d3b9c89ceb` refactor(ui): componentes y tests de interfaz en JSX (H03-JSX)
- `19d4d47ba3b68beb052d3122a136681699098eea` T09-ORQUESTADOR: runQuestion, el pipeline de 2 llamadas con abstención
- `7766f0e84c6f11213f8f4badff13ad7547be047e` docs: revisión de T09 (orquestador), Tarea 9 marcada y dónde vive la clave
- `38982510687dc16d272f61cb22214952d67d9272` T12-JUEZ: abogado determinista: esquema, juez, validación de casos y resumen
- `9499cab3707294e7bdafc064ad7180da90e54294` test(eval): Stryker y la cobertura también miden eval/
- `ed63ea74a35bff2b015e3f6c751bf16fcd65a843` test(eval): ramas y mutantes del juez que faltaban (T12-JUEZB)
- `598deb79902ac89a0c0bc891606c008c084230cb` docs: revisión de T12 (juez); el juez queda pendiente de reforzar
- `d3585c79380d3031ecf5beb842efe74cea5fcd67` T12-JUEZC: encargos para reforzar el juez y escribir la batería de 100 casos
- `0e9e8149143255d973b45c32b0a469506e488770` feat(server): cableado del chat y primera respuesta real verificada
- `83c4af4553c9324de0189095c5e5c89990da1dd4` docs: Tarea 10 completa y evidencia de la primera respuesta real
- `400e7d4c57bcbf99d14d629e4ce66c8e19019026` fix(calidad): la cobertura solo analiza TypeScript; deps.ts sin ramas inalcanzables
- `8c971bcf517f6920319bd7d31212b457912be820` docs(projectmem): estado del trabajo en plan.md antes de la compactación
- `2fd4621136b136364397a2db9d52209fd52306c8` feat(ganchos): tras compactar, el estado del trabajo se recupera del repo
- `338c7a7b49c468557702d688348ce94ae16f90f3` test(eval): el juez al 97 % y el esquema al 100 % en Stryker (T12-JUEZC)
- `889eb1cc27e01b1bd9201393bd8e0c73074633a3` T12-JUEZD: encargo de los tres P0 que faltan en el juez
- `c8d49c74d13d045d1e3bc625f4f39657366b3b31` fix(core): «(Suprimido)» también cuenta como artículo derogado
- `3d677b20eb8736a15ac0b7d645b933d7866d2ee8` T12-BATERIA: batería v1.0 de 100 casos de textos reales del BOE, sellada
- `3802fdd61181c08eeec7f0317310ca636905c778` docs: revisión de T12-BATERIA (100 casos sellados)
- `b331b81b874c8a37f945c716ca2af849803de024` fix(eval): el juez vuelve a auditar la respuesta y detecta normas extranjeras (T12-JUEZD)
- `59d72a79c84e02a46ccdc1d0edc786b078865a7d` feat(eval): pnpm eval con Haiku real y fixtures del BOE
- `32d2204ced516a33380d29a6dde3c89b33b64e2e` docs(eval): primera evaluación con Haiku, inválida, y por qué (D30)
- `09dbbaf1c35fb94a1fd01f8892eb0a6273ffed9f` T12-V11: encargo de la evaluación a la fecha del caso y la batería v1.1
- `a4ac4d11303cd810699159ecd4c9c3118a805f58` T13-VERIFICADOR: encargo de la tercera llamada opcional (verificador)
- `839afdea00a8e793f8dd0251d48cdc00531a8254` fix(eval): cada caso se pregunta a su fecha; batería v1.1 con canarios imposibles (T12-V11)
- `315da9f91cfa49940b2115bc118c088e0fbb2504` T13-VERIFICADOR: tercera llamada opcional que comprueba si la evidencia responde
- `94b5124bfb5b18a23b3d62b7f2aaf39616fda72d` feat(eval): pnpm eval admite VERIFICADOR=on; revisión de T13
- `75dcabc287585d9fc292f68ccf55b2233fd57714` docs(eval): evaluación v1.1 con y sin verificador; D31
- `747683bebcb0da43374ce28735820e9f2fc77558` T14-MEJORAS: encargo de cita obligatoria por línea y verificador calibrado
- `b53673a50bf35ed4b38f1fb558b47347d2f679eb` feat(pipeline): cita literal obligatoria por línea y verificador calibrado (T14-MEJORAS)
- `6ef8d35f2d1804616bec67e31f29a89c7b1147fa` docs(eval): con T14, la v1 aprueba los criterios prerregistrados
- `1d53cb6e187e808fc0b7961e71b0b5d7b102795e` T15-VERIFICADOR-CITA: encargo para que el verificador pruebe su veredicto con una cita literal
- `067cf41f2ba579f683ef5300f110b2f587d2511a` feat(pipeline): el verificador prueba su veredicto con una cita literal (T15)
- `0f94429f69cc6e1e6a51db6a7c59cf047f87b778` docs(eval): T15 en una ejecución y la lección de método (3 ejecuciones por versión)
- `21ea73e853efc340dce9f2f5e5852404c18481c6` feat(pipeline): esfuerzo del redactor configurable (ESFUERZO_REDACTOR, medium por defecto)
- `e36fddc34a379efcee85f7bac8f6fb928c629b61` docs(eval): regla de decisión fijada antes de ver resultados y «la v1 aprueba» retirado
- `b7b34535f63f485f00acb9541bb264e5fd0527f1` docs: consultar al advisor antes de decidir con datos y a la tercera repetición de un error (D32)
- `f3a35b6ab17ef53a499725a9ad223031b2431887` docs: cobertura mínima del 80 % y batería v1.2 sellada para la afirmación final (D20, D30)
- `1eaaa4e6d221da2e47be575211c4d150f140ac19` feat(eval): el informe guarda lo que respondió el chat en cada caso
- `f4c25fe8511c8b5ea7038c432b2552ce2af73cd9` T16-AUDITORIA: encargo de auditoría independiente de todo lo hecho hoy
- `d291b7c1e90b6803ffe5257bf321496d0966aff0` docs: auditoría cruzada, Codex audita a Claude y corrige el autor (D33)
- `6890f8f85c51f7c9a74e58d1c02bdc988f00da9f` T17-AUDITAR-CLAUDE: encargo de la herramienta y el gancho de la auditoría cruzada
- `02b46e5c6c9c2ddc8d742eee2344ee476b0bca7d` T17-AUDITAR-CLAUDE: el encargo excluye las revisiones de Claude sobre el trabajo de Codex
- `e4aaef3ee8867f1bab1ee5891d76708ec86c26f2` docs: decisiones del propietario tras T16 y corrección de mis afirmaciones falsas (D3, D30, D31)
- `7f8b8124ed4bbca1ec196f235374480f986b9dac` docs: revisión de T17 y el trailer Autor-codigo en la skill integrar-encargo
- `64ee8766539baf2d3baf6d723d6fb6ae47d029d3` T18-CITAS: encargos de corrección de la auditoría T16 (T18 a T21)
- `5b0faecd7a41672ebf47163dc28a7af034af7806` docs: instrucciones de método en CLAUDE.md y página metodo-evaluacion
- `6f1510c296b8d5bc1ccb8f2c8a0b90bd79fa7bf6` docs(eval): medium frente a high con 3 ejecuciones; la regla prerregistrada mantiene medium
- `ea722294289c282155ebb54f1c158f63c482e08b` T22-GANCHO: encargos T22 a T25 y reapertura de T20
- `5401b2c14695e570f84fdbc9adcbed9a4f4afee6` T20-GASTO: reapertura 2, cobertura de budget.ts sin base de datos
- `0f723d4221e6437a383f729892fb02590144cb1a` T26-POSTGRES: encargo de verificación y CI con Postgres real (D27)
- `2b092de61593a6c6abb366e2590b0934a3a5ad1f` chore: bloque de reglas de agentes que escribe next dev en AGENTS.md
- `1d3fed213991dcbe251e66af9b0695e7d10f21b1` docs(eurlex): alta del servicio web SOAP aceptada
- `f4e1b33e15b2de05cef7cc47ac8c19fd51d1211d` docs(eurlex): credenciales del servicio web guardadas en el Llavero y .env.local
- `8be06fb17737f0cbf1365e6dfb7c15ef88be75c2` fix(codex): la cola de trabajos pesados es escribible desde el sandbox de Codex
- `2cab95c843ef28dfe137e6ac5a46f050f4386dbe` docs(projectmem): plan con el orden acordado con el advisor
- `141daf65a6b8a6f173a09ac241d93f5f0eccd6a6` docs: stryker.herramientas.json en el mapa de la estructura (D26)
- `1ab6f59715a03ab78efbf802dcc46c888f67dfe5` docs: revisión de T23, recibo de T20 y página propia de mutantes
- `9aa396c9409b6e4145d73f4f17bf2b15053d3892` docs: revisión de T28 (pre-push)
- `15b7c1602e24b38a155665c5b9e5609ba9887720` docs(evidencia): reproducciones de T16 contra main tras los arreglos
- `42f38101f32a5d393b7ee1357a49b2572a8ce2b3` docs(eval): prueba de contradicciones prerregistrada antes de medir (D31)
- `76edf341332b32c33a0df869c31cd28293dba48e` docs: trampas comprobadas al integrar encargos, revisión de T29 y encargo T31
- `97043b84da9efb4531f0395da8a56f5cd4effb39` fix(projectmem): summary.md deja de versionarse
- `c35af3a41d98b3f4a94d9b26394ac93724279246` docs: P1-8 cerrado con T20, revisiones de T20, T27 y T32, y encargos de T31 y A01
- `9a4a2dde30249f155c9249dd067cefc607a83dbe` docs: resultado de la auditoría A01 y corrección de mis afirmaciones falsas
- `fdc24e07035746c10268a0f53ab9aa7a3afeaec2` docs: tope de 50 €, mediciones en vivo, CI limpia, coste de T33 y revisiones de T30, T34 y T35
- `e101f48f84719147c9e5a62cd645b5028a5af6ae` docs(eval): regla de adopción de T37 prerregistrada, revisión de T33 y encargos T36 a T38
- `82c577f9cb3f9af72c40dcf8d1a31d11f5f00f03` feat(eval): el informe guarda las búsquedas y las normas candidatas de cada abstención
- `1d5d6b9c1c24e103ac88fb7b1848d7178dd2b43f` docs(eval): juez v2 fijado, contradicciones selladas, T37 retirado, D3 reformulado y criterios de la réplica de prueba
- `d00fa0d7525f27a79a46e20a93780b9cf7a1c218` docs(eval): informe de la réplica de prueba en vivo (cableado; inválida por errores técnicos)
- `6597293e3424f3a9c3079a74c4131900bced7580` fix(herramientas): hallazgos de A02 en ganchos y lanzador (T40-HERRAMIENTAS-A02)
  Rutas para auditar: [".agents/skills/integrar-encargo/SKILL.md"]
- `cdd8a4a85ff7368de1b0165b6fda3da5e49c256e` docs(eval): línea base en vivo y regla de adopción de T44 fijadas antes de medir; recibos e informe nocturno
- `a43f5f28e679d2a7432499807facd40c8f324de9` docs(eval): enmienda 1 de la regla de T44 (alcance v2) por A03 P1, antes de abrir cifras
- `40f4b22923da2d790ac0a492bdccce124e93ae02` docs(eval): enmienda 2 de la regla de T44 (sesgo entre brazos y alcance de 403/429) por A03, antes de abrir cifras
- `f5f049dd939ea0718c8cf91f459352113d5c1121` docs(eval): informes del brazo base en vivo (inválido: abstenciones técnicas por encima del 2 %)
- `f00d7e5948f266bff8d22a46d66472fee997429e` docs: corrige el diagnóstico de las abstenciones técnicas en vivo (guarda de tamaño del evaluador, no Anthropic)
- `e9a71ed9e058e64516b50c900fbdb8fb2939cbbe` docs(encargos): recibos de T44 (reapertura), T45, T46, T47 y T48, entregados y sin integrar
- `68f35eaecb5a94680765dab8599d791272237e4b` docs(evidencia): auditoría del procedimiento con propuestas para no repetir trabajo
- `cc27cdd343ad304955dbf838195d7b13424d8707` docs: reglas de medición de pago (propuesta 6) y encargos de las propuestas 1 a 5
- `055053cf1459d9949e318b131cf0cf563fe65b79` feat(herramientas): normas fijas, comprobación previa e integración por lotes (T49-INTEGRAR)
  Rutas para auditar: [".agents/skills/encargo-codex/SKILL.md",".agents/skills/integrar-encargo/SKILL.md"]
- `f73737e77d37eaa9d298ad4283f4248aa9b5a1b2` docs: regla de recursos del propietario (paralelo con 15 % de margen) y decisiones delegadas, corregidas en su sitio
- `05e0b8556c08d71b7e0cb02f6c9ee185f0fd96e3` docs: correcciones de A04 (atribución de la réplica de prueba, frase de Stryker y orden de la skill de integración)
- `e09e9a68d280fd25562f465ddc681a021418ca33` docs(encargos): recibo de T50 y ampliación de T51 (puerta de main limpio y caché de puntuaciones)
- `5e16b710c0b88a76ec0ed2142bf2666acb4d71d1` docs(encargos): recibo de T51 (entregado, 200 tests)
- `04a057aaf89e876f85aecc08a13da61141605af7` docs(spec): objetivo final del propietario (procesar un expediente completo y valorar como un abogado)
- `f8ee5c3dd24c461c9dbe05416312c5c52bfb3134` fix(herramientas): integrar admite lotes ya verificados y el corte alcanza a los subdirectorios (T51-INTEGRAR-A04)
  Rutas para auditar: ["docs/conocimiento/paginas/encargos-codex.md"]
- `9e364b14e77b863672be9c878b8b701ca457a53d` docs(encargos): revisiones de T50 y T51, integrados en un lote
- `bf834d89a330cc021581f5bc324bed9f61a12bde` docs(conocimiento): recuperación de normas y artículos, evidencia y plan de medición
- `858b298e26aba8d842115a2eff07c7b0f9a755fd` docs(conocimiento): recuperación corregida contra sus fuentes originales
- `1708fc65a91150e711eee0641362fc5f285dfc86` docs: D12 permite modelos locales y fija los presupuestos mensuales de las API
- `2af823d3198aa7d2ee391f3f36c5fc9495b76b8e` docs: correcciones de A05 (plan de medición de la recuperación y ciclo de integración)
- `8eb6e6dd30c879ab766c251897802548a01bf074` docs: el diseño, el plan y la página de la plataforma, al día con D3 y D12
- `e47b4e8bfb4045292ef6408f0a3a7c5c29c8bb21` docs: recibos del lote T42-T52 y correcciones de la reapertura de A05
- `dca4c034cff95424d30afc77cc4597828491d744` docs: correcciones de la segunda reapertura de A05 y encargo T53
- `b6d8a1ee5334ee5b5c60aa0695b632498603376c` docs: corrección de A06 (atribución polaca) y encargos T54 y T56
- `9001b77af3684d775782ae0acf515c591bca9268` docs(encargos): recibo final de T53 (integrado)
- `4f912e6bbe2b43fa08cd60d4c3e92fabad916006` docs(eval): enmienda 3 de la regla de T44 (límite en tokens, copia propia, etapa de búsqueda)
- `8172e94ee5f1e6e1228b80b6674c045697b18361` docs(eval): enmienda 3 con el script de validez, la caché compartida y el orden de T44
- `89d06ce20c0ee0ad3c00498844e9f925bca88d34` docs(eval): enmienda 3 corregida (revisiones que solo difieren en docs/ e informes; validez con erroresTecnicos)
- `66b7223e0c7d82a4106df15adb3bad6185eab4e1` docs(eval): enmienda 3 corregida según A07 (validez del ejecutor, caché vaciada, réplicas y conteo)
- `f054a9c29a9855d100a11a5f74f364dff44c6690` docs(eval): enmienda 3 con «tras integrar T54» de verdad y validez estricta
- `9154f200dde7abd4f2e4df0fa9e7b574476d058b` docs(encargos): A07 CONFORME a la enmienda 3; recibos y revisiones de T54 y T56
- `573936f36f2277ae374d2432d5e3edc2bfb5fef0` docs(conocimiento): reutilización de la DGT, el TEAC, la DGSJFP, los exámenes y el TC, comprobada
- `14315a0ae424f6e8ffcdbdd3deb85d0ef723571e` T57-EMBEDDINGS: encargo de los embeddings de OpenAI por lotes con tope de gasto
- `f146758b587db1fb7f42bd478d0fb2430895f148` chore(eval): etapa de búsqueda base, tres réplicas en 83e1bc4 (enmienda 3)
- `db344bcd30b2f41fe0e954490b3d2621299b3e30` T57-EMBEDDINGS: encargo con las respuestas reales del lote, el orden de salida y los reenvíos
- `86f039b174134879a732d1ae19133d8fd6e4ced6` T58-REDACTOR: encargo de un modelo propio para el redactor (Sonnet 5.5)
- `b120e13dd01fe2f0be2dbb59ae11887113afc3ae` T58-REDACTOR: encargo con la estimación de la evaluación, la caché de Sonnet y el tope único
- `aa02e19e46f33b070ec53ce512af0bfb9f9514d7` docs(evidencia): lector del artículo esperado entre los bloques previos al verificador, solo informativo
- `06fd621d9c433f92ca352f5110ebfb3d23256cec` chore(eval): etapa de búsqueda de T44, tres réplicas en 412e61e (enmienda 3)
- `6b062c26f2d9807c1e2b8f3295667105abd478c8` docs(web): prompt para que Codex escritorio construya la web y el workspace aislado en web/
- `33ff17df4595a37340d0f312e25e10351646f40c` docs: web/ entra en la lista cerrada del primer nivel
- `35ae2b9a87b590b2560bfb2903a22eebb47a1c15` docs(web): prompt con puertos fijos, sin búsqueda por texto ni simulaciones y con precedencia sobre AGENTS.md
- `a78b2dcab9027e52648df0a2b5733b840614f1f3` docs(evidencia): etapas de búsqueda base y T44; T44 pasa a los brazos de pago
- `c1b1b6ea82617bc8ade80ce231cf334cf43d7304` docs(evidencia): las grabaciones de la web fueron 8 cargos, no 5 (corrección)
- `df99bdeb0f6db457147d04f703028a74633a8ec4` docs: arreglos de A08 en licencias, puerto local de la web y tope de T57
- `70a76a64534ef9cb4de08e286dee0e6ca4223b37` docs(evidencia): lectura de la copia comprobada y sin comprobar, y consultas de gasto repetibles (A08)
- `c6817e3f76953d1735a41c16fc29e459cc17df78` T58-REDACTOR: reapertura para subir los mutantes de server/deps.ts al 85 %
- `5a5c64b753798ed83f8529129957e999fa818d08` docs: segunda ronda de arreglos de A08 (sonda previa, licencias, veredicto de T57)
- `4c05f397d5a5ab5d3191842d7a19d63e7c41553c` docs(evidencia): el indicio sobre la base no prueba que no se pidiera /texto; la sonda previa, sin acreditar
- `39cbe5ae7105f011f85e73d12141f6e331b2df6d` docs(web): crítica de la portada y encargo de rediseño con skills y MCP de frontend
- `e8462e803455b77bca77680242847d2a9b786ed5` docs(web): encargo de inicio de sesión e integraciones con Google y Microsoft
- `c66cbaf01cec2ba96cef54b06937626e9c6e290b` docs: diseño y plan del motor de expedientes (borrador para revisión)
- `b702b0d25733d5f6d7c32524cbf4665eed872978` docs: despliegue recomendado Hetzner + Claude vía Bedrock UE (~25-45 €/mes fijos)
- `d42866c7bda0d0e07925735d1250d1d2ba7bc6f1` docs: despliegue D de momento (Mac del propietario con túnel), con sus condiciones
- `d998bf31ed042d0b3c78d7f70f806d3a806e73db` docs: diseño v2 y plan del motor de expedientes tras la revisión de gpt-6.3-astra
- `0d3279966638b11424367b8dacf32a868897ffe7` docs: verificaciones de la fase 0 del motor (licencias NER, Bedrock UE, tramos de Haiku, túnel)
- `8f700bd7c890bceee8a50975b9d694c42d1330ce` docs(web): encargo de las pantallas del expediente alineadas con el motor v2
- `223c7e972db477c8ccfbb3a11a2ba4cb84aea7e9` docs: diseño v3 del motor tras la segunda revisión de gpt-6.3-astra
- `9d903f1bdaa1c216754f57029e7687e64e5ce72d` chore(eval): brazo base de pago, tres réplicas en 56e5a7c (enmienda 3)
- `c1acab92a803e8b8e5661b5c37b90bea6aa5c86a` docs(evidencia): brazo base cerrado y guardas concretas del brazo T44, antes de lanzarlo
- `b4f605a0b50029ec3be72112ced893ce76bae6f8` docs: diseño v4 del motor y revisiones de A03 a A07
- `748297ebde3056c7b7e25ca049985064165e4d00` docs: plan del motor alineado con la v4 (art. 50.2, DGSJFP/DGT, revisiones) y Aprendido de A03 y A07
- `188de487d115fa0f920190b37da3f621f7e768bd` chore(codex): los encargos pasan de gpt-6.2-sol a gpt-6.3-astra (D24)
- `49119f2772e50394b2560ced64021a9cea4d7e8b` chore(eval): brazo T44 de pago, tres réplicas en 412e61e (enmienda 3)
- `586d81e271245d0f07d27952b00a5ded1bdd9b97` docs(evidencia): brazo T44 cerrado; no se adopta por la guarda de P0
- `8ed227d37bdfafd08c5406f23f45f4cfedc9e281` T59-PREPARAR: encargo para que preparar no reutilice la rama de otra tarjeta (pjm #0006)
- `157323402bb277463fefd5e191bbfdcef51917a5` fix(codex): apaga el MCP shadcn y fija gpt-6.3-astra en la configuración de los encargos
- `80688ac0dfe86cf4abd59dbf1b1094af52230faf` T60-ETIQUETAS: encargo para que el auditor de citas conserve < y > (pjm #0007)
- `68868a30b62da8e066245118f4e3d14e4e63788f` T59-PREPARAR: preparar se niega a reutilizar la rama de otra tarjeta o un worktree sucio
  Rutas para auditar: ["docs/conocimiento/paginas/encargos-codex.md"]
- `aa7fe2ced2bd49f13486896b85ba811ab0a029cb` docs(eval): regla de adopción de T44B y desglose de los casos sin respuesta del brazo T44
- `07d9a20c110809804fd840810e37fc865506a1c2` docs(encargos): encargo T44B-BUSQUEDA, una línea nueva en el verificador
- `7aaa5c059e761bb71558c5332027a38d828d69a7` docs(evidencia): condiciones del brazo T44B antes de lanzarlo (candidato 3d3e3ed)
- `0a740635c87f330d835d5dcd16748cfe214d5203` chore(eval): brazo T44B de pago, tres réplicas en 3d3e3ed; r3 inválida
- `7b3fcf427853db24e1203c8aba04912a82f42b77` docs(eval): primer brazo T44B inválido y enmienda 1 de su regla (una repetición)
- `44637de0ec17618a6de0f9620dd070d1b15e99ab` docs(evidencia): condiciones de la repetición del brazo T44B antes de lanzarla
- `93d65f8c5ff8ad3b48f3237bbcdb8abb12cbcc72` chore(eval): repetición del brazo T44B, tres réplicas en 3d3e3ed (enmienda 1)
- `8df1200c4fbd413db2a1e7863a4d846dcfa79770` docs(evidencia): repetición del brazo T44B cerrada; T44B se adopta por su regla
- `65e45a4d81a2d2cfa1537e0fe21ef452117ea041` docs(plan): escala sobre nuestra base (búsqueda local, evaluador concurrente y prueba de carga)
- `b72cd1ef52dc5225d2f7f94165be4d3a38bf5b79` T63-STRYKER-RAPIDO: encargo de Stryker incremental y cupo de memoria medido
- `15d763365370cf2fec9119abc2e108e92e0cf7dd` T58-REDACTOR: modelo propio para el redactor (Sonnet 5.5), con su precio y el tope compartido
  Rutas para auditar: ["tests/eval/run.test.ts"]
- `8873db3c69f828a4922daa637533dd72f34c9980` docs(eval): juez v3 declarado antes de medir; encargo T63 corregido tras el advisor
- `f068f291fa67be67d0a55fd304096abfeba45fb6` docs(encargos): encargos T61 (búsqueda local) y T62 (evaluador concurrente y juez v3)
- `29a0f7192c8ba51eaf09d02c961951e684746e43` docs(encargos): T61 indexa los trozos de T56 con el contrato del BOE; T62 con inventario de estado
- `b261c7aa5f95179dd5d96003af579b1c1a36078a` docs(encargos): reanudación de T61 y T62 tras el reinicio del Mac
- `9c0d1641ce2e2ea5c8370d5680d12519128bf5bc` docs(encargos): T61, dónde vive unaccent y condiciones de medida
- `294ee0c4ef3814924e8c34015567aa15db1e76d7` T64-FRESCURA-POR-NORMA: encargo para que la búsqueda local no se apague tras cada sincronización
- `e17e59072900f576890117ee1d60cfb894ac6030` docs(empresa): plan de empresa y de producto del workspace verificable (borrador v1)
- `d40fb26c0e525a34839bfc66368b730954816c1d` docs(encargos): reanudación de T64 con la verificación aislada obligatoria
- `415b2f9986d480b447a59dee550d42654cde6c4d` docs(recibos): corrección en T61 (la 004 la aplicó la verificación de integrar) y 005 congelada en T64
- `a02ecd57d3a5cc2e1acdc87d1b9e9a10c96a9d13` docs(plan): plan 2 de corpus y chat con visto bueno del propietario; recibo de T64
- `3888a6b273e6e0276d9f11e40f65e946755531d5` docs(eval): regla de la búsqueda local y la concurrencia, sellada antes de medir
- `08876c335d743bc39a3da99c66916b9dfa636cbc` docs(evidencia): paso 0 de la búsqueda local (carga gratuita) y regresión de rendimiento de T64
- `bdcb4a7e51f6209606d0d073824cd89a1db15c08` T65-BUSQUEDA-RAPIDA: encargo para corregir la regresión de rendimiento de T64 en la búsqueda local
- `4c5e700ac1d1e6972f4372d6c19ce273aa9fc2ed` chore(eval): etapa de búsqueda local, tres réplicas en 08876c3 (paso 1 de su regla)
- `03c135a092c51238c76fb2281a2163ab814c32d9` docs(evidencia): paso 1 de la búsqueda local; el control de no inferioridad no se cumple (60 < 61)
- `1baf29ad460780e05bb7c75842b6bcf05300765e` docs(evidencia): clasificación por mecanismo de lo que no alcanza la búsqueda local
- `b2338589963332698a1d7361836c8e6ff42c7360` docs(encargos): T65 con test estructural del plan y comparación de identificadores
- `ec684b92a4cb7137f4f07c91c510b19b3fed3a1b` docs(evidencia): clasificación corregida y comprobación gratuita del candidato de orden
- `84d80fa5e2d8fc90fa0e9b3acb7cf098671b7858` docs(evidencia): candidato de orden comprobado gratis sobre las 20 consultas del banco de T61
- `f903302c2fb511248ae504971a9fb2c3dc7573b4` docs(eval): enmienda 1 de la regla de la búsqueda local (candidato de orden) y recibo de T65
- `af48e74d38fc28c60fc50f101a06fbeffe56fe7c` docs(evidencia): paso 0 repetido tras T65; la regresión de rendimiento queda corregida
- `14804f7d0e97eb1aefeac253de74650c63fb7393` T66-ORDEN-RELEVANCIA: encargo del candidato de orden de la búsqueda local (enmienda 1)
- `3fa4a36041c5a665644f84dcbc4ef98bd041c3ab` docs: T66 con test de solo frases que no pase en vacío; evidencia corregida sobre el orden descartado
- `701f637463c6cb49afcdc8f1f52c2587d8d45d7e` docs(empresa): plan de producto y empresa v2, de Codex de escritorio
- `f0d32c1b6140b5da270b451c1c1d05012f4a4556` docs(evidencia): paso 0 tras T66 y condiciones de la remedición antes de lanzarla
- `7c1dd9a97207fa12f002f47056d98c341c7f4d27` chore(eval): remedición de la etapa de búsqueda local en f0d32c1, con T65 y T66 (enmienda 1)
- `5867f0ca2212f0f7141119c68588326d956310cf` docs(evidencia): remedición de la etapa de búsqueda local; el control se cumple (peor 69 ≥ 61)
- `fb9767d46cc42b493f96c91e314e8b008ee4be13` docs(evidencia): remedición completada con abstenciones, primer lanzamiento sin efecto y recuento de candidatas
- `6e4ad832c055c685093914e55953a2157b509c62` chore(eval): etapa de búsqueda local con concurrencia 10 (pasada informativa)
- `604ce0657dbc9d101911ebd6b3c7a227292d2dba` docs(evidencia): etapa con concurrencia 10, consistente con la pasada en serie
- `40347bed8ce8be29e614baafff93465b97f9dcab` chore(eval): prueba del sistema, escalón de 10 a la vez (paso 2 de la regla de la búsqueda local)
- `3f373c38c7c1e7e35e8051b80965b299e513ab8e` docs(evidencia): escalón de 10 a la vez válido; guardas cumplidas
- `ade2e985463a4b05b5612665ed2c80d32c94fb9b` chore(eval): prueba del sistema, escalón de 25 a la vez
- `ab470a69d1dfdda94ab18ac92ff152d3020f2194` docs(evidencia): escalón de 25 a la vez válido; guardas cumplidas
- `68d0ffbac61ded18fb781274761e2dde47d6edfc` chore(eval): prueba del sistema, escalón de 50 a la vez
- `2e845c3491c654eef881e585a25d6b8452f5b272` docs(evidencia): escalón de 50 a la vez válido; guardas cumplidas
- `1a6fee038d0149b4e5a4d4a936d531800c6cb063` chore(eval): prueba del sistema, escalón de 100 a la vez (todas las preguntas de cada réplica a la vez)
- `6f698aa4d8863c1d92b8f17b370449a75e5ab4b7` docs(evidencia): prueba del sistema cerrada; los cuatro escalones válidos y con las guardas cumplidas
- `be5ea04e8cbd52cb2a8da26e8eb974be8448f952` docs(evidencia): cierre del paso 2 corregido (técnicas por caso, P0 desglosado, duraciones sin comparación indebida)
- `46e4e207f60c4ee86a10dc5ea40d67f68a541977` docs(plan): bloque B hecho (búsqueda local medida y prueba del sistema) y defectos nuevos
- `4e0835259b59e47adb42e3f412963bc018abb960` docs: A09 con alcance desde a78b2dc, T62 y el brazo T44; comparación de T65 versionada
- `f9b28698603d8d5de800d8fa231d76745314435d` T67-VERIFICAR-AISLADO: encargo para que la verificación local nunca migre la base del proyecto (pjm #0012)
- `101d38703ffcb9e0234bb945369aa0fc9283b38b` docs: correcciones de la auditoría A09 en su sitio (8 P2 y 2 P3, ningún veredicto cambia)
- `5963b1e62868222f30a11f7a003219cdd309e5a8` docs: segunda tanda de correcciones de A09 y reapertura con veredicto por hallazgo
- `fd17440e5af1bdd01c344c7fb1b6a0296aa4271c` docs: tercera tanda de A09 (denominadores, reparto de las 102 y causa del Estatuto)
- `54a69dd8c2c5d55aa3716965ff1ece8d88dca18c` docs: A09, remisiones sobre 105 en cada línea de brazos.md y cita de maxRetries
- `d3f0cecd2e69bad6a20c33b837d75ff56abbbdb0` docs: A09 cerrada sin avanzar la marca D33 (residuo del punto 3 corregido)
- `8e9dbb35aca314c29ef1f513c34970f451e1ed9d` docs(empresa): plan v3 con competencia, workspace por fases, seguridad, legal y lista de lanzamiento
- `275395e05b2975aada389d9fd84cdbde56f390e5` docs(empresa): plan v3, segunda tanda (rutas A y B, Microsoft y Google, presupuesto y calendario de paridad)
- `472c13bce60c57dae95d7b8ce81cabc1b88d7184` docs: beta completa sin fechas y mapa de todos los planes
- `bef785cc0f5b9f7b8453ebd7af9d19ab653e5fb8` docs: cada parte de la beta con su plan de implementación (planes 5 a 8 y matriz de trazabilidad)
- `5566b59d5d970723f0d76cd7be116fd1ef958412` docs: trazabilidad comprobada; un solo dueño por parte de la beta y archivos por plan
- `2b4259ca7a71649622fffc9c339860f7065c5602` docs: ejecución en paralelo con Codex CLI, todo en local hasta el visto bueno (D2) y decisiones económicas
- `4644a0f3d5f3f894f519227b78d7913ba2049664` A10-AUDITORIA-WEB: encargo de auditoría de solo lectura de la rama web antes de fusionarla
- `2132256e4166c61e5c59b720d87dd9eb00263e83` docs(encargos): A10 es un barrido previo, no la auditoría de D7 ni una D33
- `577f376868a4c1a24a858614e24735863e4b05a8` docs: Codex va por la suscripción de ChatGPT, no por el tope de OpenAI
- `8c8ea1a582108e74a1c2d1153bea216045b9c50b` docs: dos pushes al día como máximo y rapidez de las integraciones en el plan de ejecución
- `3964ea3a20ad5d56cc506f5f51c5779f7c33df45` docs: #0015 y #0016 creadas de verdad, revisión de T63 sin afirmar lo no probado
- `a874a4d583af537e755426051a32a42ebb1bf3ca` docs: barrido A10 y auditoría D7 de la rama web; #0017 y #0018
- `002a8735a3a40ed6703b08bab7f87b17b4cccc6d` test(web): tres respuestas reales del chat grabadas para los tests de la web
- `40c7158ee7fff48094ed2a046a860924a89ea3e4` feat(web): entrar con Google y Microsoft sin segunda sesión ni enlace por correo sin verificar
- `f4e3e24282f476f8bd9cd2369c3c8c714d04d436` docs(web): registrar las consolas de Google y Microsoft y el estado de las integraciones
- `a8fb8e960aa1b55cbdc9d40f4e3b20e2d0b8abe9` docs(web): Microsoft entra con cuenta de organización tras añadir xms_edov y anotar el defecto de la primera vista
- `725dde8ad7336acc54d96ad4d81c6b55f2e6adb2` fix(web): mostrar la sesión en la primera vista tras entrar con Google o Microsoft
- `bc7e152b773d6fd8d359c0e88b47aadd2448cfdc` feat(web): conectar Google Drive con drive.file, guardar tokens cifrados e importar al expediente, apagado por defecto
- `c8f76daf888f593fa2c69bbe4bec4cb21663b9b4` fix(web): enviar el origen como referente con Drive encendido para que la clave del Picker sea válida
- `f0030d092946a40f23eb995fe90b964b2f66b71b` feat(web): base OAuth de Microsoft para OneDrive, calendario y correo con alcances de lista cerrada
- `daf9142dbe66acb0c9d57e245d61463d42fd0280` chore(web): fusiona la rama codex/web-workspace en main (tanda 0)
- `8a8684618a37fa6b80d4baf4c05a2ffc602c6379` docs: tanda 0 al día (T63 y web en main) y aislamiento real de la web por esquema
- `28238f281ea608584f232f10afb50aa27754674b` docs: planes al día tras la tanda 0 y encargo D33 A10 que cubre los commits de la web
- `78af3b7aa20523039c53c384eb1033c72d44c4fc` docs: T67 integrado sin T67B en los planes; #0012 cerrada
- `5913e13f6de6b5a303409fd304218739282b3bbc` docs: la lentitud de T67 fue el Mac en reposo; regla de Mac despierto en las tandas; A10 con alcance y parada
- `fc3dc8d238b61cdb9ebfba4134f2c1ba2d2066b5` docs: diseños de los planes 5 a 8 aprobados por el propietario (D34)
- `e798b2e2946c503acbc136b49414cb0c2be378d6` H02-VERIFICAR-POR-RUTAS: encargo para verificar núcleo y web por separado según lo que tocan los cambios
- `b9df988e78ba5f7f748a1bff0c549e32adf933aa` docs: correcciones de la auditoría D33 A10 en su sitio (8 P2 y 3 P3)
- `db139017e5fb200963f8062a4f45fee22050733c` docs: barrido de los residuos de la auditoría D33 A10 en todas sus repeticiones
- `73a41594ec712f7c561b22300fb332f43e4c86a4` docs: pruebas de la tanda 0 versionadas; reapertura de A10 con alcances y regla de parada
- `be9f75b71284f35266107139431ae03c8fd9ee6f` H04-CARRILES: encargo para que codex.mjs trabaje por carriles
- `0abe01e9c21fb881b36f0fd4932ccce1d9bb3a3f` docs: A10 cerrada sin avanzar la marca D33; correcciones de lo que dejó abierto la reapertura
- `eade5fb8ac30460d4b1da492470ba4b029f8c494` H04-CARRILES: encargo rehecho con reglas de propiedad, modo web literal e integrar sin núcleo; H05 y H06 en el Plan 8
- `a3744f74e9cebbbe9279631051375b667d35b979` docs: H05-STRYKER-WEB y H06-PUERTOS en el Plan 8 y su lugar antes de los carriles de la web
- `19278da9f9bd8ccabbdd28f4adab38a057d5cfb0` T68-PLANTILLA-SIN-USO: encargo del carril C para retirar un tipo exportado sin uso (prueba real de H04)
- `25056f5d4e10cb6084f859d8526a69f0209957e1` docs: H04 probado con T68; recibo de T68; contrato RepositorioDocumentos situado en la web
- `68f34d52668d74e8feaf983efaa26b7a418902b8` docs: P1-INSTRUCCIONES; las instrucciones de Codex de escritorio quedan como históricas
- `01c249df841cb8020fa18767edba484e02b6571a` docs: P1-CONTRATOS tras F1-PROVEEDOR; la tanda 0 queda cerrada salvo H05-STRYKER-WEB

## Lo que hay que hacer

**Contexto y prioridades.** A10 (`20261213_A10-AUDITORIA`) cubrió `cb034e5..8a86846` y cerró NO CONFORME sin avanzar la
marca; lo que dejó abierto (H1, H2, H6, H7, H8, H9, H11) se corrigió en `0abe01e`, `25056f5`, `68f34d5` y `01c249d`, y en las
correcciones previas a este encargo (commit siguiente a `01c249d`, fuera del rango; la marca solo podrá avanzar hasta
`01c249d`): verifícalo primero. Dictámenes de A10: el primero en
`git show b9df988:docs/encargos/RECIBOS/20261213_A10-AUDITORIA/RESULTADO.md` y el final en el recibo de `main`. Después,
por riesgo:
1. Herramientas integradas después de A10: T67 (`b1b84f0`), H02 (`8d476af`), H04 (`3840c3d`) y su prueba real con T68
   (`2620436`); pruebas en `docs/evidencia/2026-12-13-tanda-0.md` y en las REVISION.
2. La fusión de la web (`daf9142`) y la auditoría D7 de la web (`20261213_A10-AUDITORIA-WEB`); los 47 commits de la web
   se cubren remitiendo a ese barrido.
3. Planes y decisiones: D2, D34, diseños de los planes 5 a 8 aprobados, Stryker también en la web, P1-INSTRUCCIONES.
**Alcance:** todos los commits listados abajo; el dictamen debe cubrirlos todos para que `auditado` pueda avanzar la marca.
**Regla de parada, fijada antes de leer tu dictamen:** una ronda de correcciones del autor con barrido completo y una sola
reapertura; la marca avanza solo con CONFORME.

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

## Reapertura (única, por la regla de parada)

Tu dictamen: `git show 9073e12:docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md` (entró en ese mismo commit;
*corrección:* la versión anterior de esta sección decía «commit siguiente a `9073e12`», y estaba mal). Correcciones, todas
posteriores a `01c249d` y fuera del avance de la marca:

- Documentación (A11-1, 2, 5, 6, 7 y 8, y el reparto de A11-3): `9073e12`.
- Herramienta (A11-3 y A11-4): H08 integrada en `e8a3db3` (recibos `20261213_H08-COMPROBAR-RUTAS` y `_H08B-…`).
- Causa común de A09-A11 (orden, carril y estado repetidos en prosa): tabla única `herramientas/tarjetas.json` con su
  validador (H09, `fe95440`; datos en `bdd89c6`, `271e0e5`, `9e549f0` y `2277f5c`; tarjetas partidas en `3b43668`) y
  prosa que remite a ella (`5a8115c`). Desde `9e549f0` y `2277f5c` el orden de fases que quitó `5a8115c` está en
  `depende` (la tanda solo agrupa). Órdenes del coordinador en `2277f5c`, para que las repitas:
  `node herramientas/tarjetas.mjs comprobar` → sin salida, código 0;
  `node herramientas/tarjetas.mjs siguientes` → H05-STRYKER-WEB, H07-CALIBRAR, las verificaciones de la tanda 1
  (D0-*, E0-LEGAL, E0-REGLAS, F0-BATERIAS, F0-CONSOLIDACION, I0-*, P0-DECISIONES), F1-FUTURAS, F1-INDICE,
  F1-PROVEEDOR, T57B y la fase G salvo G-MFA (carril E, tras H05). Las viñetas de los planes aún nombran carril, tanda o
  estado en unas treinta líneas; el cotejo del coordinador no halló ninguna en desacuerdo con la tabla tras corregir
  P1-CONTRATOS, I2-WORD (publicación en I2-WORD-PUBLICAR) y P4-ISO. Compruébalo con tu propio barrido.
- Posteriores que tocan lo auditado: D35 y su barrido (`0454726`, `ee70bc9`, `4b803f7`), cierre de D33 (H10, `b75b66a`)
  y gancho del advisor (H11, `af915fb`).

Verifica cada uno de los 8 hallazgos de A11 y los 7 abiertos de A10: corregido, declarado o abierto, con su prueba.
La marca solo podrá avanzar hasta `01c249d`; la regla de parada fijada antes sigue igual. Lo posterior a `01c249d` lo
cubrirá la siguiente auditoría.
