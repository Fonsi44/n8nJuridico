# F4-PALANCASR · Copia y oro

## Skills usadas

- superpowers:test-driven-development para la sonda, el rojo de importación, el rojo funcional con las dos funciones vacías y el paso a verde.
- superpowers:verification-before-completion para verificar de nuevo tras separar funciones, comprobar códigos de salida y cotejar el inventario.
- cierre-de-sesion en su alcance para Codex, con este recibo. encargo-codex e integrar-encargo son de coordinación.

## Bloqueado

Sin bloqueo pendiente para la comprobación sintética. Se resolvieron la denegación del socket de Docker en context-mode y el límite de tiempo del segundo intento de mutación. La limpieza de bases se delegó al verificador. No hubo avisos de borrado fallido y no hice consultas independientes al servidor.

## Cambiado

- eval/copia-articulo.ts deriva el oro, comprueba los miembros de las bolsas y las dos observaciones y recupera el orden original.
- tests/eval/copia-articulo.test.ts aporta dobles en memoria y pruebas acumuladas de las tres poblaciones, ambos brazos y fallos técnicos.
- tmp_codex/RESULTADO.md registra decisiones y comprobaciones. Los registros temporales de órdenes quedan en tmp_codex/salidas/.

## Encontrado

- La versión 4 está en 5fffefac507ca2e1cf4c51c7cf84640856a83f63, base indicada por INICIO.json. Sin diferencias locales en la regla. Tomé el lanzamiento de coordinación como señal de listo para este desarrollo sintético. No hay autorización de ejecución con coste. La aclaración de #0180 se leyó en la regla v4 y no se cambia el planificador.
- Universo fijo de 105, primero 5 canarios y después 25 abstenciones. Solo 75 ordinarios cuentan. Se valida un caso cada vez, sin hacer cribado, balance, sustituciones, cálculos de gasto ni medición.
- Solo se materializan fichas y bloques de normas citadas o visitadas. El identificador de bloque es local a la norma. El resultado conserva todos los bloques de cada norma visitada en el orden de entrada. La selección sigue la bolsa y las preferencias hasta ocho. El caso puede tener oro fuera de las candidatas.
- Se contrasta la versión efectiva y también cualquier otra redacción efectivamente observada contra la copia. Un inicio y publicación iguales con distinto texto o disposición invalidan la identificación. Se distingue una redacción histórica acreditada de una tupla inventada. Una baja sin fecha no prueba por sí sola una infracción. El error ErrorSeleccionNoVigente con codigo seleccion_no_vigente se emite solo al final si las dos observaciones concuerdan y se completó el resto del cotejo. Los errores técnicos son genéricos.
- Se exige la etapa busqueda de v4, límite 8 y cierre coherente. No se acredita la procedencia de la instantánea, la integridad global del índice, el contenido del plan ni el carácter transaccional de la copia. No se expone el oro al buscador. No se abrió una copia real ni se usaron proveedores, credenciales, APIs o ensayos.
- Ninguna prueba sintética acredita mejora jurídica ni autoriza medición.

## Órdenes ejecutadas

Cada shell exportó COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Dependencias presentes. No fue necesaria instalación. Sin cambios en la cola compartida, sus permisos ni sus variables. Órdenes largas por separado con timeout -k 8 280, tiempos de pared incluida la espera. Antes de cada una, `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` dio rc 0.

- ctx_resume, pwd, git status -sb, git log, git rev-parse --short HEAD, git diff --exit-code 5fffefac sobre la regla, git show --stat de f42a73e9, ls, which, wc, grep, head, tail y sed de instrucciones, evidencia, configuración, código y dobles, rc 0 en los bloques de inspección. Búsquedas puntuales sin coincidencias cuando no constaba el literal. pnpm --version dio 12.8.1, rc 0.
- En el principal, pjm brief, pjm precheck eval/copia-articulo.ts y pjm search de 0180, 180, F4-PALANCAS, F4-PALANCASR y pausa, solo lectura, rc 0. Sin advertencias del precheck. No se escribió memoria.
- mkdir -p tmp_codex/salidas, redacciones con cat y separación de funciones con python3 por entrada estándar, rc 0. Lecturas de la cola con node herramientas/pesado.mjs estado y de los registros con context-mode, rc 0.
- Sonda exacta del encargo por `node -r tsx/cjs` en la entrada estándar. Inicialmente undefined, rc 1. Tras implementar, function, rc 0.
- Focal F = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/copia-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`
- Verificación V = `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`
- Mutación M = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-articulo.ts`

| Orden | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| F rojo en context-mode | 1 | 0 s | Permiso denegado en docker.sock. Se pasó a la terminal ordinaria y se conservaron los registros para analizarlos con context-mode. |
| F rojo-terminal | 1 | 3 s | Falta el módulo. 128 pruebas anteriores verdes. |
| F funcional | 1 | 3 s | 74 fallos con las funciones vacías, 128 verdes. Se recibió oro vacío frente a dos identidades y faltaron rechazos obligatorios. |
| F focal1 | 0 | 37 s | 202/202. |
| V verificar1 | 1 | 84 s | Tipos correctos. ESLint detectó complejidad 14 y 12, límite 10. Se extrajeron validarPreferencias y cotejarMiembro. |
| F focal2 | 0 | 80 s | 209/209 en tres archivos tras ampliar casos y separar funciones. |
| V verificar2 | 0 | 162 s | Tipos, lint, cobertura y duplicados verdes. 3681 pasaron, 4 omitidas. |
| M mutar1 | 0 | 123 s | 336 mutantes, 104 errores de compilación, 214 muertos y 18 supervivientes, sin agotados ni descubiertos. Neta 214/232 = 92,24 %. |
| F focal3 | 0 | 74 s | Tras reforzar la prueba de seis situaciones sugeridas por supervivientes, 215/215, incluidas 87 del fichero nuevo. |
| V verificar3 | 0 | 127 s | 94 archivos verdes, 3687 pruebas pasaron y 4 omitidas. Tipos, lint, cobertura y duplicados verdes. En la fuente nueva, 145/145 sentencias, 75/75 ramas y 30/30 funciones. |
| M mutar2 | 124 | 280 s | Límite externo con 318/336 como último progreso. Sin informe nuevo, sin sumar resultados parciales. Se repitió M en la misma cola. |
| M mutar3 | 0 | 150 s | 87 pruebas en la pasada inicial, 336 mutantes. 104 errores de compilación, 229 muertos, 3 supervivientes, 0 agotados y 0 sin cobertura. Neta 229/232 = 98,71 %, supera 85 %. |

- Análisis con node por entrada estándar en ctx_execute de coverage/coverage-final.json y reports/mutation/mutation.json, rc 0. Solo se mutó eval/copia-articulo.ts, sin tramos. La fuente del informe coincide byte a byte con la actual. Se comparó la lista ordenada de tuplas de posición inicial y final (línea y columna), operador y reemplazo, sin eliminar repeticiones, con tmp_codex/salidas/inventario1.txt. Ambos inventarios completos son iguales, con 336 entradas únicas. SHA-256 del JSON de las firmas ordenadas `c7de81a47882ec868681c862017b3d109acf89caf2be775cddd7af2bdaff0f68`. Los agotados se mantienen en el denominador y solo cuentan los muertos en el numerador. Sobreviven el mensaje del error tipado, el control inicial de lista y la inserción en la caché local de normas (47:25, 61:3, 75:5).
- `git diff --check` rc 0 y `git diff --cached --check` rc 0, antes y después de reforzar pruebas. `git status --short`, `git ls-files --others --exclude-standard`, comprobación de espacios finales con grep y wc, y `shasum -a 256`, rc 0. Solo las dos altas previstas sin preparar, sin espacios finales. Recibo y registros locales ignorados. Ningún commit.
- SHA-256 de eval/copia-articulo.ts `748231fbbc7aef5f08645a7f8a50ca447bd2ac884e857e3cccb1f9322ab6bae2`.
- SHA-256 de tests/eval/copia-articulo.test.ts `7cabb4640d4e73771f0ce28d2aefda39ec4c9b43399651fe466dcc93e1b7dfb7`.
- Escritura de tmp_codex/RESULTADO.md con cat y comprobación de secciones, rc 0.

Siguiente paso: coordinación debe auditar el cotejo y su encaje en el control de v4 antes de integrar.
