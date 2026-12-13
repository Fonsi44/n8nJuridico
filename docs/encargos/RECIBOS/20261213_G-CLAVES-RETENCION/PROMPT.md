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

# G-CLAVES-RETENCION · Validar las ventanas de las copias y calcular el vencimiento por categoría

Complejidad: media (política por despacho, límites de fechas y distinción entre registros)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:58-59,67-68,89` y spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:260-270`. D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -n 'G-CLAVES-RETENCION|ventana.*copias' docs/superpowers` confirma la separación de G-CLAVES-PERSISTIR. `pjm search "retención"` no dio coincidencias.
- `src/expediente/claves/borrado.ts:4-28` trata por separado las marcas que se aplican antes de servir una restauración. El registro independiente de borrados no se purga aquí y no puede vivir menos que `copiasDatos` (coordinación, 13/12/2026). No lo confundas con los registros generales.
- Decisión del propietario del 13/12/2026 documentada en el Plan 3, línea 67. Copias de datos 35 días y copias de claves 30 días. Ambos valores son parámetros obligatorios sin valores por defecto en el código. Los cinco plazos de categoría los configura cada despacho. Esta tarjeta no administra bases, el Llavero ni copias reales.

## Lo que hay que hacer

1. Empieza por `tests/expediente/claves/retencion.test.ts` contra el módulo ausente. En `src/expediente/claves/retencion.ts` exporta `politicaRetencion` con zod estricto para `{originales,pasajes,derivados,temporales,registros,copiasDatos,copiasClaves}`. Exporta `type PoliticaRetencion = z.infer<typeof politicaRetencion>` y `type Categoria = 'originales'|'pasajes'|'derivados'|'temporales'|'registros'`.
2. Días enteros seguros no negativos, sin coerción, relleno ni redondeo. Acepta cero en cualquiera de las cinco categorías, también en todas simultáneamente. Entre valores de campo válidos rechaza la combinación solo si rompe `copiasClaves < copiasDatos`. No impongas orden entre categorías ni las vincules a las ventanas. Acepta `copiasClaves:0` si `copiasDatos` es mayor.
3. Exporta `vencimiento(categoria:Categoria, origen:Date, politica:PoliticaRetencion):Date`. Valida en ejecución los tres argumentos en cada llamada. Solo se admiten las cinco categorías de la spec, línea 264. `copiasDatos` y `copiasClaves` se validan únicamente en la política. Devuelve un Date nuevo, sumando los días de la categoría en UTC y manteniendo hora y milisegundos, también con cero días. No mutes el origen ni la política y no dependas de la zona local o del reloj actual. Rechaza fecha inválida, resultado no representable, categoría extra y política incompleta con error sin datos de cliente. No programes ni efectúes borrados.

## Comprobación previa

- En `4eb5f15` ejecuté `rg -n 'retencion|politicaRetencion|vencimiento' src/expediente/claves tests/expediente/claves` y obtuve rc 1. Para los ejemplos ejecuté `node -e 'for(const n of [0,30,35]) { const d=new Date("2024-12-31T23:30:00Z"); d.setUTCDate(d.getUTCDate()+n);console.log(n,d.toISOString()) }'`. Dio 2024-12-31, 2025-01-30 y 2025-02-04, siempre a las 23:30:00.000Z. Son fechas de prueba, sin atribuirles efecto jurídico.

## Archivos que puedes tocar

`src/expediente/claves/retencion.ts`, `tests/expediente/claves/retencion.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba las siete claves obligatorias y claves extra, cero en cada categoría, días distintos por categoría, ventanas 35 y 30 admitidas, 30 y 35 rechazadas y dos iguales rechazadas. Comprueba fracciones, negativos, valores no finitos, enteros inseguros y cadenas. Verifica los tres ejemplos de fecha con plazos sintéticos de categorías, ambas ventanas rechazadas como categoría, año bisiesto, cambio de hora, no mutación, Date inválido, desbordamiento y dos políticas distintas para el mismo origen.
- `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/expediente/claves/retencion.test.ts`, `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test -- tests/expediente/claves/retencion.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/expediente/claves/retencion.ts`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), mismos instantes en ambas zonas, sin tocar persistencia ni controles. RESULTADO distingue la validación de la política de la programación de copias, la conservación de marcas y la restauración, que no se acreditan con estas pruebas.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
