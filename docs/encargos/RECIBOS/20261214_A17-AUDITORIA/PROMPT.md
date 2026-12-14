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

# A17-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `8eb6fd2fd8d0335d78837afcff308cc4c380d545..5c4b6f1c9f9f2a6af155a2661c237141953750b4`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `193e8dc297e75777350515f4330980a72878560f` docs(planes): residencia UE de OpenAI en E5-DESPLIEGUE y tope de F4-PALANCAS
- `46339cb31d6e17443d8fe5281bdcf6bfbe2c60cb` docs(encargos): pedir el perfil de pgvector y devolver F4-PALANCASC por tres fallos
- `133fcedbc767a911e24a1de0d10512ca2b923f94` docs(encargos): exigir identidad de ficha y selección en F4-PALANCASD
- `c9c7941474b26039915157b88e3278861f0318f8` fix(herramientas): corregir los cinco hallazgos de A15 en el reloj despierto y la cola
- `f0594255b847ead8b570df87226544a31eea60bc` docs(recibos): aprobar F4-PGVECTOR y P3-WEB y verificar la recarga programada del BOE
- `2afe42fd9543fa58e32ddeeaa9474700047f9c97` fix(herramientas): corregir siete hallazgos de A16 en los cierres, el auditor y el plan
- `3a73ca5c54dcba1215f1fb11467eec6ed9cc94d2` fix(herramientas): D18 reconoce git tras asignaciones de entorno y envoltorios
- `141d59bff406d54085af1ebfd5931654cee2da56` fix(herramientas): directorioFueraDe decide por componentes de ruta, no por prefijo
- `819eb63d23f24ef48c8edc9246d882505483a1bc` docs(recibos): aprobar F4-PALANCASD y encargar el cálculo local de P2-PLANES
- `0a1c00b6594a11eb6fc9dcba0381448f439e4558` docs(evidencia): medir la carga completa de T57 y estimar el gasto de F4-PALANCAS
- `2f47a9c5ebd6dcbd9e3173e77f5ad7fa65986330` docs(encargos): pedir el arreglo de fechas de consulta y cerrar los defectos de F4-PALANCASC
- `c770e23b37e33d5aa19ea2323bc1127bd2f7eaf2` docs(encargos): pedir el protocolo de pilotos y devolver las fechas ambiguas a reparación
- `8a9b0387bab9e5650e6f3fbc2ab324f910e9f565` docs(encargos): exigir que la fecha delimite la pregunta de vigencia
- `0fe8494da5b2be92e2a48205b574b9bac753823f` docs(encargos): exigir una sola consulta temporal independiente de la materia
- `dbf14b653cfe3d6d78c52c54856d2ce9c6e6875e` docs(encargos): exigir trazabilidad del gasto y los reintentos de cada réplica
- `6fe63b3e674fcf97784b8073239d418de6959915` docs(encargos): exigir la retirada de datos ante una confirmación incierta del segundo factor
- `f636e8e8a322027c4436717e66b5afa78f7cd7ad` build(web): fijar uqr 0.1.3 para dibujar el QR de alta localmente
- `35d9ecffeb99d663f37f64625f958322d56cbbd3` docs(encargos): preparar la clave manual y el QR local del segundo factor
- `35fa2b335acc4e1f87907405c6deab2b95ff4cff` docs(planes): dar de alta G-MFA-UI-RECUPERACIONB, G-MFA-QR-BASE y G-MFA-QR
- `18bc5fd92eae22b5839e0f5aa6ba2fd7db745f54` docs(conocimiento): decidir la conservación de antecedentes y la pérdida total del segundo factor
- `e46a692947063bddaa5a5a98d211242260ed69e9` docs(encargos): pedir el cotejo del sistema emitido en cada intento y devolver F4-FECHASC
- `5c4b6f1c9f9f2a6af155a2661c237141953750b4` docs(despacho): limitar los antecedentes de conflictos al índice privado del despacho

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
