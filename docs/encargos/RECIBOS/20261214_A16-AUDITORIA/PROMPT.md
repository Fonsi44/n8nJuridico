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

# A16-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5..8eb6fd2fd8d0335d78837afcff308cc4c380d545`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `3a1720a3b01bfaeace9d9c2451c27d607254d8e1` docs(encargos): recibo de G-PROXY-TRABAJADORB, nota de F2-MARCAS y D3-CLIENTES (C); #0038 cerrada
- `0ad5ca65a740a6488dae9e4de3861f7d2ca6ceb8` docs(encargos): G-PROXY (B) y F2-COMPARADOR (A) refrescados tras sus predecesoras; #0059
- `a0a0f86a60d082322dfd9da630f3ef40c765dfca` docs(encargos): P1-INVITACION-UI (E) y F2-DIMENSIONES (A); F2-LITERALIDAD y G-MFA-REINSCRIPCION nuevas
- `76d9e67d65c9c16332dd8da6f4d5708dadb21e3f` docs(encargos): preparar comprobador, reparación de invitaciones, segundo factor y horas
- `48d4f23fcb2987fae71ac0203c3800daa868409c` docs(evidencia): cruzar 6983 mutantes de H07 y conservar la base de recorridos
- `d3baea18247123a842c4a8cf7e4061e0651d55e3` docs(planes): enlazar entregas del ensayo y separar la preparación privada del portal
- `be4ae554daed243a4ae448bc9a70f43ce88285d1` docs(encargos): reparar las citas y preparar el alcance del chat y el portal privado
- `5c47050aa70c72442900f46d0b2aeb0408914477` docs(planes): cerrar invitaciones y reinscripción y preparar D4-FIRMAB y F4-LIMITE
- `76d27ac434aa3b896d793640e3bccfc9d5ac66b4` docs(mesa): devolver referencias y preparar recuperación de acceso, horas y dimensiones
- `af2defc24a9cac1c6378fdbc41df7b16dc4bf6ca` docs(fuentes): distinguir las 68 ausencias del índice y verificar servicios de Cotejo
- `19794c434f5bd759195f1ae974b07c12293f08ca` docs(recibos): aprobar alcance y preparaciones privadas y abrir F2-REFERENCIASC
- `50a1d6fa8ccfe6cc05116b1524eeb10d3f9b880c` docs(recibos): registrar la recarga del BOE y devolver D4-FIRMAB y F4-LIMITE
- `db1918dab8a31a56386ff07824d7097977d0efdc` docs(encargos): preparar dos reparaciones y la traza de versiones de F4-PALANCAS
- `d70606b1b6501606faa958082db8fd5c1adbd91a` docs(planes): congelar F2-REFERENCIAS y F2-DIMENSIONES hasta replantear su diseño
- `c30190458afa8e4551ada4a7b2a6eaf0d39ef5e8` feat(ganchos): aplicar a las sesiones de Codex las normas neutrales del proyecto
- `4704391149705c1efee0d65a02cc6f15a40d2946` docs(ganchos): anotar la prueba en vivo de los ganchos de Codex y su alcance
- `09d794de661a91acc91c942060de19c35b962f9f` docs(encargos): G-BARRIDO, serializar la limpieza concurrente del motor (#0056)
- `35e587e9290c540e932ce64ea9b3b2b1dba9ce35` feat(herramientas): contar solo tiempo despierto en los topes y limitar a 2 los trabajos pesados a la vez
- `af1319007397e2c9cf90ffb104dbd36164c6b02a` docs(specs): comprobador de citas con lista cerrada de normas primero
- `828c69d068ad8ec6e48694a3a8d322eb32b7b9c9` docs(planes): sustituir F2-REFERENCIAS y F2-DIMENSIONES por seis tarjetas con la lista cerrada primero
- `7ddc31419ae6d08374ed284dd527ace441d4fb62` docs(recibos): cerrar #0056, aprobar D4-FIRMAC y devolver la recuperación MFA
- `2f92b65573c2ba1ac905e8d7f20b1ef6ae8ffacc` feat(herramientas): auditorías de Claude pedidas por el coordinador (Sonnet por push, Opus por tanda)
- `27ca424ea21193acb68219e0b92862983b2f38d9` fix(herramientas): auditar-claude no sobrescribe un informe existente
- `584f68289894eff206d3992751cca279f51f7009` docs(recibos): aprobar la instrumentación de F4-PALANCAS y registrar la prueba de Sonnet
- `c711a88fb559f0af4338696eca72e4381de7c0b0` docs(encargos): pedir la captura por descriptores del chat en F4-LIMITEC
- `3fb4e452c6b7364c3f6853a319098de68a83e6ee` docs(encargos): pedir el catálogo del BOE y las pruebas de recuperación en varios despachos
- `f224bb5bdbdc9be9f4006a722347dfe766b68d7f` docs(recibos): registrar la auditoría parcial A15 y sus cinco incidencias
- `0927946d836d2d8ed0f02236ff17ea79cf548b08` docs(encargos): pedir el contrato de índice v1 y el vínculo institucional local
- `9b8b3982d0aa8d2472047f07cf6c3e2151aaffbe` docs(planes): F0-FUENTES pasa al coordinador Codex e incluye el CENDOJ
- `6227b5e982bed9f0c06ba1e7d4ca750d72ec31aa` docs(recibos): aprobar F4-LIMITEC y G-MFA-MULTI y devolver F4-PALANCAS
- `86a6afbadfe4349bde82b46dc674f090678fdc3e` docs(planes): fuentes y batería del razonamiento jurídico según la decisión del 12/12
- `e073634b251882e83e23daff5e15f43a5236b147` docs(encargos): pedir la proyección de la evidencia de F4-PALANCASB
- `48d4ba77157c7d394c746a79a09098f06b223183` feat(herramientas): agrupar los worktrees en n8nJuridico-trabajo y cerrar las auditorías terminadas
- `d3ac21b3dab559621e5b9d5e0f65ff0e4ce02889` docs(encargos): pedir el control de reversión del consumo de P1-SSOB
- `5c969373fa82b620545eb49597ab189c32944eb6` test(cuenta): G-MFA-MULTI, comprobar la recuperación en varios despachos
  Rutas para auditar: ["docs/evidencia/2026-12-14-recuperacion-varios-despachos.md"]
- `e3c616c470cf84ca6148493a9591073a40834d25` feat(web): P1-CONTRATOS, validar el consumo del índice v1 por fecha jurídica
  Rutas para auditar: ["web/pruebas/indice-nucleo.test.ts"]
- `50efd387073e76f2a1b4e992501d24296cc6dd21` docs(encargos): pedir el cierre de formas, saltos y conexión de F2-CATALOGOB
- `9b07cac009e9be4e5f4a24f124e70453bf5d9fc9` docs(recibos): devolver P1-SSOB por el interbloqueo al editar el despacho
- `fca7077803186af744f588f3df1a078e032a90ca` docs(encargos): pedir el orden común de bloqueo entre P1-SSOC y el despacho
- `247f225b2aaf220f8ef635d4a66d6b72752356b3` docs(recibos): devolver F2-CATALOGOB por dos atribuciones falsas y dos fallos de lectura
- `b0003bc3ddcb1aff1db54d45c4b7dcf22b0b7aa4` docs(encargos): pedir la gramática compartida de citas y rúbricas de F2-GRAMATICA
- `785a233ef035d9c74a05026d80a68a6f20577277` docs(encargos): pedir el contraste de unicidad y conexión para F2-CATALOGOC
- `720dfeec159498d715389879f8d9eecd6082904d` docs(fuentes): cerrar F0-FUENTES y delimitar las referencias de razonamiento jurídico
- `345940643e333914c459586cf3704970536fc57b` docs(encargos): pedir el centro de confianza local y su ficha de comité en P3-CONFIANZA
- `5784b15e28f2dacb587a9f62e07c28296367987d` docs(eval): proponer la batería amplia y la validación del razonamiento en F0-BATERIAS
- `9ab6caf6fc83f73cf1519577d85b763871cf9696` docs(recibos): devolver F2-CATALOGOC por la lectura autonómica y la colisión de una fecha
- `ae9be14e982e123cc07c5bceb94dca5ea24ed78d` docs(decisiones): F4-PALANCAS, medir el redactor Sonnet y la consulta híbrida con OpenAI en la UE
- `4b75bfdfc7c64b9a34a8710d7d5ac8bd43729d14` docs(eval): ordenar F4-PALANCAS con las pérdidas de cobertura después de T66
- `f64c0a5112a3fd7ad88b071a49cbabf0327ec238` docs(despacho): anotar la respuesta de SGNTJ sobre la homologación de LexNET
- `6e8913e34ff9ccc8d115223de5986d1d8d0cafe0` docs(encargos): pedir el ensayo local de orden de artículos en F4-PALANCASC
- `a03252a202f20e2c0d29c9aa226be2b45add27ef` docs(encargos): pedir el cotejo de un alquiler en la portada de P3-WEB
- `0c8baa18dc0e4edfd57792fe18b6eb8cd17f5993` docs(chat): acotar la medición híbrida de D12 y abrir F4-FECHAS tras el embudo
- `e77990e9c66c2660551319418f97f22f25e6f743` docs(decisiones): F4-PALANCAS con un tope de 200 USD y optimización obligatoria
- `8eb6fd2fd8d0335d78837afcff308cc4c380d545` docs(plataforma): tope de 200 USD para F4-PALANCAS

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
