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

# F4-PALANCASFC · Vincular el sello a su sección y validar el corte de ambos informes
Complejidad: alta (procedencia del sello y validación temporal a microsegundos)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Continúa la referencia independiente de F4-PALANCASF, cuyo contrato está en `docs/encargos/RECIBOS/20261214_F4-PALANCASF/ENCARGO.md`. Lee `docs/encargos/RECIBOS/20261214_F4-PALANCASFB/REVISION.md` y `tmp_codex/salidas/palancasfb-independiente.md` del principal. El dictamen devuelve #0132 y #0133. Conserva el acumulado de `oro-articulo-fb` sobre `11ada24`, con SHA-256 `4127721607165c5295a3a2a13d5a9001fd479f514b1319e4463e6f830e0ef227` del diff indexado de cuatro rutas.

## Lo que hay que hacer

1. TDD, #0132. `eval/copia-oro.ts:69-80` solo separa algunos encabezados de nivel dos y cuenta firmas dentro de código. Vincula exactamente una firma válida con la sección real `## v1.1` fuera de código. Reconoce los límites Markdown que cierran esa sección, incluidos niveles superiores y encabezados ATX hasta tres espacios de sangría. Distingue apertura y cierre de cercas de backticks o virgulillas, incluido su largo. Una firma o un encabezado dentro de un bloque de código nunca acredita ni aporta límites. Para sintaxis no soportada que pueda afectar al límite o procedencia, falla cerrado. Conserva el hash de los bytes originales, el UTF-8 estricto y los rechazos de secciones o firmas duplicadas. Ante sello ajeno, oculto, ambiguo o incorrecto, `sello_invalido` y cero consultas. Conserva el control positivo sintético y añade pares que varían encabezado, sangría y cercas en `tests/eval/copia-oro.db.test.ts`. Mantén intactas las guardas SQL y el corte de la consulta ordinaria.
2. #0133. `eval/oro-articulo.ts:264-267,316-320` valida formato y límite inferior pero deja pasar dos marcas futuras idénticas. En `cotejarOroArticulo` valida por separado las cabeceras de referencia y observado antes de comparar contenido. La marca debe ser canónica UTC con seis decimales, posterior al origen Unix y dentro del límite temporal de comprobación. Usa el mismo límite para ambos lados, con reloj controlable en pruebas y sin perder microsegundos de la marca. Mantén la llamada pública con dos argumentos y los objetos puros sin cabecera de F. Si el reloj disponible solo da milisegundos, documenta la resolución y prueba la frontera sin redondear las marcas al cotejar su identidad. Conserva el motivo de cabecera del lado inválido. En `tests/eval/oro-articulo.test.ts` prueba dos informes inválidos iguales, uno inválido por lado, corte válido igual, un microsegundo distinto y un corte inmediatamente futuro con referencia temporal fija.
3. Conserva el resto de F y FB: versiones completas, procedencia, denominadores y distinción entre extracción y cotejo. Solo fixtures sintéticos nuevos. Sin abrir baterías, calcular oro real, medir, llamar a APIs o cambiar juez, datos, prerregistro o herramientas. Las regresiones automáticas preexistentes mantienen sus lecturas internas normales.

## Comprobación previa

Repetí en `11ada24` con índice `41277216…`. Los guiones son demostraciones y salen rc 0 aunque el contenido muestre el defecto. El control de nivel dos sin sangría da cero consultas y `sello_invalido`. El encabezado con sangría, el nivel uno y la firma entre virgulillas dan una consulta y `true`. Con dos cortes `9999-12-31T23:59:59.999999Z`, el cotejo devuelve `{ coincide: true, motivos: [] }`. Después del cambio, el positivo conserva una consulta, los negativos fallan antes de consultar y las dos cabeceras futuras nunca concuerdan.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas
shasum -a 256 "$d/fb-sello.sh" "$d/fb-sello-codigo.sh"
sed "1d" "$d/fb-sello.sh" | /bin/zsh -e
sed "1d" "$d/fb-sello-codigo.sh" | /bin/zsh -e
```

Huellas respectivas `30d6d6b654613ce220c5f600913c8fb33327a139f112ceedac7f7eff428ef020` y `b8c770a987e0ab236b507dc4ebc0f1542f0b51c447cdd05a69a0dd217c9d17ec`. Los guiones usan bytes, secciones y conexión simulados en memoria.

## Archivos que puedes tocar

- `eval/copia-oro.ts`
- `eval/oro-articulo.ts`
- `tests/eval/copia-oro.db.test.ts`
- `tests/eval/oro-articulo.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Solo Postgres Docker local desechable del envoltorio, con la guarda y limpieza habituales. Hasta cinco minutos por orden con cola incluida. Si una mutación no cabe, aplica los tramos contiguos por funciones de F y coteja que su unión cubre todas las claves de la fuente final, incluidos los mutantes multilínea.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
timeout -k 8 280 pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-oro.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Cero consultas con firma de otra sección o de código. Sello correcto conserva su consulta. Cotejo rechaza cada cabecera futura y preserva diferencias en el último decimal.
- Focal, general y mutación íntegra ≥85 % por fuente con archivos finales. Separa informes nuevos y parciales, y deja los agotados y los siete estados registrados con las dos tasas de F.
- Actualiza `tmp_codex/RESULTADO.md` con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, huellas, rc, duración, recuentos y cualquier puerta pendiente.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y continúa con las comprobaciones independientes.
