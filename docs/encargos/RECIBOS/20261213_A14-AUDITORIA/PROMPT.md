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

# A14-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `06e05be574502d38141baaf0affd07f5331d7246..8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `b3ec7a97164490458247ea274c6b3a5dd28b0fa7` docs(encargos): recibo y revisión de A13-AUDITORIA (0 P1; #0035-#0049); marca en 06e05be
- `90489feeadf09c93a2dbf99b10ddbcfc601287f0` docs(encargos): F1-FUTURAS (A), G-APROBACION-PERSISTIR y G-PROXY (B), redactados en la mesa
- `aad0d64477170a93301ab801965498c2991def32` docs(planes): orden de los carriles B y E, decisiones de MFA y copias, y el extremo de las invitaciones (#0035)
- `d43498e4f81530ff06d8d19c434ded5d4120bee8` docs(encargos): G-APROBACION-PERSISTIR con permisos por tabla, ids acotados y bloqueo por expediente
- `f7eec03246ca57c8226170213b61cc7f32d03ea6` docs(encargos): D2-CALCULO (C), recibo de F1-FUTURAS (SÍ) y tarjetas nuevas de B y E
- `98fefc1ad613a5b9ed61e7b98a054c049037ec78` feat(indice): F1-FUTURAS, las versiones aún no vigentes se cargan y se buscan desde la copia
  Rutas para auditar: ["package.json"]
- `8653566cf57d69816ffa808494bc0498b9e88fff` docs(encargos): I2-CORREO (D), recibo de G-APROBACION-PERSISTIR (SÍ) y partición de B y C
- `49c2250efad6257b9ac745aeecad7ecfd68d3bc8` docs(encargos): G-MFA (E), D3-CONFLICTOS-REGLAS (C) y recibo de D2-CALCULO (SÍ)
- `4eb5f151e78e334f7306dc7a85c1d1b7b4060e66` docs(encargos): G-MFA con recorridos y pruebas de auth.ts; G-CLAVES-PERSISTIR (B); D2-CALCULO hecha
- `9535d1ae37b87adaf13771f53a182b5803730a23` docs(encargos): recibos de D3-CONFLICTOS-REGLAS e I2-CORREO y encargos de cuatro piezas del carril B
- `344680436717102da6cb5afbe9fc08d3a81a5a4d` docs(encargos): recibos y revisiones de G-IDEMPOTENCIA y G-MFA (integrar SÍ); G-CLAVES-PERSISTIR hecha
- `9f5a9dc16f2abc69c2ea1a10606154a78c881f10` feat(cuenta): G-MFA, segundo factor TOTP obligatorio con retos, límite de fallos y sesiones nuevas
  Rutas para auditar: ["web/.env.example"]
- `35be331ea4da490df1abbaa5bb34588805cf49c1` docs(coordinación): notas de G-MFA e I2-CORREO, #0038 al día y tarjetas de la cadena de MFA e invitaciones
- `f05b9efeb827ad086a7c8d9550218feec12f6e9e` docs(encargos): P1-INVITACION-RECORRIDOS (E) y G-COLA (B)
- `e939f430d72edb19000aa162613256a27bcf30ef` docs(encargos): G-MFA-UI (E) y recibos de G-CONCILIACION y G-CLAVES-RETENCION (integrar SÍ)
- `bd9a8474e3f722a6e17f2ab1948825b9854cab5c` docs(encargos): recibos de P1-INVITACION-RECORRIDOS y G-PROXY-TRABAJADOR (integrar SÍ); #0055
- `dd6afa204d79454aeb2960fa59826323098f3eb8` docs(encargos): G-MFA-RECUPERACION y G-MFA-UI con carga en frío (E); recibo de G-COLA (SÍ)
- `79333a7cb8e33bb88fcc2d1f9dbafb7dc6283938` docs(encargos): G-MFA-UI admite campos de más en el 200 de confirmación
- `4ae69bcafcc441554657d2acb7ffff7c75996261` docs(encargos): D3-HORAS (C); G-COLA hecha; #0056
- `f2dd12885ca7820b54781ce874def9ce0440b5ac` docs(encargos): G-MFA-RECUPERACION bloqueada (NO) y su reparación G-MFA-RECUPERACIONB
- `dd7addc41f3b3bc3a15b1191976fe0e05e4a7383` docs(encargos): G-MFA-RECUPERACIONB escribe RESULTADO desde el principio; diagnóstico corregido; #0057
- `f65313dc6cc8f6092377c181d3dfdaad24849b73` docs(encargos): G-PROXY-AUTORIZACION (B) y F2-MARCAS (A); la B de recuperación aplica sin --index
- `64cdf157d909ba1dccfbe28a3933edee2fad4347` docs(encargos): recibos de F2-MARCAS, G-MFA-RECUPERACIONB y G-PROXY-AUTORIZACION (SÍ); G-PROXY-TRABAJADORB
- `868f0068f2cd526037d56f5499db0fda64f35fe1` feat(comprobador): F2-MARCAS, marcas de cambios entre dos redacciones por Myers sobre tokens
  Rutas para auditar: ["tests/comprobador/marcas.test.ts"]
- `db2f68cdb80d7fb80f9bec5188f1ff985548e111` feat(cuenta): G-MFA-RECUPERACION, códigos de recuperación de un solo uso y restablecimiento por el titular
  Rutas para auditar: ["web/migraciones/026_e_mfa_recuperacion.sql"]
- `8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5` docs(tarjetas): F2-MARCAS, G-MFA-RECUPERACION(B), G-PROXY-AUTORIZACION y G-PROXY-TRABAJADORB hechas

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
