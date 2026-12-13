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

# A12-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Rango: `01c249df841cb8020fa18767edba484e02b6571a..4affe9ed631e77739588acd9310df55175494340`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `241fca51fcfe76b2f5c2d7e7b75c2ce41d772214` docs: correcciones previas a A11 (calibración con dueño, P1-CONTRATOS en §28, P1-INSTRUCCIONES al día, D27)
- `9073e12b0657bfc58c880ca8068c43894ac32f0b` docs: correcciones de la auditoría D33 A11 (5 P2 de documentación y 3 P3) y decisiones del propietario en D12
- `ebfa190979dbd5ac8be9656d6cfb67ea6e59526f` docs(encargos): recibo de A11, su reapertura única y el encargo H08-COMPROBAR-RUTAS
- `9f4918c59e9a531f25748b18c099ea6de05a0936` docs(encargos): H08 con el patrón de migraciones que acepta el migrador de la web
- `89bf72b9396fb074ae485c993af5920445fe9c3d` docs(conocimiento): tanda 1, verificaciones de fuentes (F0) y del motor (E0)
- `04547262947d758ff30c420ec6052f966ebbc0ef` docs(decisiones): D35 con las decisiones del propietario del 13/12 y D10 fusionada en D4
- `ee70bc9f544977b4303d2769d67880b3d7a738e8` docs: la revisión legal y fiscal es propia en todos los planes (D35)
- `c1a1f9f775a26a719876f89e35a97f080d3cdc7e` docs(conocimiento): OCRmyPDF sin Ghostscript confirmado y exclusiones de la Ley 37/2007 para la DGT
- `380557c2aa618f6771f3fbc08e1d63f9b4aa1189` docs(encargos): H08B, reaplicar H08 sin tocar las auditorías
- `4b803f70d0f2f575146eb9bea722dc445be8b46d` docs: residuos de D35 y una viñeta por fuente en la reutilización
- `ba0879805870407c47cbeedb5934309ca5c226d6` docs(conocimiento): Petete no pide sesión; corrige el dato del 12/12
- `54ed2a0fc4b1c0f48b8651a77972561807f3fb2a` docs(planes): P4-LEGAL con descargo de responsabilidad y cláusula de limitación
- `a7dfeb142e5aea382052570a1e026b8ff1f14bf1` docs(planes): sección de tarjetas con marcadores y tarjetas.json como compartido
- `73886cffe0e397bdbaa76aa1e1c010e2183f6c39` docs(encargos): H09 (tabla única de tarjetas y validador) y H10 (cierre con auditoría abierta)
- `0f210a146e691cad2fdbf52d7973690b1cd5aa10` docs: H09 con un solo orden por tarjeta, Petete como decisión pendiente y migraciones por carril
- `a7812d0fb74d5e612fbef346a014ea7357ac3c1f` docs(encargos): H09 sin etapa por tanda (un solo orden)
- `c2b4ceb99fd8ba800b97f4b00dae06bbbd5aac3b` docs(encargos): H11, D32 sin bloqueos falsos ni consultas repetidas
- `0839c287285247feed176eb450a9afddfc1ddeba` docs(encargos): H11 sin quitar la caducidad útil ni crear sobreconsultas; H09 con viñetas sangradas
- `c3e92300e2c421094ca11bd89bda714e817bad20` docs(conocimiento): el propietario decide leer Petete de forma automatizada
- `3b43668f73cc56c136d63535e65e2c1e5d510428` docs(planes): P1-SSO partida de P1-CUENTA y la conexión de D1-ASUNTOS al motor en G-WEB-MIGRACION
- `bdd89c6cc1453ac2181297b7e34bee1915d6dd7d` docs(planes): herramientas/tarjetas.json con 119 tarjetas y su tabla generada en PLANES.md
- `5a8115cbe353362620be591480749e21c819e3ad` docs: la tabla de tarjetas es la única fuente del orden, el carril y el estado
- `271e0e598e28ca9a53eb6740b0be2669e26d4e56` docs: restos de prosa frente a la tabla de tarjetas y reapertura de A11 con el cotejo real
- `9e549f05dddf77d6022abe2d1b860183cecaf0a9` docs: la tabla recoge el orden que quitó la limpieza y §28 sin restos de A11
- `ac4b79d6751b13dd113203b6b0b57501d4e58fc6` docs(encargos): H12, tandas con grupos simultáneos y la tabla de tarjetas como puerta del lint
- `2277f5c091d880906125a0c448f188fb1fed4127` docs: el orden de fases pasa a dependencias de la tabla y H12 queda en la puerta del lint
- `50aa151af2dc289dd9794fc403d1b91b160adcac` docs(decisiones): D33, la marca avanza sin P1 y los P2 y P3 pasan a incidencias
- `1b378b95e9a95bec45c1f526b941f4e0f0a1edde` docs: corrige las incidencias de A11 (#0020-#0024) y P2-PAGO en la tabla de tarjetas

## Lo que hay que hacer

**Regla D33 vigente (propietario, 13/12/2026, «Sin P1, avanza»):** la marca avanza si el dictamen no tiene ningún P1;
cada P2 y P3 pasa a una incidencia con dueño y la siguiente auditoría verifica su arreglo. Clasifica cada hallazgo como
P1, P2 o P3 y da el recuento en la primera línea del dictamen.
**Primero:** verifica el arreglo de las incidencias de A11, #0020 a #0024 (`.projectmem/issues/0020-…` a `0024-…`;
dictamen en `docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md`, apartados R1 a R4 y «Observaciones»), con el
script de requisitos transitivos de ese dictamen y `node herramientas/tarjetas.mjs comprobar`.
**Después, por riesgo, lo del coordinador** (H08 a H12 son de Codex, ya revisados por D7; sus trailers los excluyen del
rango): el diseño de H11 en su ENCARGO y REVISION (relaja el control D32 sobre el coordinador); la tabla
`herramientas/tarjetas.json` y la prosa que remite a ella; `herramientas/carriles.json`; `.gitleaks.toml`; las filas D33 y
D35 de DECISIONES; la decisión de leer Petete de forma automatizada (`docs/conocimiento/paginas/reutilizacion-fuentes.md`).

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
