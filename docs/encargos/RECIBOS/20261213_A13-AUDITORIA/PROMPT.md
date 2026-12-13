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

# A13-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `4affe9ed631e77739588acd9310df55175494340..06e05be574502d38141baaf0affd07f5331d7246`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `822e5a3113f05052b4bc52db20716927b4b803cf` chore(web): devDeps de Stryker 10.1.1 para H05-STRYKER-WEB, con las correcciones de osv del núcleo
- `8c9e8eca64c1f5ed1f4839b548022ca3449e23de` chore(web): script mutar (stryker run) para H05-STRYKER-WEB
- `86a775d9a5ab751c2545c1eb45e6509c70a31cd6` docs(encargos): H05-STRYKER-WEB, configuración de Stryker en la web probada en un archivo
- `b8450f587970b68ea79fb29c9ded2896ad44442e` docs(encargos): H05 con sandbox, esquemas y opciones comprobadas; puerta del 85 % aparte (H13)
- `8ac6e83f3ff23ec9b25ac486ac31fbdaf0d159e3` chore(web): quita la entrada duplicada de Stryker en .gitignore
- `81243970b8af77979bf918bea9528cf2103e6a79` docs(encargos): primera oleada de la tanda 2, F1-INDICE (carril A) y G-SALIDA con G-APROBACION (carril B)
- `10496298cf9567a9ec7c6337a6271cf93a7c2bc1` docs: encargos de A y B corregidos, tarjetas partidas y regla del 85 % sin excepción en la web
- `e5e4e994e4e85041948cf1b29b35c438dd56a07f` docs(encargos): H15-LECCIONES, lo aprendido en projectmem aparece cuando toca; H05 hecha
- `2e326a8f4098868fda690801bbdb353fd690a696` docs(encargos): retoques de F1-INDICE, G-SALIDA y H15 antes de lanzar
- `5c8bb69a727b105b9326bf75670b6676f97f03ce` docs(encargos): segunda pareja de la tanda 2, F1-INDICE-CARGA (A) y G-CLAVES (B)
- `e85906faa7795e06ec249dd0e9ebb41d1808954f` docs(encargos): retoques de seguridad de G-CLAVES y del índice de F1-INDICE-CARGA
- `96fcd0ac646360fe1cc8fc5d03d9c5f958e4731d` feat(indice): F1-INDICE-CARGA, todas las versiones en una tabla propia con índice léxico
  Rutas para auditar: ["tests/indice/cargar.db.test.ts"]
- `138b71d67c512367cb120a92db3096a95122c753` docs(encargos): H16-GANCHOS, cierre por tandas con techo de 50 y D32 sin sobreconsulta
- `50cf99088d3829940d940d9ff6da5bdda66e9869` docs(encargos): tercera pareja de la tanda 2, T57B (A) y G-CLAVES-LLAVERO (B)
- `3daf2b09021cc65df60a57112193b5365d895fef` docs(planes): F1-INDICE-CARGA hecha tras la carga real en la base chat
- `00e2aa35c747a937f8f9f1eae86800307c8307d9` feat(indice): T57-EMBEDDINGS y T57B, embeddings por lotes con tope que comprueba la liquidación real
  Rutas para auditar: ["package.json","src/salida/excepciones-transitorias.ts","tests/salida/arquitectura.test.ts"]
- `92a44219a96cca5f081ca13d1d6065e402645441` docs(encargos): recibo y revisión de H16 (integrar SÍ, con visto bueno); T57B y G-CLAVES-LLAVERO hechas
- `06a40441ff671fff3b2bea3f47e976f2b9b0a372` docs(encargos): H13 (puerta del 85 % en la web), F1-PROVEEDOR y G-REGISTROS (carril A)
- `27a22112be43142f066dec322840f6a00dd3949a` docs(encargos): retoques de H13, F1-PROVEEDOR y G-REGISTROS antes de lanzar
- `577e78522d206cf67b2538ff1d036ad2cb5b99ef` docs(encargos): G-AISLAMIENTO con base propia del motor, rol sin bypassrls y pruebas de fuga
- `8540b686c7370fb374433241960426a869e52c0e` docs(encargos): G-AISLAMIENTO con dos roles con LOGIN, contexto sin cliente crudo y barrido de huérfanos
- `fcb0d737b7ff1e85ce77be460c32e9e00cc7ba4d` docs(planes): F1-PROVEEDOR, G-REGISTROS y H13 hechas
- `18bb013821792b0a136fabd2ffcd74a61693d3f3` docs(encargos): P1-CUENTA-VERIFICACION (#0017 y #0018, carril E) y D1-ASUNTOS (carril C)
- `85b3aa5ba29f4d99aa27eb094911f4410be451b6` docs(encargos): P1-CUENTA-VERIFICACION sin herencia de estado e invitación como único camino
- `b2fd8cf7f27968c96e9fe39e8d7f4b997cf72921` docs(conocimiento): verificación I0 de Google, Microsoft, AppSource y tiendas; I0 hechas
- `8b4bc6909b9171e2102fe99d41af253849d62dd7` docs(conocimiento): verificación D0 del despacho, decisiones de LexNET y Verifactu y borrador de consulta
- `4f8c7470313be9ac0f48fe4c02544ad32154dd6f` docs(encargos): H18, la puerta de la web con rutas de Next con corchetes
- `6e29c79ac7473b3dce2ac7b700881b2da9132397` docs(encargos): recibos de H18 (NO, premisa errónea) y D1-ASUNTOS (SÍ); P1-INVITACION-UI
- `c7374f957e73f80d568dfc81896dd06b8cd14f75` feat(expedientes): D1-ASUNTOS, ficha del asunto cifrada con partes, órgano, cuantía y cronología
  Rutas para auditar: ["web/migraciones/023_c_ficha_asunto.sql"]
- `06e05be574502d38141baaf0affd07f5331d7246` docs(coordinación): arreglos A12 (#0027-#0033), alcance de LexNET y Verifactu y mesa del redactor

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
