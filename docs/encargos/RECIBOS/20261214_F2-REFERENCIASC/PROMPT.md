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

# F2-REFERENCIASC · Delimitar la ley numerada y los dos extremos de una mención antes de identificar

Complejidad: alta (segunda devolución por atribución de referencias a una norma o a un artículo ajenos)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria de la segunda entrega. Lee en el principal `docs/encargos/RECIBOS/20261214_F2-REFERENCIASB/ENCARGO.md` y `REVISION.md:8-93` y el encargo y revisión de `20261214_F2-REFERENCIAS`. Parte del parche B completo que deja coordinación en `/Users/fonsi/Documents/n8nJuridico-wt-referencias`, base de la entrega `1081819`. Conserva el parche y sus positivos. Si no está aplicado registra el bloqueo sin reconstruirlo desde main, manipular el índice ni tocar otros árboles o recibos.
- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:61-67`, `docs/empresa/plan-de-empresa.md:185-201`, D5, D7, D27, D33 y D34. `rg -ni 'F2-REFERENCIAS|referencias explícitas' docs/`, `pjm search "F2-REFERENCIAS"` desde el principal recoge el lanzamiento y la primera revisión y `pjm precheck src/comprobador/referencias.ts` sin avisos. Relee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/boe-api.md:16-36`. Las grafías LECrim, LO 5/2000 y RDL 43/2026 figuran en `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:58,67,138`. Las entradas y catálogos de la reproducción son sintéticos.
- En `src/comprobador/referencias.ts:47-54,150-178,201-216` la prioridad de la ley numerada deja de funcionar al separar la barra y no se aplica a una sigla con número y año. En `referencias.ts:54-105,181-192,221-231` una continuación no reconocida permite ofrecer y elegir el entero, o perder parte del intervalo y el elemento siguiente. `referencias.ts:117-144,165-178,195-199` y `tests/comprobador/referencias.test.ts:441,470-481` muestran el riesgo de las siglas mixtas sin nexo. La revisión de B obtuvo 169/169 focales, 1830 de producto y una omitida, 346/371 mutantes eliminados sin contar seis agotados (`REVISION.md:77-93`). Son antecedentes, no pruebas de C.

## Lo que hay que hacer

1. TDD en español y TypeScript estricto. Antes de tocar la fuente convierte toda la reproducción de B en aserciones exactas en `tests/comprobador/referencias.test.ts` y registra el rojo de ambos P1 y el control de ambigüedad. Conserva las seis garantías del encargo original y todas las pruebas de B. No cambies las firmas de `detectarReferencias(entrada: unknown): HallazgoReferencia[]` y `elegirReferencia(entrada: unknown, seleccion: unknown): HallazgoReferencia` ni las formas públicas de `entradaReferencias`, `seleccionReferencia` y `hallazgoReferencia` (`referencias.ts:5-43`). Mantén la pureza sin reloj, entorno, BD, red ni modelos. No edites ni amplíes `normalizeArticleNumber` (`src/core/normalize.ts:20-30`), el chat o F2-DIMENSIONES.
2. Cambia el diseño de lectura. Primero consume sobre el original una designación numerada o una mención completa, conservando principio y fin de cada extremo, enlaces, separadores y fin de la designación de norma. Solo después resuelve el alias y filtra candidatas. Distingue ausencia de norma, designación conocida y explícita desconocida. Avanza hasta el fin realmente consumido incluso si la forma no se puede resolver. Nunca vuelvas a leer el número de la norma, el año o el interior del intervalo. Respeta el inicio del indicador siguiente. Usa índices UTF-16 y tramos semiabiertos del original. Normaliza únicamente claves de comparación, jamás el escrito del que salen los índices. En plurales conserva los separadores por coma y las conjunciones «y», «e», «o», «u» sin propagar la designación a otra frase. Sin listas negras de frases, nombres de leyes, siglas o ejemplos.
3. Antes de un posible número de artículo y después de una mención reconoce como unidad la grafía `Ley [Orgánica] número/año` o `sigla número/año` antes de considerar la sigla antepuesta con artículo. Permite espacios Unicode opcionales a ambos lados de la barra y conserva variantes de `Orgánica` en NFC, NFD, mayúsculas y sin tilde ya cubiertas. Al cotejar alias normaliza los espacios junto a la barra solo dentro de numeraciones. Compara los dos números completos, con límites de palabra y de cifra. Selecciona el alias completo más largo antes de filtrar por artículo. Un alias corto no sustituye al completo ausente. Con alias completo compartido conserva la ambigüedad. Sin mención de artículo, `LO 5/2000`, `RDL 43/2026` y las leyes numeradas dan `[]` incluso si la sigla y el artículo de igual número existen en catálogo.
   - Con los datos de la sonda, «art. 9 de la Ley 9 / 2020» y su variante orgánica dan solo `[5,6)`, `no_localizada`, sin ids ni candidatas. Con «art. 9 Ley 29 / 1994» conserva solo el primer 9 identificado como `L/a9`. Con `M/x`, artículo 5 y alias `LO` y `LO 5/2000`, «art. 5 LO 5 / 2000» identifica solo `M/x` en `[5,6)`. «art. 5 LO 6/2000» no permite elegirlo. Repite con RDL y otra designación sintética. Conserva `art.9 Ley`, `LEC 135.5`, `lec 135.5` y las siglas de catálogo sin barra. «art. 9 de la Ley 9 / 2020 art. 10 LAU» conserva además `[31,33)` identificado como `L/a10`.
4. Usa una lectura de extremo común para mención simple y ambos lados de un intervalo. Consume entero, signos de ordinal, sufijo completo y apartado antes de resolver. Permite espacios Unicode entre entero, punto, ordinal y sufijo inequívoco. Respeta los ordinales ya admitidos en `tests/comprobador/referencias.test.ts:463-468`. «art. 9 º bis LAU» delimita `[5,12)` y «art. 9 .º bis LAU» `[5,13)`. En ambas exige `articulo:"9 bis"` y `apartado:null`. Con solo el 9 no se localiza. Si se añade 9 bis de LAU, solo puede identificar ese bloque. Conserva los nueve sufijos del normalizador y la distinción `9.1` frente a `9.10`.
   - Distingue fin real de una continuación numeral dudosa. Comprueba familias de numerales latinos fuera del vocabulario, sufijos encadenados, variantes acentuadas y descompuestas, sin tratar un prefijo de palabra como sufijo. En «art. 9. undecies LAU» y «art. 9 undecies LAU» conserva el tramo entero `[5,16)` y `[5,15)` respectivamente como expresión sin localizar, `articulo` igual al tramo original, apartado e ids nulos y lista vacía. Valida esta salida con el mismo lector, sin aceptar como artículo de catálogo la expresión dudosa. No ofrezcas un prefijo ni siquiera mediante `elegirReferencia`. Mantén `[]` para `9a`, `9bisx`, `9.º bisx` y `9.0` tras indicador, y el tramo íntegro sin localizar para `9.1.2`. «art. 9 termina aquí.», «art. 9 tiene efectos.» y «art. 9.» no absorben texto y conservan la opción del 9.
5. Admite el enlace `a` y los guiones `-`, `–`, `—`, `‐` y `‑` conforme a las grafías de `src/core/normalize.ts:15`, con y sin espacios. Conserva la distinción singular/plural y los extremos sufijados, con o sin apartado. El intervalo es una sola expresión `no_localizada`, `articulo` igual al original, `apartado:null`, ids nulos y candidatas vacías. Continúa la enumeración plural aunque un extremo sea inválido y aplica la designación final al conjunto. «arts. 9–12 bis y 10 LAU» da `[6,14)` «9–12 bis» y `[17,19)` «10» identificado como `L/a10`. «arts. 9.1—12 bis.2 y 10 LAU» da `[6,18)` y `[21,23)` en el mismo orden. Para `arts. 9-12a y 10 LAU` conserva únicamente el 10. En singular `art. 9-12bis y 10 LAU` no inventes una segunda referencia.
6. Acota el riesgo de siglas mixtas como se propone abajo. El alias completo conocido manda. Con él, «LECrim 9» y «art. 9 LECrim» solo identifican la norma del alias, también si existe otro artículo 9. Sin ese alias, «art. 9 de la LECrim», «art. 9 LECRIM» y «art. 9 LECrim» deben quedar sin localizar en `[5,6)` sin revelar pares ajenos. «art. 9 XXnombre» sin nexo conserva `requiere_eleccion` y la candidata del 9, como exige B. No atribuyas a una sigla una identidad legal sin catálogo. Sin norma, incluso con un solo par, exige elección. Conserva pares únicos ordenados y filtros del catálogo. La selección recalcula la entrada y solo admite el rango exacto pendiente y un par permitido. Cualquier otro intento lanza `Error('Selección de referencia no válida')`.

## Comprobación previa

- `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-REFERENCIASB/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-referencias diff --cached --binary | shasum -a 256` dieron `2cae5e44bbc6b28d6e31495a0690ae72a7cfae3d1f655f4e4c0321368357e93f`. En el worktree `git rev-parse --short HEAD` dio `1081819`, `git diff --cached --name-status` solo las dos altas y `git diff --name-status` vacío. Cotejé el mismo diff y el dictamen NO ya comiteados en `76d27ac`. En el principal `76d27ac`, `node herramientas/codex.mjs carriles` dio 2179 rutas, 0 sin asignación única.
- Repetí en el worktree la sonda de `REVISION.md:47-74`, rc 0 del programa de observación. Ley y Ley Orgánica con barra espaciada identificaron `a9`. La forma sin espacios no se localizó. LO y RDL solas identificaron `x` en `[3,4)` y `[4,6)`. Las cuatro continuaciones del 9 dejaron elegir `a9` en `[5,6)` y el intervalo con guion U+2013 solo devolvió el 9 en `[6,7)` también elegible. El guion ASCII sí dio dos tramos. LECrim ausente sin nexo y XXnombre permitieron elegir `a9`, con nexo o LECRIM no. En una ampliación con alias completo conocido `art. 5 LO 5/2000` dio `M/x` como corresponde, pero `art. 5 LO 6/2000` también. Los rangos esperados se calcularon sobre los originales con `indexOf` y `length` de JavaScript.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const { detectarReferencias: detectar, elegirReferencia: elegir } = require('./src/comprobador/referencias.ts');
const l = ['9','10'].map(x => ({
  articulo:x, blockId:'a'+x, normaId:'L', alias:['LAU','Ley','Ley 29/1994'],
}));
function probar(texto,catalogo=l) {
  const entrada = {texto,catalogo};
  const filas = detectar(entrada);
  const cortes = filas.map(r=>[r.inicio,r.fin,r.estado,r.blockId]);
  let eleccion = 'sin intento';
  const p = filas[0];
  if (p?.estado === 'requiere_eleccion') {
    try {
      eleccion=elegir(entrada,{inicio:p.inicio,fin:p.fin,normaId:'L',blockId:'a9'}).estado;
    } catch { eleccion='rechazada'; }
  }
  console.log(texto,JSON.stringify(cortes),eleccion);
}
for (const texto of ['art. 9 de la Ley 9 / 2020','art. 9 de la Ley 9/2020',
  'art. 9 de la Ley Orgánica 9 / 2020','art. 9 º bis LAU','art. 9 .º bis LAU',
  'art. 9. undecies LAU','art. 9 undecies LAU','arts. 9–12 bis y 10 LAU',
  'arts. 9-12 bis y 10 LAU','art. 9 LECrim','art. 9 LECRIM','art. 9 de la LECrim',
  'art. 9 XXnombre','art. 9. BIS LAU','art. 9 termina aquí.']) probar(texto);
for (const [sigla,articulo,anio] of [['LO','5','2000'],['RDL','43','2026']]) {
  const nombre = sigla+' '+articulo+'/'+anio;
  probar(nombre,[{normaId:'M',blockId:'x',articulo,alias:[sigla,nombre]}]);
}
NODE
```

## Archivos que puedes tocar

`src/comprobador/referencias.ts`, `tests/comprobador/referencias.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- Amplía `tests/comprobador/referencias.test.ts:386-504` con la matriz de la sonda y los controles anteriores. Reutiliza `comprobarTramos` y extiende la prueba de selección a cada rango completo y al prefijo indebido. Prueba alias corto solo, completo, completo compartido, ausente, variante de año o número y alias corto en otra norma con el mismo artículo. Intercala espacios ordinarios, no separables, estrechos y saltos junto a barra y ordinal. Cruza guiones y extremos válidos, inválidos y dudosos. Añade después una segunda mención identificable y verifica sus índices y la ausencia de menciones internas. Prueba la frontera de siglas mixtas con y sin nexo, cadena común y sigla presente. Incluye controles de importes, fechas, límites de palabra y grafías sin indicador. No ajustes los tests previos para validar una asignación indebida.
- Prueba los comportamientos de límites, anclajes y espacios señalados por los supervivientes de B (`REVISION.md:83-88`, líneas 47, 54, 70 y 177 de la fuente). No declares equivalencia solo porque sobrevivan. Conserva la detección de contradicciones en catálogo y la selección por par y rango exactos.
- `tests/comprobador/referencias.test.ts` cubre los dos exportados de detección y elección y los tres esquemas de `src/comprobador/referencias.ts`. Por cada caso comprueba lista completa, posiciones y `texto.slice(inicio,fin)`, orden sin solape, artículo, apartado, ids, estado y pares. Repite con catálogo permutado y prefijos con emoji, acento descompuesto y espacio no separable. Conserva fixtures LAU, errores neutros y prueba de pureza. En propiedades y fixtures pesados mantén `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y `{ seed: 20261211 }` en todos los generadores (`tests/core/propiedades.test.ts:9-10,22`).
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts`, `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts`. Las tres órdenes usan ya la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Ni el módulo puro ni sus pruebas focales acceden a BD o red. Para la verificación de producto y la mutación usa solo el Postgres Docker local del proyecto, base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir la conexión. Nunca uses la base de datos de trabajo del proyecto.

## Aceptación

- Repite la sonda con las expectativas anteriores. Ninguna ley numerada sola genera artículo ni una mención dudosa admite elegir su prefijo. Los intervalos conservan sus extremos y el siguiente artículo. Órdenes a cero, ≥ 85 % de mutación por fuente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). En RESULTADO distingue pruebas sintéticas, rojo, verde, códigos de salida, omitidas, mutación por estado, limpieza del catálogo de temporales y límites de la gramática. Sin cambios de controles ni datos de clientes.

## Dudas para el coordinador

- El catálogo y la grafía no distinguen todas las siglas mixtas sin nexo de las palabras comunes. Propongo para el rechazo conservador de una marca ausente sin nexo una sigla inicial de al menos dos mayúsculas seguida de un fragmento con inicial mayúscula y minúsculas, como «LE» + «Crim». Así se bloquea también «ABCtexto» sin asignar identidad y se mantiene el control «XXnombre» de B. Con nexo explícito conserva la regla más amplia de `referencias.ts:176-178`. Es una frontera sintáctica derivada de los dos controles contrapuestos, no un catálogo. Puede retener palabras ordinarias y dejar pasar siglas de solo dos mayúsculas seguidas de minúsculas. Confirmar esta frontera en auditoría antes de lanzar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
