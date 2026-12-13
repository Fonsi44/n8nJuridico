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

# G-IDEMPOTENCIA · Derivar la clave de cada etapa de sus entradas efectivas

Complejidad: alta (contrato del dominio, orden canónico y entradas de documento o conjunto)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:47-56,78-79,88` y spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:77-80,88-97,384,395`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -n 'G-IDEMPOTENCIA|por etapa|huella del conjunto' docs/superpowers` confirma que precede a G-COLA. `pjm search "idempotencia"` no dio coincidencias.
- `src/expediente/dominio/huellas.ts:11-18,21-33` exporta `sha256` y `huella` y fija un precedente de tupla canónica. `src/expediente/dominio/aprobacion.ts:16-55` permite que cambie el pasaje revisado. `src/expediente/bd/aprobaciones.ts` persiste revisiones. Este encargo es de dominio puro, sin consultar Postgres, leer archivos en ejecución ni tocar la cola.

## Lo que hay que hacer

1. Empieza por `tests/expediente/dominio/idempotencia.test.ts` contra el módulo ausente. En `src/expediente/dominio/idempotencia.ts` define estos tipos y valida en ejecución con una unión zod discriminada por `tipo` y objetos estrictos sin campos extra.

```ts
type Comun = { despachoId: string; expedienteId: string; etapa: string; versionEtapa: string;
  versionPolitica: string; versionDiccionario: string }
export type EntradaEtapa = Comun & (
  | { tipo: 'documento'; documentoSha256: string; huellaEntrada: string }
  | { tipo: 'conjunto'; documentos: readonly string[]; pasajes: readonly string[];
      hechos: readonly string[]; aprobaciones: readonly string[]; fechasConfirmadas: readonly string[];
      versionesRecuperadas: readonly string[]; marcaCopia: string; huellaIndice: string; configuracion: string })
```

2. Exporta `claveEtapa(entrada:EntradaEtapa):string`. Devuelve `sha256(JSON.stringify(tupla))`. Prefijo común de la tupla en orden `['etapa/v1',tipo,despachoId,expedienteId,etapa,versionEtapa,versionPolitica,versionDiccionario]`. Para documento añade `documentoSha256,huellaEntrada` como dos elementos. Para conjunto añade en ese orden `documentos,pasajes,hechos,aprobaciones,fechasConfirmadas,versionesRecuperadas,marcaCopia,huellaIndice,configuracion`, cada lista como un elemento propio. Usa orden lexicográfico de copias de las listas, conserva repeticiones y no mutes ni combines categorías. Usa `huella` para cada digest, incluidas las versiones recuperadas, la configuración, el índice y los elementos de listas. Los campos comunes y marca de copia son identificadores opacos. No aceptes citas finales ni texto de cliente.
3. Exporta `huellaExtraccion(pasajes:readonly string[], configuracion:string):string`. Cada pasaje de entrada ya es una huella de la pareja ordenada (pasaje corregido, aprobación vigente), nunca su texto. Para producirla el llamador usa `sha256(JSON.stringify([huellaPasaje,huellaAprobacion]))` con las dos huellas válidas. Calcula `sha256(JSON.stringify(['extraccion/v1',ordenados,configuracion]))` con las huellas ordenadas y la de configuración validadas. El resultado alimenta `huellaEntrada` de extracción. En etapas de conjunto, las huellas se refieren a entradas identificadas, incluida la pareja cuestión y fecha confirmada. Explica en RESULTADO que intercambiar fechas entre cuestiones debe cambiar sus huellas aunque las fechas sueltas coincidan. Las versiones finalmente citadas se conocen después y nunca entran en la clave.
4. Límites técnicos propuestos en el contrato de G-COLA, separados de los parámetros de negocio. Identificadores, versiones comunes y marca de copia entre 1 y 256 bytes UTF-8 sin blancos extremos. Comprueba bytes sin truncar. Cada lista admite hasta 4096 elementos, incluida la de extracción. Con 64 bytes ASCII por huella hexadecimal (`huellas.ts:15-16`) equivale a 256 KiB por lista antes de JSON. Rechaza exceso, huellas inválidas, propiedades ajenas a la variante, ausencia de campos y valores de tipo distinto, sin registrar las entradas.

## Comprobación previa

- En `4eb5f15` ejecuté `rg -n 'claveEtapa|huellaExtraccion|EntradaEtapa' src/expediente tests/expediente` y obtuve rc 1. `node -e 'console.log(Buffer.byteLength("a".repeat(64))*4096/1024)'` imprimió 256. El rojo inicial de Vitest debe exigir los dos símbolos ausentes.

## Archivos que puedes tocar

`src/expediente/dominio/idempotencia.ts`, `tests/expediente/dominio/idempotencia.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Verifica ambas tuplas con el algoritmo SHA-256 de Node en el test, sin reutilizar el cálculo del módulo. Comprueba estabilidad al reordenar propiedades y permutar cada lista, no mutación de entradas congeladas, duplicados, límites exactos y siguiente en UTF-8 y elementos, ausencia, nulos, espacios, cadenas no hex, mayúsculas y campos de la otra variante. Cambia cada campo por separado y exige otra clave. Reproduce el ejemplo de OCR «100 €» a «1.000 €» de la spec, líneas 91-93, y la renovación de aprobación sin cambiar el texto. Prueba documento añadido, agrupaciones de campos distintas, intercambio de fechas entre cuestiones, copia, índice, configuración y versión recuperada.
- `GIT_DIR=/nonexistent pnpm test -- tests/expediente/dominio/idempotencia.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/expediente/dominio/idempotencia.ts`.

## Aceptación

- Órdenes a cero y ≥ 85 % de mutación por fuente (regla 8g). Mismo conjunto efectivo produce la misma clave, cualquier cambio relevante de la batería la invalida. Sin dependencias nuevas, datos reales, APIs, Postgres en el módulo ni cambios de controles. Solo archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
