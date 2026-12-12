# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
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

# A08-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Rango: `cb034e5727a43e1a00bb53c079d1dc72e4861ec7..a78b2dcab9027e52648df0a2b5733b840614f1f3`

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

## Prioridades del coordinador (léelas primero)

Son muchos commits: dictamina primero, por este orden, lo que decide mediciones o gasto, y después el resto por muestreo
declarado.

1. `docs/evidencia/2026-12-12-etapas-busqueda.md` (`a78b2dc`) contra los seis informes de `eval/resultados/` y los
   scripts `2026-12-12-validez.py`, `2026-12-12-alcance.py` y `2026-12-12-bloques.py`: ¿cada cifra sale de ellos?
   ¿la regla de parada se aplicó como está sellada en `eval/PRERREGISTRO.md`?
2. `docs/evidencia/2026-12-12-bloques.py` (`aa02e19`): ¿el casado por título equivale a `coincideArticulo` del juez?
3. Recibos de T57 y T58 (`ENCARGO.md`, `INICIO.json` corregido a mano en `e4abbc0`, `REVISION.md` de T57).
4. `docs/web/PROMPT-codex-escritorio.md`: ¿el aislamiento que describe se sostiene (rol `web` de Postgres, puertos,
   lockfile propio)? No ejecutes nada contra la base de datos: léelo.
5. `docs/conocimiento/paginas/reutilizacion-fuentes.md`: ¿cada afirmación sobre licencias tiene fuente citada y
   comprobable, o se marca como no verificada?

Prohibido: abrir `.env.local`, llamar al BOE, a Anthropic o a OpenAI, y escribir en Postgres.

## Reapertura (verificar los arreglos del autor)

El autor corrigió tus hallazgos en `df99bde` (licencias; el puerto local **solo en el prompt**: `web/package.json` de
`codex/web-workspace` sigue sin `-H`, es archivo de Codex web y se corrige allí o en la auditoría de la web; P2 del tope
de T57 en su revisión) y
`70a76a6` (nota de evidencia: lectura de la copia comprobada y sin comprobar, consultas SQL de D3, sonda y salida
versionadas en `docs/evidencia/2026-12-12-sonda-lee-copia.*`). Declarado por el autor y pendiente de corregir en la nota: entre `9154f20` y `83e1bc4` cambiaron
`src/pipeline/run.ts`, `src/pipeline/contrato.ts` y `src/server/chat.ts` (T54), así que la comprobación previa a la base
corrió con el pipeline anterior a T54; la nota solo nombra `src/cache` y `src/sources`. Tu worktree se pone en la punta de `main`.

**Primera línea** de `tmp_codex/RESULTADO.md`, encima del contenido actual (consérvalo):
`Arreglos de A08: CONFORME | NO CONFORME`, con el motivo en la línea siguiente. Dictamina solo si tus hallazgos quedan
cerrados o declarados con honestidad (lo no probado, dicho como no probado). Lo nuevo, en una lista aparte. Mismas
prohibiciones: sin `.env.local`, sin red y sin escribir en Postgres.

## Reapertura 2 (verificar los arreglos de la reapertura)

Arreglos en `5a5c64b` y `4c05f39`: la sonda previa a la base queda **sin acreditar** (desviación 3 y punto 1 de «Lectura
de la copia», con el pipeline anterior a T54 declarado); el punto 4 es un indicio retrospectivo, no una prueba; las
atribuciones de DGT (inferencia del RD 1495/2011, la ficha enlaza Petete) y DGSJFP (licencia sin verificar); la
revisión de T57 dice «integrar la rama: NO» hasta T57B y el último brazo. Pendiente declarado, fuera de este rango: la
escucha local de `web/package.json` en la rama de la web.

**Primera línea**, encima de lo actual (consérvalo): `Arreglos de la reapertura de A08: CONFORME | NO CONFORME`, con el
motivo en la siguiente. Solo esos dos commits; lo nuevo, en lista aparte. Mismas prohibiciones.
