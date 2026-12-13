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

# D3-HORAS · Registrar tiempo de trabajo y descargar una minuta revisada por asunto

Complejidad: muy alta (cronómetro concurrente, permisos, importes exactos y exportación con confirmación)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,67-81`, diseño aprobado sin spec propia, `docs/empresa/plan-de-empresa.md:167` y D7, D27, D34 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/despacho-normas.md:17-19` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'D3-HORAS|minuta|cronómetro' docs/` sitúa aquí el registro y la exportación al programa del despacho. `pjm search "D3-HORAS"` y `pjm search "minuta"` sin coincidencias.
- `web/app/despacho/page.tsx:17-32` diferencia asuntos privados de compartidos con asignación. `web/lib/expedientes/permisos.ts:11-55` autoriza bajo bloqueo. `web/lib/expedientes/ficha.ts:97-123` versiona y cifra dentro de la transacción. `web/app/api/expedientes/[id]/exportar/route.ts:15-36` ofrece descarga privada, pero su contrato es de escritos. `web/lib/agenda/horas.ts:4-27` corresponde a citas, no al tiempo trabajado.
- `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:131-167` no confirma que exportar excluya obligaciones de productor. La facturación corresponde a D3-VERIFACTU y D3-FACTURAS. Nada de números de factura, impuestos, emisión ni envío a terceros. PENDIENTE DEL PROPIETARIO: validación fiscal y jurídica antes de uso real. No fijes honorarios. PENDIENTE DEL COORDINADOR: acordar formato del programa receptor, redondeo y alcance por profesional. La interfaz y el montaje en `web/app/expedientes/[id]/page.tsx` son de D3-HORAS-UI al final de la cola de esa página. Pruebas exclusivamente sintéticas.

## Lo que hay que hacer

1. Empieza por Vitest en esquema aislado. Crea `web/migraciones/025_c_horas.sql`. Usa el siguiente libre en `main` cuando se lance (hoy 025 es de G-MFA-RECUPERACION); el coordinador lo fija al integrar. La ruta indicada refleja la numeración del árbol actual y no reserva número. Si cambia, el coordinador renumera antes de lanzar (`web/lib/bd/migraciones.ts:8-23`). Tabla `partes_horas` con `id uuid PRIMARY KEY`, `despacho_id` y `expediente_id` UUID con FK compuesta (`web/migraciones/018_clientes.sql:2-10`), `autor_id uuid REFERENCES cuentas`, `operacion_id uuid`, `inicio timestamptz`, `fin timestamptz`, `version uuid` y `detalle_cifrado bytea`. Solo fin y detalle_cifrado admiten null. El detalle únicamente puede quedar a null durante el alta, antes del UPDATE del paso 4 en la misma transacción. Unicidad por despacho, asunto, autor y operación. Un índice único parcial por despacho, asunto y autor cuando `fin IS NULL` y `CHECK (fin IS NULL OR fin > inicio)`. Un cronómetro activo por usuario y asunto es una propuesta de alcance local.
2. En `web/lib/despacho/minuta.ts` define `importeCentimos(segundos:number,tarifaCentimosHora:number):number` y `minuta(lineas:readonly Linea[]):{lineas:LineaValorada[],totalCentimos:number}`. Una línea lleva `{id,fecha,concepto,segundos,tarifaCentimosHora}`. Valida en zod estricto UUID, fecha civil ISO, concepto con la cota 120 de `web/lib/documentos/contrato.ts:3-8` y sin controles salvo tabulador o CR iniciales (no los elimines antes de proteger el CSV), segundos enteros seguros positivos y céntimos enteros seguros no negativos. Exporta `tarifaCentimos(valor:string):number`. La tarifa de entrada es texto con patrón `^\d{1,7}(,\d{1,2})?$` por decisión de coordinación del 13/12. Separa en la coma y completa la fracción a la derecha hasta dos cifras. Convierte solo las partes enteras y suma en céntimos. Prohibido `parseFloat` o `Number` sobre decimales. Propuesta de ensayo, tarifa explícita del usuario en EUR por hora, redondeo a céntimo más cercano por línea y mitad hacia arriba. Opera en BigInt con `(segundos * tarifaCentimosHora + 1800n) / 3600n` tras convertir ambos operandos, pues una hora son 3600 segundos. Suma las líneas ya redondeadas. Si una línea o el total excede `Number.MAX_SAFE_INTEGER` rechaza antes de convertir. No uses float para dinero.
3. En `web/lib/despacho/horas.ts` exporta `leerHoras(a:Asunto)` y `operarHoras(a:Asunto,entrada:unknown)`. Cada lectura, cambio, vista y descarga pasa por `conExpediente` y SQL parametrizado con despacho derivado en servidor, expediente y autor autenticado. Para el piloto cada profesional gestiona y exporta sus propias horas de ese asunto. No expongas filas ni importes de compañeros. En cambios verifica `comprobarAlcance` (`web/lib/expedientes/escritura.ts:51-63`) con `accesoEsperado` UUID y `compartidoEsperado` boolean obligatorios. Usa `claveDe` (`web/lib/documentos/registro.ts:23-32`), subclave HMAC-SHA256 con etiqueta `horas/v1` y `cifrar/descifrar` (`web/lib/integraciones/cifrado.ts:11-28`) para concepto, tarifa, fecha civil y modalidad. Contexto autenticado de despacho, expediente, autor, id y versión. No expongas detalles en actividad ni registros generales.
4. Unión estricta por `accion`. `iniciar` recibe `operacionId` UUID, concepto y `tarifa:string` del paso 2. Ejecuta primero el INSERT con `inicio = clock_timestamp()`, `detalle_cifrado = NULL`, versión aleatoria, fin null y `RETURNING inicio`. A partir de ese mismo instante calcula la fecha civil con `zonaCita` (`web/lib/agenda/horas.ts:4`) en el servidor, cifra el detalle y haz UPDATE por despacho, asunto, autor e id dentro de la misma transacción. Exige una fila actualizada y revierte si falla el cifrado o el UPDATE. `manual` añade fecha y segundos, con inicio convencional a medianoche de esa fecha en Madrid y fin por duración real. Conserva la marca de modalidad para no atribuir un horario real a una entrada manual. `detener` recibe id y versión del parte abierto y calcula en BD segundos completos entre instantes, nunca desde el reloj del navegador. Si aún no hay un segundo completo conserva el cronómetro y devuelve 409. Al cerrar renueva versión y vuelve a cifrar con el contexto nuevo. Una operación idéntica repetida no crea otro parte. Reutilización con datos distintos, segundo inicio o versión obsoleta dan 409. Expón el inicio activo para recuperar el cronómetro al recargar, sin sumarlo a la minuta hasta detenerlo.
5. `previsualizar` recibe únicamente alcance e ids elegidos (lista UUID no vacía, sin duplicados, todos cerrados y autorizados). En `previsualizar` y `exportar`, si algún id es de otro asunto incluso del mismo despacho, de otro autor, abierto o inexistente, responde un único 404 sin indicar el id, sin vista parcial ni descarga. Devuelve la minuta ordenada por fecha e id con `revision` HMAC-SHA256 de la selección canónica de versiones, actor, asunto y valores finales con subclave separada `horas/v1/revision`. `exportar` añade `revision` y `confirmada:true`. Relee, vuelve a calcular y compara dentro del mismo bloqueo. Si cambia, 409 sin descarga. `csvMinuta` de `minuta.ts` produce CSV UTF-8 con cabecera `fecha,concepto,segundos,tarifa_centimos_hora,importe_centimos`, finales CRLF, comas y comillas escapadas y texto protegido ante fórmulas. Si el concepto empieza por `=`, `+`, `-`, `@`, tabulador o CR, antepón un apóstrofo literal `'` antes de entrecomillar y duplicar las comillas del campo. Solo los campos previsualizados, sin ids internos. No conectes con un programa externo.
6. `web/app/api/expedientes/[id]/horas/route.ts` ofrece GET de partes propios y POST de las cinco acciones con `conCuenta`, params asíncronos, `cuerpo` y `json` privados. 200 para éxito, 400 entrada inválida, 401 sin sesión, 403 origen ajeno, 404 expediente o parte ajeno o inexistente, 409 en conflictos y 503 genérico ante fallo interno. Descarga `text/csv; charset=utf-8` con `attachment; filename="minuta.csv"`, `private, no-store` y `nosniff`. Nunca devuelvas el CSV por GET.

## Comprobación previa

- En `main` (`79333a7`) ejecuté `rg -n 'minuta|cron[oó]metro|parte(s)?_horas|registrarHoras|horas_asunto' web/lib web/app web/componentes web/migraciones`, rc 1. `ls web/migraciones/ | tail -4` termina en `024_e_mfa.sql`. La exportación presente en `web/lib/redaccion/exportar.ts:9` sirve para escritos.
- Ejecuté `node -e 'for(const [seg,tarifa] of [[3600n,12345n],[1800n,12345n],[1n,1800n],[1n,1799n]])console.log(String(seg),String(tarifa),String((seg*tarifa+1800n)/3600n)); console.log((Date.parse("2026-03-29T03:30:00+02:00")-Date.parse("2026-03-29T01:30:00+01:00"))/1000)'`. Importes sintéticos 12345, 6173, 1 y 0 céntimos, y 3600 segundos reales en el cambio horario. No son tarifas recomendadas.

## Archivos que puedes tocar

`web/migraciones/025_c_horas.sql`, `web/lib/despacho/minuta.ts`, `web/lib/despacho/horas.ts`, `web/app/api/expedientes/[id]/horas/route.ts`, `web/pruebas/despacho-minuta.test.ts`, `web/pruebas/despacho-horas.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `despacho-minuta.test.ts` cubre los ejemplos, suma por líneas, límites seguros, rechazo de segundos negativos, cero o fraccionarios, tarifa cero, `12,34` → 1234, `12,3` → 1230, rechazo de punto, tres decimales, ocho enteros y vacío. Comprueba comas, comillas, tildes y los seis inicios protegidos del CSV. `despacho-horas.test.ts` cubre migración, módulo y ruta sobre Postgres real en `web/pruebas/aislamiento.ts`. Prueba dos inicios simultáneos, parada concurrente, repetición de operación, recarga, hora de verano e invierno, falta de acceso, revocación tras previsualizar, otra cuenta y despacho, cifrado y sobre trasplantado, cambio de versión, vista sin descarga, confirmación y contenido exacto del archivo. Verifica la concordancia entre inicio y fecha cifrada cerca de la medianoche y en el cambio horario, usando instantes controlados en el esquema de prueba. Acredita que un fallo entre INSERT y UPDATE no deja una fila sin detalle. Mezcla un parte válido con uno abierto, de otro autor y de otro asunto del mismo despacho por separado, con 404 sin resultado parcial en ambas acciones. Sin esperas reales prolongadas.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `pnpm -C web mutar --mutate 'lib/despacho/minuta.ts,lib/despacho/horas.ts'` y `pnpm -C web mutar --mutate 'app/api/expedientes/[[]id[]]/horas/route.ts'`. Comprueba inclusión de la ruta.

## Aceptación

- Órdenes a cero y ≥ 85 % de mutación por fuente puntuable (regla 8g), conciliación exacta entre vista revisada y descarga, sin datos reales, salida automática, facturación, cambios de controles ni rutas ajenas. RESULTADO recoge supuestos de cálculo y alcance por usuario.

## Dudas para el coordinador

¿Se valida la propuesta de segundos completos, redondeo por línea y CSV local en céntimos? ¿Debe la minuta reunir en otro encargo los tiempos de varios profesionales con permiso específico? El plan no fija formato del receptor ni acceso a tiempos de compañeros.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
