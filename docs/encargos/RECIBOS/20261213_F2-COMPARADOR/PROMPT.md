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

# F2-COMPARADOR · Consultar un artículo a fecha y comparar dos redacciones de la misma copia del BOE

Complejidad: alta (vigencia histórica, identidad de versión, enlace público y cambios reversibles)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- F2-MARCAS integrada (`868f006`). Contrato cotejado en `main` (`b92a01e`), `src/comprobador/marcas.ts:1-4,51-76`. Reutiliza `marcarCambios(original: string, comparada: string): Marca[]` de `./marcas`. `Marca` es `{tipo:'igual',etiqueta:'Sin cambios',texto:string} | {tipo:'suprimido',etiqueta:'Texto suprimido',texto:string} | {tipo:'añadido',etiqueta:'Texto añadido',texto:string}`. No toques el algoritmo ni su batería.
- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:10-31,45-62`, plan de empresa `docs/empresa/plan-de-empresa.md:112-113,151,193,235,653`, D5, D7, D33 y D34 en `docs/DECISIONES.md`, spec del chat `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:39,51-52`. Lee `docs/conocimiento/paginas/boe-api.md:18-36,43-59` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'F2-COMPARADOR|comparador de redacciones' docs/` sitúa la tarea en F02. `pjm search "F2-COMPARADOR"` y `pjm search "comparador"` no dieron coincidencias.
- Ya hay lectura visual y comparación de versiones en `web/componentes/normas/Regla.tsx:106-152,156-209` con `web/lib/boe/diferencias.ts:3-12` y enlaces en `web/lib/boe/articulo.ts:39-57`. El Plan 5:20-21 asigna al núcleo la consulta y a la web el consumo de contratos. Entrega el comparador del núcleo con marcas textuales accesibles y enlaces, sin otra pantalla, cambios del chat ni dependencia de `web/`. El paquete `diff` solo está declarado en la web.
- `src/indice/contrato.ts:11-32` y `src/indice/proveedor.ts:6-36` localizan por norma y bloque. `pasaje` puede ser solo un trozo. La cita de cada lado sale del texto completo de la misma copia. `src/cache/repo.ts:17-45,180-198` valida metadatos y bloques y exige punto de avance válido y concordancia de revisión de fuente y copia. `src/core/vigencia.ts:7-51` ya resuelve vigencia y desempates. No cambies sus reglas.

## Lo que hay que hacer

1. Empieza por las pruebas de las dos fechas del paso 6 y los rechazos, registra el rojo y avanza en ciclos. En `src/comprobador/comparador.ts` exporta `consultaComparador` y `respuestaComparador` con zod estricto, sus tipos inferidos `ConsultaComparador` y `RespuestaComparador` y `compararRedacciones(pool:Pool,entrada:unknown):Promise<RespuestaComparador>`. Consulta `{normaId,blockId,fecha,compararCon?,marcaCopia?}`. Usa los patrones de `web/lib/chat/contrato.ts:7-13` para norma y bloque (máximo 200 caracteres) sin importar la web. Fechas de calendario con `z.iso.date()` y `parseIsoDate` de `src/domain/types.ts:1-15`. Rechaza antes de consultar fechas imposibles, URL, texto libre adicional y campos desconocidos. La marca, si se aporta desde F1, es cadena no vacía.
2. Lee una sola vez `createPgCacheRepo(pool).getCopiaNorma!('boe',normaId,new Date(0))` como `src/sources/boe/local.ts:12-21`. Exige coincidencia de fuente, norma y bloque único. Devuelve `{version:1,estado:'copia_no_disponible'}` si falta la copia coherente o la marca solicitada difiere de `norma.fechaActualizacion`, y `{version:1,estado:'bloque_no_localizado'}` si en una copia coherente falta el bloque. Datos contradictorios, copia mal formada o fallo de lectura deben producir error técnico genérico sin incluir el texto. No recurras a la red, no sincronices ni sustituyas por otra norma. Identifica `marcaCopia` como revisión de la fuente, sin presentarla como hora de la última sincronización.
3. Para el bloque presente devuelve `{version:1,estado:'consulta',normaId,blockId,marcaCopia,original,comparada,marcas}`. `original` corresponde siempre a `fecha` y `comparada` a `compararCon` o null si se omitió. Mantén ese orden incluso al comparar hacia atrás. Usa `resolveVigencia(norma,bloque,fecha)` para cada lado (`src/core/vigencia.ts:27-51`), sin perder `derogada` ni inventar fechas. Cada lado conserva su `fecha` solicitada y `estado` igual al discriminante `kind`. En estado distinto de `vigente` conserva `desde` cuando exista y no emitas texto como aplicable. Ante texto vacío o solo espacios devuelve `estado:'sin_texto'`, sin propiedad `texto` en ese lado. Con un bloque sin versiones conserva `no_vigente_en_fecha`. Nunca elijas por posición en la lista, fecha de hoy o mera publicación.
4. Si hay texto aplicable incluye `texto` literal sin recortes, `idNorma` de la versión, `fechaPublicacion`, `vigenteDesde` y `vigenteHasta` exclusivo (mínimo entre la siguiente fecha de vigencia estrictamente posterior del bloque y la derogación conocida de la norma, null sin fin conocido, `src/indice/trozos.ts:121-126,169-173`). Exporta la función pura `vigenteHasta(versiones:readonly BlockVersion[],desde:IsoDate,fechaDerogacion:IsoDate|null):IsoDate|null` para ese cálculo. Para `publicacion` exporta `enlacePublicacion(idNorma:string):string|null`. Solo admite el id de la disposición que produjo esa versión con `/^BOE-[A-Z]-\d{4}-\d{1,6}$/` (coordinación, 13/12/2026). Si no cumple devuelve null. Si cumple usa `https://www.boe.es/diario_boe/txt.php?id=` más su id codificado (patrón de `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:45-48`). No uses una URL arbitraria de la ficha. Para `estaRedaccion` exporta la función pura `enlaceRedaccion(normaId:string,blockId:string,version:BlockVersion,versiones:readonly BlockVersion[]):string|null`. Usa `encodeURIComponent` para la norma y el bloque y después `new URLSearchParams({redaccion:version.fechaVigencia,fijada:version.idNorma}).toString()`, en ese orden, seguido de `#articulo`. Conserva la forma `/normas/<normaId>?bloque=<blockId>&redaccion=<fechaVigencia>&fijada=<idNorma>#articulo` de `web/lib/boe/articulo.ts:39-57` con cada valor codificado. Si la pareja fecha de vigencia e id no identifica una única versión, deja ese enlace en null. Distingue la redacción fijada de `ultimaDisponible`. Si la versión de ese lado es la de mayor tupla cronológica `(fechaVigencia,fechaPublicacion,idNorma)` del bloque, `ultimaDisponible` es `/normas/<id>?bloque=<b>#articulo` con id y bloque codificados y sin `redaccion` ni `fijada`. Para un lado histórico deja `ultimaDisponible:null`. Usa `versionEnFecha` de `src/core/vigencia.ts:7-23` con la fecha de vigencia máxima de la copia, incluido el desempate final por texto cuando la tupla coincide. No supongas que la última versión de la copia sea aplicable a la fecha original. Conserva `estaRedaccion` como enlace fijado cuando sea inequívoco. Nunca incorpores al enlace público las fechas privadas de consulta. Al volver, `original.fecha` sigue disponible para el consumidor.
5. Importa `marcarCambios` y `type Marca` de `./marcas` (F2-MARCAS). Solo si ambos lados tienen texto aplicable calcula `marcarCambios(original.texto,comparada.texto)`, mantén la correspondencia estricta entre tipo, etiqueta accesible y texto no vacío, y valida la respuesta completa. Si falta la comparación o cualquiera de los lados no es aplicable, incluido `sin_texto` en uno o en ambos, devuelve `marcas:null`. Nunca emitas un `igual` vacío. No añadas dependencias.
6. Reproduce el art. 9 de la LAU de `tests/indice/copia.ts:10-25` con las fechas del plan de empresa, línea 113. Comprueba los textos contra el XML completo de la copia y las fechas contra la comprobación previa. No atribuyas a la prueba un dictamen de aplicación al caso ni la medición comercial de F2.

## Comprobación previa

- En `main` (`b92a01e`), tras F2-MARCAS, `rg -n 'compararRedacciones|articuloEnFecha|redaccionEnFecha|compararVersiones' src tests` dio rc 1. `node -e 'const fs=require("fs"); for(const f of ["src/comprobador/comparador.ts","web/lib/boe/diferencias.ts","web/componentes/normas/Regla.tsx"])console.log(f, fs.existsSync(f))'` dio false, true y true.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {marcarCambios}=require("./src/comprobador/marcas.ts");console.log(marcarCambios("plazo A","plazo B"))'`. Dio `igual` («Sin cambios», `"plazo "`), `suprimido` («Texto suprimido», `"A"`) y `añadido` («Texto añadido», `"B"`). `Marca` es un tipo y se importa con `type`.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const fs=require("fs"),{parseFullText,parseMetadata}=require("./src/sources/boe/parse.ts"),{resolveVigencia}=require("./src/core/vigencia.ts"); const leer=f=>fs.readFileSync("tests/fixtures/boe/"+f,"utf8");const n=parseMetadata(JSON.parse(leer("lau-metadatos.json"))),b=parseFullText(n.id,leer("lau-texto.xml")).find(b=>b.blockId==="a9");console.log(n.id,n.fechaActualizacion,b?.versions.length);if(b)for(const d of ["2015-01-01","2024-01-01"]) {const r=resolveVigencia(n,b,d); console.log(d,r.kind,r.version?.fechaVigencia,r.version?.fechaPublicacion,r.version?.idNorma,r.version?.text.length)}'`. El fixture `BOE-A-1994-26003`, marca `20261113T084105Z`, tiene 9 versiones en a9. En 2015 salió `vigente 2013-06-06 2013-06-05 BOE-A-2013-5941 3273` y en 2024 `vigente 2019-03-06 2019-03-05 BOE-A-2019-3108 3292`. Solo evidencia del fixture local.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {rutaRedaccion}=require("./web/lib/boe/articulo.ts");console.log(rutaRedaccion("BOE-A-1994-26003","a9",{redaccion:"2013-06-06",fijada:"BOE-A-2013-5941"}))'`. Salió `/normas/BOE-A-1994-26003?bloque=a9&redaccion=2013-06-06&fijada=BOE-A-2013-5941#articulo`. En el mismo módulo, `rutaNorma("BOE-A-1994-26003","a9")+"#articulo"` dio `/normas/BOE-A-1994-26003?bloque=a9#articulo`.

## Archivos que puedes tocar

`src/comprobador/comparador.ts`, `tests/comprobador/comparador.db.test.ts`, `tests/comprobador/comparador.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `comparador.db.test.ts` reutiliza `test` de `tests/indice/copia.ts:14-34` en Postgres temporal. Comprueba ambas fechas de LAU, consulta simple, fechas invertidas, misma redacción, inicio y fin exclusivo, empate de vigencia, versión futura sin adelantarla, bloque ausente, copia incompleta, marca vieja, texto vacío en un lado y en ambos (sin campo `texto` en cada lado vacío y con `marcas:null`), bloque sin versiones (`no_vigente_en_fecha`), ninguna marca igual vacía, norma anulada, norma derogada con y sin fecha, artículo derogado, error técnico, enlaces de publicación y de retorno. Con versiones desordenadas y fechas empatadas comprueba `ultimaDisponible` para la ganadora con la segunda cadena exacta de la comprobación previa y null para la histórica. Verifica ausencia de fechas privadas en enlaces y que la comparación no cambia la fecha original. Sin red ni base del proyecto.
- `comparador.test.ts` prueba sin Postgres los esquemas `consultaComparador` y `respuestaComparador` y las tres funciones puras. Con casos válidos como control, exige rechazo por campo desconocido, URL en lugar de identificador, fecha `2015-02-30` y marca vacía en la consulta. En la respuesta prueba campo desconocido, marca de copia vacía, `igual` con `texto:""` y cualquier elemento añadido o suprimido de `marcas` con texto vacío. Rechaza también `marcas` si falta texto aplicable en algún lado. Para `enlacePublicacion` comprueba URL exacta de 2013 y 2019, id inválido, longitud de una y seis cifras admitidas, siete rechazadas y ausencia de URL cuando no procede. Para `enlaceRedaccion` exige la cadena exacta de la comprobación previa, codificación de bloque y null en ausencia o ambigüedad. Para `vigenteHasta` prueba orden alterado, empate, fecha posterior más próxima, derogación anterior al siguiente cambio y fin desconocido. La prueba de BD verifica además que las marcas conservan etiquetas y reconstruyen literalmente ambos textos.
- Con la base temporal de la regla 8f activa ejecuta `GIT_DIR=/nonexistent pnpm test tests/comprobador/comparador.db.test.ts tests/comprobador/comparador.test.ts tests/comprobador/marcas.test.ts tests/indice/proveedor.db.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/comprobador/comparador.ts`.

## Aceptación

- Órdenes a cero, Postgres ejecutado con limpieza acreditada, ≥ 85 % de mutación por fuente (regla 8g). Cita literal completa, ambas redacciones reconstruibles y enlaces oficiales sin datos del usuario. Sin escrituras de producto en la copia, llamadas externas ni cambios del índice, chat, web o controles. RESULTADO dirá expresamente que el patrón `txt.php?id=` no se ha comprobado en línea para 2013 ni 2019. Explica que `vigenteHasta` toma la siguiente fecha estrictamente posterior, mientras `src/indice/trozos.ts:169-173` toma la versión siguiente por posición. Separa las pruebas del núcleo del consumo web y de la batería ciega, fuera del encargo.

## Dudas para el coordinador

¿Se valida este contrato del núcleo para que P1-CONTRATOS lo conecte a la interfaz de normas existente? El patrón de enlace oficial consta en la documentación local. Queda pendiente su comprobación en línea por coordinación.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
