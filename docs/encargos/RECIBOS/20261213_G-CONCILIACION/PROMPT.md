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

# G-CONCILIACION · Conciliar las observaciones del proxy con las autorizaciones de cada petición

Complejidad: alta (dos fuentes, duplicados, consumos y ausencias con distinto significado)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:60-64,87,92-94`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:154-161,298,399` y D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'conciliación por periodo|por petición' docs/superpowers` sitúa esta entrega antes de G-PROXY. `pjm search "conciliación"` no dio coincidencias.
- `src/salida/registro.ts:3-16` define `Destino` y registra huellas de dominio y coste. `src/salida/puerta.ts:7-15` lo hace después del envío. La spec, línea 298, exige cotejar cada petición por la huella de sus bytes finales. `src/expediente/dominio/huellas.ts:11-18` admite strings en `sha256`. Los productores de marcas de G-PROXY calcularán el hash directamente sobre Uint8Array con `createHash('sha256')` de `node:crypto`.
- Separación del coordinador del 13/12. Esta tarjeta solo compara instantáneas de un mismo periodo cerrado. La puerta, el proxy y sus registros corresponden a G-PROXY. PENDIENTE DEL COORDINADOR: separación efectiva de fuentes, definición del periodo y ejecución periódica en despliegue. No instales servicios ni temporizadores.

## Lo que hay que hacer

1. Empieza por `tests/salida/conciliacion.test.ts` contra el módulo ausente. En `src/salida/conciliacion.ts` importa `Destino` de `./registro` y exporta los tipos y funciones siguientes.

```ts
type MarcaPeticion = Readonly<{ id: string, destino: Destino, sha256: string, bytes: number }>
type AutorizacionPeriodo = Readonly<{ marca: MarcaPeticion, consumida: boolean }>
type Dictamen = { conforme: boolean, faltantes: string[], sobrantes: string[], duplicadas: string[], distintas: string[] }
function conciliar(autorizaciones: readonly AutorizacionPeriodo[], observaciones: readonly MarcaPeticion[]): Dictamen
function conciliarPeriodo(
  autorizaciones: () => Promise<readonly AutorizacionPeriodo[]>,
  observaciones: () => Promise<readonly MarcaPeticion[]>
): Promise<Dictamen>
```

2. Valida en ejecución las dos listas completas con zod estricto y sin coerción. Id UUID canónico en minúsculas por intento, destino permitido de `registro.ts:3`, huella hexadecimal minúscula de longitud 64 (`huellas.ts:15-16`), longitud en bytes entera segura no negativa y consumo booleano. Rechaza marcas incompletas, arrays inválidos, campos extra y fuentes fallidas con error genérico sin incluir datos ni conceder conformidad. Sin texto del cuerpo, cabeceras, credenciales ni URL en resultados o registros.
3. Cuenta las apariciones de cada id en ambas fuentes antes de comparar. No descartes duplicados al construir mapas. Informes con ids únicos ordenados lexicográficamente por categoría. `duplicadas` si el id se repite en cualquier fuente. `faltantes` si hay autorización sin observación, aunque no se haya consumido. `sobrantes` si se observó un id sin autorización. Ante un id presente una sola vez en ambas listas compara todos los campos de marca y añade a `distintas` si cambia destino, longitud o huella. Como criterio conservador, una observación frente a una autorización no consumida cuenta como sobrante, pues la puerta no acredita el consumo. No emparejes por contenido ni por conexión. Igual cuerpo con dos ids requiere dos autorizaciones distintas.
4. `conforme` exige `sobrantes`, `duplicadas` y `distintas` vacíos y ausencia de marcas consumidas entre las faltantes. Una autorización no consumida sin observación figura en `faltantes` y por sí sola no invalida el periodo. Dos listas vacías válidas son conformes. No confundas una lista vacía con una fuente que falla. No modifiques las listas ni los objetos recibidos.
5. `conciliarPeriodo` lee primero las observaciones, espera su resolución y conserva una copia validada. Solo después lee las autorizaciones con su indicador de consumo. Usa `conciliar` para emitir el dictamen. Si falla la primera lectura no inicies la segunda. Sin `Promise.all`, reintentos ni sustitución del fallo por datos parciales.

## Comprobación previa

- En `4eb5f15` ejecuté `rg -n 'MarcaPeticion|conciliarPeriodo|function conciliar\(' src/salida tests/salida`, rc 1. La primera prueba debe requerir las funciones ausentes. No hubo tráfico de red.

## Archivos que puedes tocar

`src/salida/conciliacion.ts`, `tests/salida/conciliacion.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Exige objetos completos en cada caso. Ambas listas vacías, coincidencia consumida, faltante sin consumo que permite conformidad, faltante consumida que la impide, sobrante, observación sin consumo, duplicados en uno o ambos lados, diferencias de cada campo, varios ids en categorías mixtas, orden de salida e inmutabilidad. Dos peticiones con los mismos bytes y distintos ids y un reintento sin autorización. Construye en test las huellas de bytes sintéticos con `createHash('sha256').update(bytes).digest('hex')`, incluyendo bytes no decodificables como UTF-8.
- Prueba lecturas diferidas para acreditar el orden y la copia frente a mutación posterior. Falla cada fuente por separado, con marcas inválidas y excepciones identificables. Ningún fallo puede convertirse en conformidad ni filtrar el contenido en el error.
- `GIT_DIR=/nonexistent pnpm test -- tests/salida`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/salida/conciliacion.ts`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), ninguna observación sin autorización consumida da conformidad en la batería. RESULTADO distingue la prueba de conciliación de la garantía operativa de cero peticiones externas no aprobadas (spec, línea 298). Sin tráfico, cambios de controles ni otros archivos.

## Dudas para el coordinador

¿Se mantiene como sobrante la observación de una autorización no consumida? El borrador exige en ese caso resultado no conforme.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
