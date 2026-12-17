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

# A25-AUDITORIA · Auditoría cruzada de las decisiones y cambios de Claude (D33)

Complejidad: alta (auditoría independiente del alcance indicado)
Skills: superpowers:requesting-code-review, superpowers:verification-before-completion

## Antecedentes

Lee D33 en `docs/DECISIONES.md` y la página `docs/conocimiento/paginas/encargos-codex.md`.
Tandas:
Rango: `49976a42a6d4dc3ad226b74744b06782d8798492..f42a73e9867f571a942dbf4464585ea5273ae7aa`

Commits pendientes dentro del rango, con HEAD fijado al preparar el encargo:

- `7957849148d28826bf71ecb1c2c4237e6282c798` docs(encargos): preparar once encargos de la mesa del resto y registrar D22E
- `25d81b36ef31523f0a955755826755cfea395b53` docs(encargos): devolver F0-LECTORD y F4-PALANCASG y preparar sus correcciones
- `cfce23b4d458215ffd953e00b760d3c59efd9bdf` fix(herramientas): #0263 y #0265, el test de ctx-aislado aguanta un TMPDIR largo y no renueva el plazo MCP
- `78f8ca69a426a362cbb1f2c8e040a1fcc3542221` docs(encargos): revisar entregas de la mesa del resto y preparar T49, D2, MFA y SSO
- `80cde79d661fe017e3c7f44dd7ce71efadf5a48d` docs(encargos): preparar G-SALIDAC y G-SALIDA-RED-DESTINOSB
- `6f6b70c324868f2597cb443f57718fd9f3f4807d` docs(encargos): aprobar F0-LECTORE y F4-PALANCASGB y preparar F0-CUERPOI
- `963304740fc26aa44acb47b41d9d509c17d849ec` docs(encargos): preparar CONSUMOC, D1-PLANTILLASD y P2-CUOTASC
- `fbab5e934f1ce32760f87dcaa6964859fe5a3841` docs(planes): G-SSO, corrección de la prueba de P1-SSOC, en el Plan 8 y en la tabla de tarjetas
- `97e9f33e8c09d8600b6853782100d8e28a9bc33e` fix(herramientas): H09-TARJETASB, cotejar el plan de los identificadores registrados
  Rutas para auditar: ["docs/conocimiento/paginas/encargos-codex.md"]
- `b7e9bada710a076d3b7b054ae846fdb9dd55e674` docs(planes): #0269, G-SSO sin dependencia de P1-SSO, con la precondición de P1-SSOC en el Plan 8
- `39593f272d8b06caef8ec4f955f70abf24cb0252` docs(encargos): revisar CUERPOI, anotar repeticiones y registrar PALANCASGC
- `f9c77920cbcc1e813ebb43d1cb903027f5c062dd` docs(encargos): registrar los dictámenes de la mesa del resto
- `6596624dee6d18559cc68e75ecce7d0c8ecd0523` docs(encargos): preparar cuatro reparaciones de la mesa del resto
- `5c93662895dce1bfe1d42cd58151a2cacde26eab` docs(planes): D3-ANTECEDENTES-BASE, alta propia como primera entrega de D3-ANTECEDENTES
- `8f9e21e3d096baa8943ed66acfb5978dc37f4439` docs(encargos): registrar F0-CUERPOJ para comprobar el desglose del asesor
- `5c7bd7a76d1a582980ca22c9458ec08814e99861` docs(encargos): preparar D3-ANTECEDENTES-BASE y registrar dos dictámenes
- `9fbfed3465f1d3a542d3440383512f27bc67b2eb` docs(encargos): preparar T49-INTEGRARE con la cobertura de marcas de Git
- `0ca8b376795319e2b39b19542cd211f248025038` docs(encargos): revisar CUERPOJ y PALANCASGC y preparar LECTORF y CUERPOK
- `cad174e7e74b1404fae80db8dfec151256bd8485` docs(encargos): preparar T49-INTEGRARF, D1-PLANTILLASF y D3-ANTECEDENTES-BASEB
- `9c2d2d86be7a0454c2464b2c472d6672cee89d95` docs(encargos): recuperar el detalle de preparación y cupos de H09
- `a6d41bb20a1ca8db36f73236bb18d5e25c3514e4` docs(encargos): preparar G-REGISTROSC y cerrar #0272
- `d6d2a5d37a9e2efa9109c1314c99bba62d13dc04` docs(decisiones): D34, 48 horas solo de chat y regla de la medición diagnóstica antes de lanzarla
- `44deb21dfe332f2dbaaa9a847970c81c093da125` docs(evidencia): medición diagnóstica del 16/12, lote 4aaece4b, r1 válida al 52 % y r2 inválida
- `3a73d7d8611f83d2d229a6d715dfc1868d3f572e` docs(encargos): revisar CUERPOK y LECTORF y preparar VERIFICADORC y CUERPOL
- `7cab08fac783954a8f993977470afe2e241eaae4` docs(encargos): devolver CUERPOL y preparar CUERPOM por dos fallos de gasto
- `de93d3dd20a8a637cddd9f67ae2b8552a8eeb593` docs(evidencia): regla de la segunda terna diagnóstica y adaptador del embudo, antes de lanzarla
- `c0fa4b8a277c4535f79f31f53aa3b8c9ff3677b0` fix(evidencia): #0276, el embudo congelado solo invalida una réplica por un canario sin veredicto, como el juez
- `da02c3d602c37aaa9f1f1b2813015cb24529f3f5` docs(evidencia): #0275 y deriva, corregir la nota de la medición antes de la segunda terna
- `27068f3b8a6efe9d99db1289fc7980979e2ad896` docs(evidencia): segunda terna diagnóstica, lote 51cfcc1d, r1 inválida otra vez por verificador_invalido
- `2d068d4459a3d7852b6bae3514c4102296cc3237` docs(encargos): devolver CUERPOM y preparar CUERPON para validar el desglose
- `30d22c122ecb029ac9d625b97e6f97d47e81a611` docs(encargos): preparar diagnóstico de salidas inválidas por réplica
- `5f59644c13ca0d4a640464ceb433d2376911a355` docs(evidencia): segunda terna, precisar la independencia del error y la sospecha de regresión
- `ef525e88b7bcf87bcd443bc64f1c23e9b462807a` docs(encargos): aprobar CUERPON y registrar revisión Sonnet de VERIFICADORC
- `258ec5119c5d40a41e88a4b3af7ac31bba379d68` docs(encargos): cerrar #0271 y devolver DIAGNOSTICO con reparación B
- `0f2f0ac15aa75a0ba963ae1a2e973aada72ad1ad` docs(encargos): preparar F0-CACHE para conciliar los tokens de creación
- `c398b781e56ab43d089c4922ca999a5609086a4b` docs(encargos): devolver DIAGNOSTICOB, preparar C y precisar límites de CUERPON
- `73dbf40da2dbc3bb9515f57494c6f67259db8f9c` docs(encargos): devolver F0-CACHE y preparar B para fijar ambos contadores propios
- `ab3726be9511bba26a4ed64444dec65a0cd48bce` docs(encargos): devolver DIAGNOSTICOC y exigir conciliación con cada archivo en D
- `665bc1cd5e8d1b01a6708ec34dad93b4cc401d04` docs(encargos): devolver F0-CACHEB y delimitar la clasificación del consumo en C
- `ae68a18485d8e7cb4f1820cf0b183e363c4f95d3` docs(encargos): precisar las omisiones y preparar F4-DIAGPRUEBAS
- `7b792d8ae9a61f0aa4677fa37888d0fd11366027` docs(encargos): preparar F0-CACHED para validar el desglose después del cálculo
- `5cdf938b219ae89e023a5bb7db15962e00de6eb1` docs(evidencia): registrar las revisiones de CUERPON y DIAGNOSTICOD
- `d69a3e120280439df420f968152b25c8187e0ab9` docs(encargos): preparar metadatos y pruebas del verificador tras cerrar el gasto de caché
- `f0692da7a5c5afd590edd7a9421fed023e06d02b` docs(llm): precisar la regla de caché y el mutante del accesor
- `f24a462fb9abd6e5f816b1c54c5980a160dd6d67` docs(eval): documentar la atribución de datos y completar el recibo de F4-METADATOS
- `8325b141d67d89df34cedeab1c80cab157343207` docs(eval): distinguir los estados indeterminado y no disponible en #0280
- `45a7fa2ba981d45796074f8f4c12b4b386c49af2` docs(encargos): preparar F4-METAPRUEBAS y F4-METACELDA para validar la atribución
- `6b04d839c5833ab64e7eade07bfe8ad1f43671a0` docs(planes): F4-VERIFICADOR en curso y seis tarjetas integradas del diagnóstico de #0009
- `7ade87eca306b2c699d735452e6ecdc6b478c6e0` docs(evidencia): regla de la tercera terna diagnóstica, escrita antes de lanzarla
- `5fffefac507ca2e1cf4c51c7cf84640856a83f63` docs(evidencia): tercera terna con la causa del fallo del verificador (max_tokens) y versión 4 del cribado del artículo
- `f42a73e9867f571a942dbf4464585ea5273ae7aa` docs(encargos): preparar cribado, copia y balance de artículos según v4

## Lo que hay que hacer

Auditoría de solo lectura. ¿Se sostienen las decisiones de Claude con el código, la
configuración y la evidencia disponible? Examina el diff y la motivación de cada commit pendiente.
Si el commit indica rutas para auditar, ciñe la revisión a esas rutas.
Contrasta las afirmaciones con pruebas reproducibles. Para cada hallazgo P1/P2/P3,
indica archivo y línea, el fallo o riesgo concreto, su orden de prueba y la salida observada.
Identifica como sospecha cualquier hallazgo sin prueba. El autor corrige y el auditor verifica el arreglo.

Puntos que hay que mirar en particular, además del diff:

- Cita por id, sin volver a analizarlos, los hallazgos ya registrados: #0275, #0276, #0278, #0288 y #0289. El #0289 se
  corrige en un commit posterior a este rango.
- Que cada regla de medición se comiteó antes de su lote: `d6d2a5d3` antes de `4aaece4b`, `da02c3d6` antes de
  `51cfcc1d` y `7ade87ec` antes de `e4846168`. Los nombres de lote van en UTC.
- Que la versión 4 del cribado del artículo (`docs/evidencia/2026-12-14-cribado-articulo.md`, en 5fffefac) no cambia
  respecto a la 3 el juez, los umbrales ni el gasto.
- El embudo congelado `docs/evidencia/2026-12-16-embudo-replicas.py` y su corrección #0276.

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
