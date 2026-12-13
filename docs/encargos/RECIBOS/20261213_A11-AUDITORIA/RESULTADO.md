# A11-AUDITORIA · D33 · Reapertura única

**NO CONFORME. Mantener la marca en `cb034e5727a43e1a00bb53c079d1dc72e4861ec7`.** La apertura de la beta aún forma parte de una tarjeta local anterior a su requisito remoto. El orden de los trabajos que consumen el índice y la fase G tampoco queda resuelto. La reapertura se agota aquí.

**Corte auditado** `cb034e5727a43e1a00bb53c079d1dc72e4861ec7..01c249df841cb8020fa18767edba484e02b6571a`. Los 315 pendientes coinciden en orden y alcance con D33. Cotejé los arreglos en `8ccaeb1d1b329240943fc0a35bbe920875f1811d`. Desde `2277f5c` solo cambió el ENCARGO. No extiendo la cobertura de la marca a ninguno de los cambios posteriores a `01c249d`.

## Skills usadas

- `superpowers:requesting-code-review` para separar los dos cortes y pedir revisiones independientes de H08 y de las dependencias de los planes. Contrasté ambas con mis propias pruebas.
- `superpowers:verification-before-completion` para repetir las órdenes, comprobar retornos, contrastar los resultados sin Git y distinguir las simulaciones de las mediciones del coordinador.
- Las tres skills del repositorio reservan al coordinador la preparación, integración y cierre. Codex entrega este recibo.

## Bloqueado

- La tanda de cinco módulos de Node dio 107 pruebas aprobadas y un fallo de carga de `herramientas/lib/ganchos.test.mjs:3` por `ERR_MODULE_NOT_FOUND: Cannot find package 'fast-check'`. El worktree carece de `node_modules`. Repetí por separado los dos casos de H10 con la implementación real. No doy por aprobada la suite completa.
- Solo lectura y fixtures. Sin instalar dependencias, verificar el producto completo, migrar bases, llamar a servicios, leer secretos, lanzar encargos, abrir la beta ni ejecutar Stryker. Sin cambio de implementación al que aplicar rojo/verde. Los tiempos, los registros de reposo, las 37 filas originales de T63 y los 206 tests web son evidencia histórica. No repetí mediciones de pago ni validé precios, licencias o hechos jurídicos en la web.

## Cambiado

- `tmp_codex/RESULTADO.md` contiene este dictamen.
- `tmp_codex/salidas/re-ordenes.txt` conserva la traza de las tandas, con retornos de los grupos. Detallo abajo los retornos individuales relevantes.
- `tmp_codex/salidas/re-rango.py`, `re-matriz.tsv`, `re-resumen.txt` y `re-d33.txt` contienen la extracción, el inventario por SHA con rc, motivo, rutas y huella del parche, el resumen y el contraste D33.
- En la misma carpeta, `re-plan.mjs` y `re-plan.txt` contienen el barrido y las pruebas de dependencias. `re-copia/`, `re-h10.test.mjs`, `rr*` y `rp*` contienen las pruebas focales y de contraste. Los demás `re-*`, `lectura.txt`, `skills.txt` y las copias de los tres dictámenes son salidas de lectura y pruebas.
- Ningún cambio versionado. Sin modificar la marca, el índice ni la rama.

## Encontrado

Las líneas corresponden a `8ccaeb1` salvo SHA explícito. Para repetir desde la raíz uso estas abreviaturas.

```sh
export TMPDIR="$PWD/tmp_codex"
s=tmp_codex/salidas
R=docs/encargos/RECIBOS
P=docs/superpowers/plans/2026-12-13
X=$P-ejecucion-en-paralelo.md
M=docs/superpowers/plans/2026-12-12-motor-expedientes.md
F=$P-fuentes-y-comprobador.md
I=$P-integraciones.md
L=$P-plataforma-y-lanzamiento.md
E=docs/empresa/plan-de-empresa.md
D=docs/evidencia/2026-12-13-tanda-0.md
T=$R/20261212_T63-STRYKER-RAPIDO/REVISION.md
J=herramientas/tarjetas.json
```

### Los siete puntos de A10

Leí el primer dictamen en `b9df988` y el final en `main`, idéntico al de HEAD. Contrasté las correcciones desde `0abe01e`, incluidos `25056f5`, `68f34d5`, `01c249d` y `241fca5`.

| Punto | Estado | Prueba y resultado |
|---|---|---|
| H1 | Declarado | `rg -n 'tabla por archivo\|37 filas\|H07-CALIBRAR' "$T" "$D" "$L"`. T:4,24–25 y D:17–24 distinguen el cotejo posterior de la calibración pendiente. L:43–45 y J:9 la reservan a H07. La sonda da 5, 4 y 4 procesos. Falta medir el árbol completo, el control y los agotados. |
| H2 | Corregido | X:66–69 y `web/pruebas/almacen.test.ts:9–10,23–24`. `node "$s/sonda.mjs"` da «esquemas 16 ambos hooks 15». Almacén limpia en finally. La unidad habitual es el archivo. |
| H6 | Abierto | M:62–70, Plan 6:46–47 y J:32,45–46,54,70. La interfaz existe en `web/lib/documentos/repositorio.ts:13`. La sonda admite escritura y repositorio en C y configuración del motor en B. El reparto se corrigió. R2 documenta la parte de orden pendiente. |
| H7 | Corregido | `git merge-base --is-ancestor 8d476af 01c249d` da 0. J:6 y `docs/PLANES.md:109` marcan H02 hecha. El diff de la fusión contra el segundo padre en web está vacío. |
| H8 | Corregido | `rg -n 'fusión de campos\|6/11' "$E" docs/empresa/fuentes/*competencia-nativos.md`. E:161 limita 6/11 a la categoría agrupada. Dossier:87,115 atribuye la mención expresa a Sudespacho. |
| H9 | Corregido | `rg -n 'Teams 138\|132,46\|113,46' "$E" "$M" "$L"`. E:27 deja sin verificar desde qué plaza cobra el extra. E:538, M:133 y L:35 sitúan 132,46 € en Núremberg. Los 113,46 € son de Helsinki. |
| H11 | Corregido | `git show 8a86846:.projectmem/plan.md` y `git show 8a86846:docs/encargos/RECIBOS/20261213_T67-VERIFICAR-AISLADO/REVISION.md`, filtrados por lentitud y causa. El plan la atribuía a T67 y la revisión decía «Causa sin reproducir». REVISION actual:6–12 lo distingue. D:28–37 respalda el reposo como explicación del corte de 5.449 s sin aislar todas las causas. |

### Los ocho puntos de A11

Referencia original en `9073e12:docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md:65–138`. Siete corregidos. En el restante se eliminó la frase contradictoria, pero no se garantizó el orden completo.

| Punto | Estado | Prueba y resultado |
|---|---|---|
| A11-1 | Corregido | `sed -n '663,676p' "$E"`. El saldo de P2-CUOTAS pasó a etapa 3. La base de etapa 1 comprende T67, H02 y H04. G puede empezar sin saldo. |
| A11-2 | Abierto | L:51–53, F:45–48, J:34–35,73. Desaparece «Se define en la tanda 0» de `01c249d`. F1-PROVEEDOR precede a P1-CONTRATOS, pero falta la otra pieza que el Plan 5 identifica como consumida. Véase R3. |
| A11-3 | Corregido | `node "$s/rrsonda.mjs"` da 31 OK. M:54–55, L:48, J:42,44 y X:55–58 concuerdan. Acepta `src/pipeline/run.ts` en A y Playwright en E. Rechaza B y 0 respectivamente. Acepta las migraciones 006 y 022 propias de 0/A–E en minúsculas. No se altera una existente. El nuevo archivo sin dueño se separa al final. |
| A11-4 | Corregido | Misma sonda, `herramientas/lib/codex.mjs:129–138,150–166`. Los tres directorios originales y la barra final dan «es un directorio: lista archivos». Archivo nuevo permitido y controles de compartido y C rechazados en E. H08 fue rechazado, H08B integrado en `e8a3db3`. |
| A11-5 | Corregido | `sed -n '43,45p' "$I"` y J:106,119. I2-WORD local, I2-WORD-PUBLICAR en R tras Word e I0-APPSOURCE. E:675,677–679 separa las condiciones locales del permiso remoto de D2. No es autorización automática. R1 trata de otra tarjeta. |
| A11-6 | Corregido | T:4,24–25, D:17–24, X:25 y L:43–45. La cabecera distingue las 37 filas ya comparadas del pendiente H07. Véase H1. |
| A11-7 | Corregido | `rg -n 'P1-INSTRUCCIONES' docs/PLANES.md "$L" "$X" "$J"`. Mapa:45,94,117 y J:14 la dan por hecha. X:108–109 aclara el bloque de Next. Los cuatro documentos de `docs/web/` y `web/PROMPT-INTEGRACIONES-ESCRITORIO.md:3` llevan aviso histórico. |
| A11-8 | Corregido | `$R/20261213_H04-CARRILES/REVISION.md:21–23`. La sonda de marca reutilizable con web y docs da «mismo núcleo true misma web false», una invocación simulada de `verificar.mjs push` y «producto ya verificado», sin forzar el núcleo. |

### Reproducción del orden y barrido de prosa

`node herramientas/tarjetas.mjs comprobar` da 0 con 0 bytes de salida. `node herramientas/tarjetas.mjs siguientes` da 0 y los 27 identificadores anunciados. H05 y H07, 14 verificaciones de la tanda 1, las tres F1, siete G y T57B. G-REGISTROS es de A. G-MFA espera a H05. G-WEB-MIGRACION también se titula G en el Plan 3 y espera a E1-ALMACEN y H05. Por eso «toda G salvo MFA» solo describe las garantías iniciales. P4-ISO es del propietario tras E5-BETA.

Revisé las 120 filas, el bloque generado y las viñetas de los cinco planes, incluidos los párrafos de continuación. El filtro amplio extrajo 49 líneas candidatas, incluidas menciones a decisiones y a terceros. `herramientas/lib/tarjetas.mjs:89–120,128–130` coteja identificadores y selecciona por dependencias hechas. Una mención en prosa no crea una dependencia. Las tandas agrupan. Las pruebas siguientes solo cambian estados en memoria, verifican que cada paso lo ofrece `siguientes` y que `validarTarjetas` acepta el resultado. No demuestran lanzamientos, despliegues ni gastos.

Orden común de R1–R4, `node "$s/re-plan.mjs" >"$s/re-plan.txt"`, rc 0. Para poder repetirla si solo se conserva este recibo, esta versión mínima imprime los requisitos transitivos de cada selección.

```sh
node --input-type=module <<'JS'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { siguientes, validarTarjetas } from './herramientas/lib/tarjetas.mjs'
const leer = id => JSON.parse(fs.readFileSync('herramientas/'+id+'.json'))
for (const id of ['P6-ENSAYO','E5-BETA','I1-NUBE','G-WEB-MIGRACION','I3-NATIVA','P1-CONTRATOS','P2-PAGO']) {
  const d=leer('tarjetas'), fila=i=>d.tarjetas.find(t=>t.id===i), pasos=[]
  function exigir(i) {
    if (fila(i).estado==='hecha') return
    fila(i).depende.forEach(exigir)
    assert(siguientes(d).some(t=>t.id===i))
    if (i!==id) {fila(i).estado='hecha'; pasos.push(i)}
  }
  exigir(id)
  assert.deepEqual(validarTarjetas(d,leer('carriles')),[])
  console.log(id,pasos.join(','))
}
JS
```

### R1 · P2 · La apertura sigue asignada al ensayo local

`git show 01c249d:"$L" | nl -ba | grep -E 'P6-ENSAYO|P4-INTRUSION|fase 6'` y la misma consulta en X para P6-ENSAYO. En el corte, L:93–94,107,114–117 y X:100 asignaban al ensayo local una apertura que exigía una comprobación en destino. En el árbol corregido, L:104–105 exige P4-INTRUSION antes de abrir la fase 6. L:115–119 incluye allí los pilotos y la apertura. L:124–125 reserva la apertura hasta después de la prueba. E:677–679 y X:102–103 sitúan el ensayo local antes de R. J:111,115,122 mantiene los pilotos y el ensayo en 4 y 5 y la prueba en R.

**Salida** `P6-ENSAYO H05-STRYKER-WEB,P6-PILOTOS`. P4-INTRUSION sigue pendiente. Cumplir literalmente la tarjeta implica adelantar la apertura o impedir el cierre del ensayo necesario para llegar a R. Separar el ensayo local de la apertura en destino y aclarar el alcance de «abrir la fase 6» preservaría los pilotos ficticios.

El traslado del orden a la tabla tampoco garantiza toda la fase 5. J:97–98,116–117,124 y M:126–144. La prueba ofrece E5-BETA tras H05, P0, E0-LEGAL, P4-LEGAL, P5-DESPLIEGUE, E5-DESPLIEGUE y P4-INTRUSION, sin ninguna E4, E5-LEGAL, E5-SEGURIDAD ni P6-ENSAYO. El cuerpo de `git show -s 2277f5c` dice «E5 tras E4». Esa secuencia se cumple en las dos E5 de tanda 4, no en las dos de R. La autorización del propietario y el resto de condiciones manuales siguen vigentes.

### R2 · P2 · A10 H6 sigue abierto en la secuencia de Integraciones

`git show 01c249d:"$X" | nl -ba | grep 'D (parte local'` devuelve en la línea 110 «cuando G está integrada». Se mantenía en `5a8115c^:X:112`. `git show 5a8115c^:"$I" | nl -ba | tail -8` muestra en 63–64 «Fase 3 tras los contratos estables entre web y núcleo (Plan 8) y la fase G del Plan 3». El cambio `5a8115c` retiró ambas instrucciones. El motivo de `9e549f0` identifica expresamente esas dependencias como pendientes de trasladar.

- M:45,62–70 incluye G-WEB-MIGRACION y exige E0-LEGAL para aceptar G. J:45–46 solo exige ocho G. La prueba ofrece I1-NUBE con esas ocho, H05 e I0-ENTRA, aún sin E0-LEGAL ni G-WEB-MIGRACION. Esta última espera a E1-ALMACEN en tanda 3. Si la condición real es un subconjunto de garantías, falta delimitarlo. Añadir sin más una dependencia de tanda posterior infringiría `herramientas/lib/tarjetas.mjs:57`.
- I:52–58 incluye I3-NATIVA en la fase 3. J:72,107,120 exige contratos para PWA y API, pero la salida para I3-NATIVA es solo `H05-STRYKER-WEB,I0-TIENDAS`. El permiso de gasto es una condición adicional. No se encontró una excepción expresa al orden anterior.
- La conexión a la ficha quedó en C tras dividir D1-ASUNTOS en `3b43668`. La prueba ofrece G-WEB-MIGRACION sin D1-ASUNTOS. **Sospecha** de trabajo duplicado si necesita la ficha completa. No consta que la ficha preexistente sea insuficiente y no lo cuento como fallo independiente.

### R3 · P2 · A11-2 conserva una laguna entre definición y consumo

`git show 01c249d:"$F" | grep -n F1-INDICE` y `sed -n '45,49p' "$F"` sitúan en F:45–48 dos piezas distintas. F1-INDICE exporta las versiones y nombra a P1-CONTRATOS como consumidor. F1-PROVEEDOR define el contrato. L:51–53 exige cerrar P1-CONTRATOS con el consumo probado en la web. J:34–35,73 no establece dependencia directa ni indirecta del primero. La prueba imprime `P1-CONTRATOS F1-PROVEEDOR` con F1-INDICE pendiente. El coordinador puede encargar el consumo antes de tener la exportación. La selección no acredita que el test de consumo fuera a aprobar. Especificar ambas dependencias o separar explícitamente definición y prueba cerraría la diferencia.

### R4 · P3 · Persisten dos repartos incompatibles

`sed -n '95,109p' "$X"` y `grep '^TANDA' "$s/re-plan.txt"`. X:82,97 reserva la tanda 0 al carril 0 y X:108 y L:46–47 exigen H05 antes de abrir E. J:8–9 asigna precisamente H05 a E y H07 al coordinador en la 0. La salida es `TANDA 0 [ '0', 'E', 'coordinador' ]`. X:98 limita la 1 a Claude aunque J:31 atribuye P0 al propietario. X:100 enumera A–E para la 3, omitiendo el carril 0 de P1-CONTRATOS y al coordinador de P4-LEGAL. La tabla prevalece por `docs/PLANES.md:103–104`. La discrepancia afecta a la instrucción de preparación, sin bloqueo de la CLI.

### Observaciones posteriores para la siguiente D33

- **Regresión de cobertura de H04, aislada en 2277f5c.** `node herramientas/codex.mjs carriles` da rc 1, «.gitleaks.toml: sin dueño», «1567 rutas, 1 sin asignación única». `herramientas/carriles.json:4–9`, `herramientas/lib/codex.mjs:95–104` y ENCARGO H04:27–35. Con el mapa actual apliqué `comprobarCarriles` a cada listado `git ls-tree -rz --name-only <sha>` separado por NUL. Cero errores en 1.511 rutas de 01c249d, 1.536 de e8a3db3 y 1.566 del padre de 2277f5c. Un error en 2277f5c y HEAD. Es un archivo nuevo sin asignación. No invalida los dos arreglos concretos de H08 ni se atribuye al corte.
- J:31,121 y L:29–32,83. La prueba ofrece P2-PAGO con solo H05 y sin P0-DECISIONES, donde aún figuran Stripe y el emisor. Queda por precisar si la autorización manual de R resuelve ambas decisiones. No se observó ningún pago.
- D35 en `docs/DECISIONES.md:37`, M:27–30,39–42, L:24,96,104 y `docs/conocimiento/paginas/reutilizacion-fuentes.md:15–28` distingue pruebas sintéticas, revisión propia, condiciones de reutilización y prueba externa. Cotejé los tres parches documentales. No certifico permisos ni una revisión legal terminada. H10 cambia el aviso al cierre y H11 la consulta al advisor. Las pruebas locales no ejecutan consultas al modelo. Ninguno adelanta la marca.

### Cobertura de los 315 pendientes

Repetí la extracción del diff y el motivo por SHA y comparé la matriz completa con la de la primera ronda, idéntica byte a byte. El análisis documental y las pruebas focales complementan el dictamen de `9073e12`, apartados de cobertura y evidencia. El generador devuelve 451 objetos, 136 excluidos y 315 pendientes. En los cinco mixtos limité el parche a las rutas del encargo.

| Ordinales de re-matriz.tsv | Contraste |
|---|---|
| 1–30 | Plan BOE, CLI, esqueleto, decisiones y ganchos. Distinguí el historial de los MCP de la regla actual D22. |
| 31–83 | Vigencia, citas, auditoría, BOE, cola, caché y chat. Fixture LAU con seis versiones, fecha anterior sin vigencia, fecha vigente y cita exacta aceptada frente a alterada rechazada. |
| 84–126 | Juez, canarios, baterías, T13–T17 y retirada de la aprobación inicial. La evidencia histórica no acredita la v1.2. |
| 127–193 | T16, A01–A08, reglas de medición, T37 y T44. Solo las skills indicadas en 6597293 y 055053c, la página de encargos en f8ee5c3 y 68868a3 y el test del evaluador en 15d7633 donde corresponde. |
| 194–270 | Motor, fuentes, web y evaluación. Trece tríos, 105 casos por réplica con 5 canarios. Único rechazo de validez en 823301d9, réplica 3, 3/105 técnicas y 2/100 ordinarias. T44 da P0 4/5/7 y la repetición de T44B 1/0/1. Los cuatro escalones suman 4 técnicas en 1.260 casos, 17 P0 y 2,323236 € declarados. |
| 271–289 | T65, A09, T67, D2, empresa y planes. Los diseños 5–8 constan aprobados por D34. D2 sigue exigiendo autorización remota. |
| 290–299 | Ocho pendientes de la web, fusión y registro. Los 47 commits de la rama se remiten a `20261213_A10-AUDITORIA-WEB/RESULTADO.md:3–5` y REVISION:8–28. Web idéntica al segundo padre, 394 archivos y 51.668 inserciones frente al primero. Fuera de web solo workflow, ESLint y mapa documental. D7 permite continuar en local. #0017 y #0018 siguen condicionando exposición externa y datos reales. |
| 300–309 | T67, D34, H02, dictámenes de A10, tanda 0 y H04. Los dobles de Docker prueban retiro de la base temporal, sin acceso a Postgres. D:45–49 documenta 183, 14, 37, 139 y 32/30 s por escenario. |
| 310–315 | Reparto, H05/H06, T68, instrucciones y contratos. `2620436` elimina una línea. T68/REVISION:6–15 registra 206/206 con y sin Git. H04/REVISION:18–23 registra 63 s. La exigencia del 85 % en web figura en D27 y queda pendiente en H05. |


## Órdenes ejecutadas

Las tandas y filtros están en `re-ordenes.txt`. Los 315 retornos de Git constan en la tercera columna de `re-matriz.tsv`. Los retornos de los lectores se conservan en `re-replicas.txt` y `re-sg-replicas.txt`. Las órdenes de los cuadros anteriores dieron 0 salvo las excepciones expresas. Cada tanda duró menos de cinco minutos.

| Orden o grupo | rc y resultado |
|---|---|
| Lectura de AGENTS, mapa, página de encargos, D33, skills y `git show` de b9df988, main, HEAD y 9073e12 para los dictámenes | 0. Comparación de main y HEAD para A10, 0. Búsqueda inicial de memoria sin coincidencia útil. Dos glob exploratorios de zsh no coincidieron, rc 1. Localicé el encargo y tests mediante git ls-files. |
| `python3 -B "$s/re-rango.py"` con `git show <sha> --format=%s%n%b%x00 --no-ext-diff --no-color --diff-merges=first-parent -- [rutas]`, `cmp "$s/matriz.tsv" "$s/re-matriz.tsv"`, `node --input-type=module - cb034e5 01c249d <"$s/re-d33.txt"` | 0 cada uno, 315 veces 0, «315 136 5 cobertura y rutas exactas». |
| `git show` de 0abe01e, 25056f5, 68f34d5, 01c249d, 241fca5, 9073e12, e8a3db3, fe95440, bdd89c6, 271e0e5, 9e549f0, 2277f5c, 3b43668, 5a8115c, 0454726, ee70bc9, 4b803f7, b75b66a, af915fb, b1b84f0, 8d476af, 3840c3d y 2620436 | 0 por objeto. `git diff --exit-code e8a3db3 HEAD -- herramientas/lib/codex.mjs herramientas/carriles.json` dio 1 por la incorporación de tarjetas.json a compartidos. |
| `git merge-base --is-ancestor <sha> 01c249d` para T67, H02, H04, T68 y la fusión. `git diff --exit-code daf9142^2 daf9142 -- web` y diff de src, eval, tests, web/lib y web/pruebas del corte a HEAD | 0 todos. |
| `node herramientas/tarjetas.mjs comprobar`, `node herramientas/tarjetas.mjs siguientes`, `node "$s/re-plan.mjs"`, `node "$s/rp-deps.mjs"` y reproducción mínima de arriba | 0. CLI y sonda propia también sin Git, cmp 0. `node herramientas/saber.mjs lint` 0, 19 páginas, avisos 40/40 y 30/30. `node herramientas/codex.mjs carriles` 1 según observación posterior. |
| `TMPDIR="$PWD/$s" node --test herramientas/lib/{advisor,ganchos,normas,tarjetas,verificar}.test.mjs` | 1 en ambos modos. 107 aprobadas y un fallo de carga de fast-check indicado arriba. Los temporales de tarjetas se dirigieron al subdirectorio permitido. |
| `node --test herramientas/lib/{auditoria,postgres,verificar-producto,verificar}.test.mjs "$s/re-h10.test.mjs"` | 0 en ambos modos, 26/26. Los dos tests de H10 proceden de ganchos.test.mjs:129–fin con imports de líneas 1,2,4 y ruta ajustada. No se sustituyó fast-check. |
| `node --test --test-name-pattern='^H08' "$s/re-copia/herramientas/lib/codex.test.mjs"` | 0 en ambos modos, 7/7. Copia de codex.mjs, su test y carriles.json para que las carpetas temporales relativas queden bajo salidas. |
| `node --test --test-name-pattern='^(D28 \|D33 \|carriles identifica\|las tres reglas web\|rechaza la rama\|admite un reencargo\|manda el recibo\|una rama sin\|rechaza cambios fuera\|permite cambios limitados)' herramientas/lib/codex.test.mjs` | 0 en ambos modos, 21/21. |
| `node "$s/sonda.mjs"`, `node "$s/rrsonda.mjs"`, `node "$s/nucleo.mjs"` | 0 con y sin Git, cmp 0. La segunda sonda también comparó e8a3db3 y HEAD, 31/31 idénticos. |
| `python3 -B "$s/cifras.py"`, `python3 -B "$s/replicas.py"` y repetición con `GIT_DIR=/nonexistent` y `-IB` | 0 por script y cmp 0. Por pasada, 38 lectores con rc 0 y `python3 -IB docs/evidencia/2026-12-12-validez.py eval/resultados/*823301d9*-r?.json` con 1 esperado. |
| Escritura y comprobación de este recibo, `git diff --check`, `git diff --cached --check`, `git status --porcelain` | 0. Ningún cambio versionado. |

Siguiente paso: el autor recoge los puntos abiertos en la siguiente auditoría D33, sin otra reapertura de A11 ni avance de la marca.
