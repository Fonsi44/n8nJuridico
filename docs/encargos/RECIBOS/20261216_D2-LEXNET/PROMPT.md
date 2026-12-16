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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# D2-LEXNET · Vincular una notificación importada al asunto y proponer un plazo revisable

Complejidad: alta (original cifrado, revisión de la comunicación efectiva y contrato con D2-CALCULO)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,55-65`, diseño aprobado sin spec propia, `docs/empresa/plan-de-empresa.md:163-165,182`, D7, D27, D34 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/despacho-normas.md:10-16` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'D2-LEXNET|LexNET' docs/superpowers/plans/2026-12-13-despacho.md` y `pjm search "LexNET"` distinguen importación manual y recepción oficial, que exige homologación (decisión del propietario del 13/12).
- `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:26-30,65-69,79-84,100-120`. El correo de aviso no contiene necesariamente la notificación. La fecha de descarga no determina por sí sola el inicio. En `docs/encargos/RECIBOS/20261213_D2-CALCULO/RESULTADO.md:28-32` se exige revisar LEC 162.2 antes de llamar. `src/plazos/calculo.ts:9-20,40-50,200-209` calcula solo la regla civil sintética `LEC-D0-20261213`. `src/plazos/calendario.ts:3-30` valida calendarios por sede y año.
- `web/app/api/expedientes/[id]/documentos/route.ts:10-15,32-52` y `web/app/api/expedientes/[id]/correos/route.ts:6-18` ya importan y listan originales por asunto. `web/lib/documentos/repositorio.ts:13-31` separa la comprobación de la incorporación. `web/lib/documentos/cotejo-local.ts:14-44,83-87` verifica los bytes bajo permiso. No abras otra puerta de subida.
- Cotejo de coordinación en 7957849 con dependencias exclusivas de web. Sin instalación raíz, Node desde src/plazos no resuelve Zod y TypeScript da TS2307. El alias exacto y la raíz común de Turbopack pasaron tipos y Vitest, pero la compilación falló mientras el trazado quedó limitado a web. Con las dos raíces comunes, build a cero, 114 referencias resueltas en la sonda retirada y cálculo en el servidor sin coincidencias en estáticos. Coordinación repetirá con el consumidor real. Lee las guías de Turbopack y Output File Tracing en `web/node_modules/next/dist/docs/`. Pendientes las publicaciones de festivos de #0036.
- PENDIENTE DEL PROPIETARIO: revisión jurídica de fecha efectiva, excepciones y sede, y trámites con el Ministerio. No hay homologación, envío, descarga oficial, ACK, certificado ni credenciales en este encargo. No interpretes ZIP ni XML del servicio, sus versiones y campos no están verificados en D0. La conexión oficial corresponde a D2-LEXNET-RECEPCION.

El borrador histórico se devolvió para separar API, UI y recepción y esperar la resolución de módulos. No hay recibo de ejecución. Esta entrega se limita al adaptador y la ruta que cotejan originales ya importados.

## Lo que hay que hacer

1. Empieza por la prueba de integración bajo Postgres real. El adaptador usa solo originales incorporados a través de Documentos o Correo. Admite un PDF cotejado en Documentos o el original .eml cotejado en Correo con un PDF adjunto identificado. Rechaza `zip` y `xml` como tipos de entrada en el esquema, antes de abrir un original. Si un original incorporado se declara PDF, comprueba el tipo registrado bajo permiso antes de leer los bytes. Un correo de solo aviso admite únicamente abstención y ningún plazo.
2. En `web/lib/agenda/lexnet.ts` exporta `solicitudLexnet` zod estricta y `proponerLexnet(asunto:Asunto, entrada:unknown, calendarios:Readonly<Calendario>):Promise<ResultadoPlazo>`. Calendario ya es una lista anual (calendario.ts). El servidor aporta esa lista. Usa `calcularPlazo` y los tipos de D2-CALCULO por imports relativos de servidor de `../../../src/plazos/calculo` y `../../../src/plazos/calendario`. En el adaptador y la ruta usa imports relativos para cargar ambos en Vitest sin modificar su configuración. Define en el adaptador `reglaVersion = 'LEC-D0-20261213'` y prueba el valor de `resultado.reglaVersion` en una propuesta válida. Entrada `{origen,accesoEsperado,compartidoEsperado,originalRevisado,soloAviso,revision162,comunicacionEfectiva,jurisdiccion,unidad,cantidad,urgente,ccaa,municipio,sedeConfirmada}`. Origen discriminado `{tipo:'documento',id,formato:'pdf'}` o `{tipo:'correo',id,formato:'eml',adjuntoId?}`, todos los ids presentes y el acceso esperado son UUID. El `adjuntoId` solo puede faltar en correo con `soloAviso:true`. Su ausencia en correo sin esa bandera es cuerpo inválido y da 400. Banderas booleanas, `revision162:'confirmada'|'pendiente'`, fecha ISO civil o null y restantes campos como `calculo.ts:9-20`. No admitas despacho, cuenta, resultado, calendarios, versión de regla ni fecha de envío aportados como autoridad por el navegador.
3. Deriva la cuenta de sesión y el expediente de ruta. Verifica alcance antes y después de leer usando `conExpediente` y `comprobarAlcance` (`web/lib/expedientes/permisos.ts:38-49`, `escritura.ts:51-63`). No anides operaciones de repositorio que bloqueen el mismo asunto. Usa `repositorioDocumentos()` (`web/lib/documentos/index.ts:5-7`), `ficha` y `cotejar` para PDF. En correo autoriza y coteja siempre el .eml. Cuando `adjuntoId` está presente usa `abrirCorreo` y exige que el adjunto figure en `contenido.adjuntos` de ese correo, que su tipo registrado sea PDF y que el documento pase el cotejo. Un aviso sin adjunto comprobado devuelve la abstención tras cotejar y revalidar el alcance del correo. Recurso ajeno o adjunto sin relación equivale a `RecursoAusente`. Nunca devuelvas ni registres cuerpo, direcciones, bytes, cabeceras, nombres de adjuntos o contenido de errores del original.
4. Si el usuario no ha revisado el original o la comunicación efectiva, falta fecha, declara solo aviso o `revision162` está pendiente, devuelve `{estado:'no_calculable',motivo:'regla_no_verificada'}` sin fecha. Los textos sobre acceso, LEC 162.2, excepciones y revisión profesional pertenecen a D2-LEXNET-UI. Conserva el contrato de abstención del adaptador con `estado` y `motivo`. No sumes tres días automáticamente. Usa solo la fecha efectiva que el profesional confirma tras esa revisión. Con sede dudosa transmite `sedeConfirmada:false`. Delega en `calcularPlazo` los campos exactos de su contrato con la versión indicada y calendarios del servidor. Conserva todas sus abstenciones.
5. En `web/app/api/expedientes/[id]/lexnet/route.ts` expón POST con `params:Promise<{id:string}>`, `conCuenta`, `cuerpo` y `json` privados. Valida origen HTTP y sesión. Respuestas 400 cuerpo inválido, 401 sin sesión, 403 origen ajeno, 404 recurso ajeno o inexistente, 409 acceso cambiado u original dañado, 503 error interno genérico y 200 para ambos estados de cálculo. No aceptes calendarios en la petición. Mientras no haya publicaciones verificadas, pasa una lista vacía al adaptador y exige `calendario_incompleto` para una entrada civil válida. Para la prueba positiva inyecta calendarios sintéticos en `proponerLexnet`, nunca como calendario real del servidor.
6. La ruta y el adaptador devuelven un cálculo provisional o una abstención. No crean ni modifican agenda, expediente, correo o documentos. Conserva los flujos de importación ya existentes.

7. D2-LEXNET-CONFIG aporta las dos configuraciones en E. Este encargo C no las edita. Usa el árbol de C para las pruebas de comportamiento y registra aparte las limitaciones de resolución que aparezcan sin E. Coordinación repite todas las comprobaciones en un árbol temporal conjunto antes de integrar el lote. No copies configuraciones ajenas ni crees rutas de sonda.

## Comprobación previa

- En `e6e2a9d`, `rg -n 'LexNET|lexnet' web/lib web/app web/componentes src/plazos` y `rg -n 'calcularPlazo|src/plazos' src/server web/config web/lib` dieron rc 1. La integración web sigue ausente en 25d81b3.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {calcularPlazo}=require("./src/plazos/calculo.ts");const s={jurisdiccion:"civil",comunicacionEfectiva:"2026-07-31",unidad:"dias",cantidad:1,urgente:false,ccaa:"X",municipio:"Y",sedeConfirmada:true,reglaVersion:"LEC-D0-20261213",calendarios:[]};console.log(calcularPlazo(s)); const b={fuente:"prueba",version:"v",confirmado:true,fechas:[]};s.calendarios=[{anio:2026,ccaa:"X",municipio:"Y",version:"v",nacional:b,autonomico:b,local:b}];const r=calcularPlazo(s);console.log(r.estado,r.vencimiento,r.presentacionSiguiente)'`. Sin calendario dio `no_calculable` por `calendario_incompleto`. Con las listas sintéticas confirmadas dio propuesta 2026-09-01 y presentación 2026-09-02 a las 15:00, LEC 135.5. No acredita calendarios oficiales.

## Archivos que puedes tocar

- `web/lib/agenda/lexnet.ts`
- `web/app/api/expedientes/[id]/lexnet/route.ts`
- `web/pruebas/agenda-lexnet.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `agenda-lexnet.test.ts` cubre adaptador y ruta con Postgres en esquema de `web/pruebas/aislamiento.ts` y almacén desechable. Reutiliza altas locales de `web/pruebas/cotejo.test.ts` y `web/pruebas/correos.test.ts`. Prueba PDF y .eml reales sintéticos, repetición sin duplicar, aviso sin adjunto, adjunto de otro mensaje del mismo asunto, otro asunto o despacho, copia manipulada, acceso retirado, discrepancia de alcance y estados HTTP. Calendario incompleto, fechas no confirmadas, sedes en conflicto, propuesta sintética anterior, jurisdicción no civil y ausencia de escrituras de agenda.
- Prueba el correo de solo aviso autorizado sin adjunto, el mismo correo sin bandera con 400 y el acceso ajeno con 404. Prueba ZIP y XML como tipos declarados inválidos que dan 400 antes de abrir el original. Usa valores trazables para comprobar que la respuesta y los registros omiten cabeceras, cuerpo y nombre del adjunto. Añade 30 s de timeout a los casos de Postgres y cotejo de originales.
- Protocolo conjunto para coordinación con E y C. En el árbol con solo dependencias web y lockfile cotejado, acredita con createRequire desde web/package.json y src/plazos/calculo.ts que Zod resuelve desde web y la búsqueda normal de Node desde plazos falla por MODULE_NOT_FOUND. Si hay dependencias ancestrales, documenta la limitación sin retirar instalaciones ajenas. Ejecuta `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/agenda-lexnet.test.ts` y verifica la propuesta y abstención con los módulos reales.
- Tanto en C como en el cotejo conjunto, registra los resultados de `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `pnpm -C web mutar --mutate 'lib/agenda/lexnet.ts'` y `pnpm -C web mutar --mutate 'app/api/expedientes/[[]id[]]/lexnet/route.ts'`. Verifica que la ruta figura en el informe.

- Coordinación, tras el build conjunto, localiza `/api/expedientes/[id]/lexnet/route` en web/.next/server/app-paths-manifest.json. Comprueba que existe su módulo y resuelve cada elemento de files del .nft.json relativo al directorio de esa traza. Cuenta referencias y exige cero ausentes. Identifica el cálculo y la versión de regla en el módulo o sus chunks de servidor. Comprueba con `rg -l -F -e LEC-D0-20261213 -e src/plazos/calculo -e no_calculable -e '/api/expedientes/[id]/lexnet' web/.next/static` ausencia en cliente (rc 1). Distingue en el informe la evidencia del build y el comportamiento comprobado en Postgres. Mantén la ruta sin calendario oficial.

## Aceptación

- En el lote conjunto, órdenes a cero, ≥ 85 % por fuente puntuable (regla 8g), cero errores de la batería aceptados sin revisión (Plan 6:64-65). RESULTADO separa propuestas sintéticas, disponibilidad del calendario real, importación local y recepción oficial no ensayada. Sin red, credenciales, datos reales, cambios de controles o ficheros adicionales.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
