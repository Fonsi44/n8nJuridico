# A09 · Reapertura de la auditoría cruzada D33

**Dictamen NO CONFORME.** De los diez hallazgos originales quedan abiertos tres P2 (3, 4 y 7). Hay tres corregidos y cuatro declarados. La nueva frase sobre los 5xx también requiere precisión. Ninguna discrepancia observada invierte el rechazo de T44, la invalidez del primer lote de T44B, la adopción tras repetirlo o las guardas numéricas del paso 2.

**Cobertura hasta `46e4e207f60c4ee86a10dc5ea40d67f68a541977`**, desde `cb034e5727a43e1a00bb53c079d1dc72e4861ec7` exclusivo, con el muestreo del dictamen original. Verifiqué únicamente los arreglos de `101d387` y `5963b1e` contra aquel dictamen. Entre ambos, `6d25c80` solo amplía el encargo. Las correcciones como commits completos y T67 quedan para la siguiente auditoría. No avanzo la marca D33.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables y `superpowers:requesting-code-review` para la revisión independiente de T65. Contrasté el resultado con ocho títulos de fixtures.
- `superpowers:verification-before-completion` para repetir las pruebas, cotejar salidas y confirmar el alcance. Las guías locales reservan preparar e integrar al coordinador y remiten el cierre de Codex a este recibo.

## Bloqueado

- Por alcance, sin Postgres, secretos, red, APIs, Vitest, Stryker ni verificación del producto. Los saldos, reservas, consultas históricas y tiempos de T65 solo constan por declaración. No hay prueba del aislamiento de la repetición de T65. No se puede reconstruir el orden humano de apertura de métricas.
- No hay `node_modules` local. Usé las dependencias instaladas del principal en lectura. Los ensayos emplean informes versionados, fixtures y dobles sin red. No se modificaron los programas auditados.

## Cambiado

- `tmp_codex/RESULTADO.md` — veredicto, pruebas y límites de la reapertura.
- `tmp_codex/salidas/*` — lecturas, auxiliares, fixtures sintéticos, salidas y códigos de retorno. Reutilicé los auxiliares de la primera auditoría tras revisar su contenido.

## Encontrado

Las líneas corresponden a `5963b1e`. BL es `docs/evidencia/2026-12-12-busqueda-local.md`, BZ es `docs/evidencia/2026-12-12-brazos.md`, PR es `eval/PRERREGISTRO.md` y T65 es `docs/encargos/RECIBOS/20261212_T65-BUSQUEDA-RAPIDA/`. En las órdenes, `s=tmp_codex/salidas`. «Declarado» distingue un límite reconocido o un dato del autor cuya comprobación histórica excede el alcance.

### Diez veredictos en el orden del primer recibo

**1. P2 · Corregido — 429 recuperados.** BL:222-223,243-247 ya limita el cero a los 429 finales observados. `python3 -I "$s/re09.py"` comprueba en las doce réplicas cero reintentos del evaluador, errores de pipeline, consultas al BOE y causas con estado 429. `node "$s/reintentos.cjs"` da 101 intentos para 100 tareas, una liberación, cero reintentos registrados, cero técnicas y cero 429 finales. El proveedor reintenta en `src/llm/anthropic.ts:85-96,174-185`. El SDK tiene `maxRetries: 0` en `eval/cli.ts:46` y `src/llm/provider.ts:80`. Un 429 histórico recuperado sigue siendo una sospecha sin prueba.

**Precisión nueva en el mismo arreglo (P3).** BL:245 dice «reintenta los 429 y 5xx». La familia completa excede lo probado. `node "$s/re-http.cjs"` simula un primer error y después éxito. Obtengo dos intentos y éxito para 429, 500, 502, 503 y 529. Para 501 y 504 obtengo un intento y error final. Coincide con la lista de `src/llm/anthropic.ts:28`. Conviene precisar «ciertos 5xx» para evitar atribuir al proveedor recuperaciones que no implementa.

**2. P2 · Corregido — causalidad en N=25.** BL:216-219,239-242 retira la exclusión de la concurrencia. `python3 -I "$s/re09.py"` encuentra en `1c6e3cf3` r1 a `lit-lgt-sancion` y `pre-lec-recurso`. Los antecedentes de `823301d9` r3 fueron `der-lsc-nueva-empresa` y `temp-lau-a38-octubre-ocho`. `node "$s/atr-prueba.cjs"` conserva los 105 casos y sus cuatro fallos inyectados en los índices 0, 24, 55 y 104 con N=1,10,25,50,100 y finales desordenados. Sin control histórico equivalente, la causa sigue indeterminada.

**3. P2 · Abierto — denominadores incompatibles.** BL:227-234,239,255-260 y `.projectmem/plan.md:44-45` ya dan correctamente 315 ejecuciones por lote y 1.260 en total. BZ:149-151 reconoce los canarios. Persisten tres contradicciones que afectan a la interpretación de la carga y de la validez.

- BL:209,238 mantiene «justo en el 2 %» o «justo en el límite». N=25 r1 tuvo 2/105 = 1,905 %, máximo entero admisible. BL:222 aún dice «las 100 preguntas de cada réplica a la vez», como PR:317-318. En `eval/run.ts:589-604` hay 100 trabajadores para 105 entradas. Las posiciones 56 a 60 son canarios. Entre las primeras 100 hay 95 ordinarias y quedan cinco ordinarias por iniciar.
- BZ:11,41,93,98,116 mantiene tasas sobre 100 y 300. PR:246 conserva 3 de 100. En el primer T44B r3 hubo 3/105 y en la repetición r2 hubo 2/105, en ambos casos con un canario técnico. Por brazo, los dos primeros y el primer T44B dan 2/315, 2/315 y 3/315. El valor sobre ordinarios de esta última tasa sería 2/300.
- Pruebas con `bash "$s/re-citas.sh"`, `python3 -I "$s/desglose.py"`, `python3 -I "$s/re09.py"` y `python3 -I docs/evidencia/2026-12-12-validez.py eval/resultados/*823301d9*.json`. La última devuelve 1 e imprime 3/100 porque usa `resumen.total` al mostrar el resultado (líneas 18,33-34). Decide por `codigoSalida` (26-27). El juez cuenta los 105 para el umbral y 100 para el resumen (`eval/judge.ts:218-224,249-254`). Basta corregir las frases activas o anotar junto a ellas el alcance del dato histórico, sin cambiar la regla sellada.

**4. P2 · Abierto — reparto de las 102 abstenciones.** `.projectmem/plan.md:66-71` ya excluye las cuatro de canarios. `python3 -I "$s/desglose.py"` da 28 + 37 + 37 = 102. Con el primer paso que falla y el criterio de artículo publicado en `docs/evidencia/2026-12-12-bloques.py:61-63,82-85`, el reparto discrepa del plan.

| Paso | Casos | % redondeado | % escrito |
|---|---:|---:|---:|
| Fecha por precisar | 6 | 6 | sin detallar |
| Norma ausente | 37 | 36 | 36 |
| Artículo ausente | 20 | 20 | 22 |
| Rechazo del verificador | 9 | 9 | 9 |
| Auditoría | 30 | 29 | 27 |

`python3 -I "$s/re-reparto.py"` y `python3 -I "$s/re-embudo.py"` localizan la diferencia. En `eval/resultados/*0b6691bb*r2.json:3817-3836`, `turn-rgpd-acceso` tiene el artículo 12 en `a1-4`. En r3:2481-2496, `lit-rgpd-bloqueo` tiene el 32 en `a3-4`. Los dos indican `auditoria`. Lo confirman `eval/cases/v1.1.jsonl:32,78` y `tests/fixtures/boe/lopdgdd-a1-4.xml:8`, `lopdgdd-a3-4.xml:8`. Exigir todos los artículos da 27 y 23 casos de auditoría y artículo, respectivamente. Construir el id como «a + número» da 28 y 22 casos y reproduce los porcentajes del plan, pero pierde esos dos bloques presentes. Que el autor usara ese atajo es **sospecha**. Hace falta corregir el reparto o documentar otro criterio reproducible.

Reproducción desde la raíz con `python3 -I -` y el siguiente programa, sin auxiliares externos.

```python
import glob, json, runpy, collections
m = runpy.run_path('docs/evidencia/2026-12-12-bloques.py')
cuenta = collections.Counter()
for f in sorted(glob.glob('eval/resultados/*0b6691bb*.json')):
    r = json.load(open(f))
    for x in r['respuestas']:
        c = m['casos'][x['caseId']]
        if c.get('canario') or c['respuesta_oro']['abstencion_esperada'] or x['kind']=='answer':
            continue
        pares = [(e['norma_id'], e['articulo']) for e in c['citas_esperadas']]
        if x['reason']=='fecha_por_precisar': k='fecha'
        elif not any(n in x['candidatas'] for n,a in pares): k='norma'
        elif not any(n+'#'+m['BLOQUE'][n+'|'+a] in x['bloquesPrevios'] for n,a in pares): k='articulo'
        elif x['veredictoVerificador'] is False: k='verificador'
        else: k=x['reason']
        cuenta[k]+=1
print(cuenta)
```

**5. P2 · Declarado — juez de etapa y registro de gasto.** PR:282-289, BL:153,163-164,178,192-195,213-234,259-264. `python3 -I "$s/re09.py"` da nueve informes parciales sin juez y doce completos con `juez-v3`, conforme a `eval/run.ts:615-628`. BL:230-231 reconoce expresamente la desviación. Para los escalones, los intervalos publicados tienen estas longitudes y los JSON dan exactamente estos costes.

| N | Id declarados | Longitud | Suma de costeEur |
|---:|---|---:|---:|
| 10 | 8281–9077 | 797 | 0,604391 € |
| 25 | 9078–9863 | 786 | 0,557856 € |
| 50 | 9864–10656 | 793 | 0,579200 € |
| 100 | 10657–11446 | 790 | 0,581789 € |

La suma de los informes es 2,323236 €. Desde 5,127011 € se llega a 7,450247 €. Por caso lanzado son 0,001844 € y por ordinario incluyendo controles, 0,001936 €. BL:232 da id máximo 11.446, 11.446 cargos y cero reservas finales. La consulta del libro, la integridad de cada tramo y las reservas son **declarado, no verificable** en este alcance. La longitud de un intervalo por sí sola no acredita filas. Tampoco se pueden inferir todos los máximos de inicio y fin de las etapas a partir de sus recuentos. No observé descuadre.

**6. P2 · Corregido — juez v3.** PR:257-266 reconoce la posibilidad de aprobar una cita antes rechazada y limita la expresión a formas de etiqueta. `node "$s/int-oro.cjs"` con los normalizadores cotejados contra `07d21e0^` y `e6144dc` reproduce la cita «El importe es < 500 euros y > 100 euros.» en una fuente más larga. V2 da `too_short`, literalidad 0, P0 `cita_inventada` y suspenso. V3 da literalidad 2, sin P0 y aprobado. La omisión de comparaciones en la otra sonda pasa de aprobada a `not_found`. No extrapolo el ensayo a los brazos históricos.

**7. P2 · Abierto — causa de las pérdidas del Estatuto.** BL:50-53,101-102 y PR:353-354 ya limitan la inferencia. BL:54-56 conserva «confirmado» y BL:65-68 aún afirma como causa confirmada de los tres que la consulta queda en el título. `python3 -I "$s/ord_casos.py"` da 14/13/10 aciertos posteriores a la primera candidata y 2/2/5 tras el cambio. `python3 -I "$s/re09.py"` muestra que ocho de las nueve trazas terminan en «Estatuto Trabajadores» y la restante en «Estatuto Trabajadores forma del contrato de trabajo», con `BOE-A-2025-24011`. Se reproduce con `grep -nE 'Estatuto Trabajadores forma del contrato de trabajo|BOE-A-2025-24011' eval/resultados/*94e1d6d0*r2.json` (343-347, `lit-et-forma`). El corte depende de llenar las plazas (`src/pipeline/run.ts:132-143`). La sonda de título solo no demuestra la causa de esa réplica. Queda justificado ensayar el desempate.

**8. P2 · Declarado — T65.** Corregida la selección pedida en T65/ENCARGO.md:33-35. `node "$s/re-titulos.cjs"` extrae únicamente los selectores de `docs/evidencia/2026-12-12-compara-t65.ts:6-18` y `2026-12-12-carga-busqueda.ts:13-35`. Con los ocho títulos de `tests/fixtures/boe/*-metadatos.json` coinciden en contenido y orden las primeras 100 entradas, 20 del banco y 80 con título y primera frase. Cero diferencias tras `terminos` de `60f3412:src/sources/boe/local.ts:8-10`. Las 118 frases adicionales dan 218 ejecuciones, 194 entradas distintas en estos fixtures. La comparación SQL de las líneas 20-31 usa identificadores ordenados por `doc_id`, antes de `rankNormas`.

`node "$s/juego09val.mts"` también coteja el banco con el recibo T61. Con títulos vacíos se siguen contando 218, de modo que el total aislado no garantiza su contenido. T65/REVISION.md:11-18,22-23 declara 218/218 y tiempos orientativos 208.661 y 33.663 ms. No ejecuté el comparador contra ninguna base. La igualdad histórica y el uso de una copia completa aislada como exigía T65/ENCARGO.md:33-41 no quedan probados por el selector. El recibo reconoce la intervención del coordinador.

**9. P3 · Declarado — variante A.** BL:99-100,110-113 advierte que el 14/20 carece de salida normal. `docs/evidencia/2026-12-12-sonda-candidato.ts:20-27` calcula y descarta `candA`. Con filas sintéticas, `node "$s/ord_sonda.ts"` muestra hoy A,B,C y candidato A,B,C, iguales 1 de 1. `node "$s/re-sonda.ts"` imprime además A = D,A,B al instrumentar solo el auxiliar. El 14/20 y las expulsiones históricas siguen declarados.

**10. P3 · Declarado — cobertura.** BZ:19,27,53,131,152-153 explicita el redondeo y el criterio de 20/75. PR:129 remite a la peor base y PR:228-229 conserva 0,26667 para T44B. `python3 -I "$s/re09.py"` obtiene 0,26666666666666666 en la base y la comparación `20/75 >= 0.26667` da falso. Aplicar literalmente el decimal exigiría 21. Los mínimos de T44 y T44B válido son 31 y 32. Ambos superan los dos cortes. Los datos no distinguen cuál se usó históricamente.

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex" NODE_PATH="$PWD/../n8nJuridico/node_modules"` y `s=tmp_codex/salidas`. Las pruebas de cada apartado figuran con sus argumentos y rc individuales en `$s/re-ordenes.txt`. Los anexos `re-*-git.txt` y `re-*-sin.txt` guardan las salidas.

| Orden o grupo | rc y resultado |
|---|---|
| `pwd`, `git rev-parse HEAD`, `git log -6 --oneline`, `git status --short`, lecturas con `cat`, `nl`, `head`, `tail`, `sed`, `grep` y `rg` de normas, guías, D33, recibos, código y fixtures | 0 en las lecturas citadas. HEAD 5963b1e. La búsqueda de A09 en el índice personal no dio coincidencias. |
| En el principal, `pjm brief` y `pjm search "embudo T44B"` | 0 y 0. Sin coincidencias para el reparto. |
| `git show 101d387:docs/encargos/RECIBOS/20261213_A09-AUDITORIA/RESULTADO.md` y `git show` de 101d387, 6d25c80 y 5963b1e | 0 cada una. Diez hallazgos y dos tandas de cambios separados por la reapertura. |
| `git diff -U0 f9b2869 5963b1e -- .projectmem/plan.md docs/encargos/RECIBOS/*T65*/REVISION.md docs/evidencia eval/PRERREGISTRO.md` | 0. Seis archivos de corrección. |
| `node "$s/rango.mjs" cb034e5727a43e1a00bb53c079d1dc72e4861ec7 46e4e207f60c4ee86a10dc5ea40d67f68a541977` y `cmp "$s/re-rango.txt" "$s/rango.txt"` | 0 y 0. 348 commits, 270 pendientes, 270 órdenes git show a 0 y cinco mixtos limitados a sus rutas. Inventario idéntico. Se mantiene la muestra original desde después de a78b2dc. |
| `git diff --exit-code 46e4e20 HEAD -- src eval ':!eval/PRERREGISTRO.md' tests docs/evidencia/2026-12-12-{bloques,alcance,validez}.py` y el mismo cotejo de la sonda de candidato | 0 cada una. Sin diferencias. |
| `git rev-parse` de las etiquetas medidas, `git diff --exit-code 3d3e3ed 0c96eba -- src/pipeline tests/pipeline`, `git diff --exit-code 315db18 f0d32c1 -- src db tests eval`, `git show --stat 701f637` | 0 cada una. Etiquetas 412e61e y 3d3e3ed, igualdad en los dos cotejos y solo el plan de empresa, +447/−422. Fidelidad al original y orden de apertura de métricas, declarado, no verificable. |
| `git show 60f3412:src/sources/boe/local.ts`, `git show` de los dos normalizadores con `cmp`, `git diff --stat '07d21e0^' e6144dc -- src/core eval/judge.ts eval/schema.ts` | 0 cada una. Coinciden los normalizadores. Solo cambió normalize.ts en ese cotejo. |
| `bash "$s/re-citas.sh"`, `python3 -I "$s/re-rapida.py"` con y sin Git | 0 cada una. Frases localizadas y reparto reproducido. |
| `sh "$s/re-pruebas.sh"` | 0. Primera tanda de 44 invocaciones y después 48 al añadir reparto y títulos. En la final, 46 rc 0 y dos rc 1 esperados de validez de 823301d9, uno por entorno. Los otros diez lotes dieron 0 en ambos. |
| `cmp` entre salidas con Git y `GIT_DIR=/nonexistent` de re-reparto, re09, re-embudo, re-titulos, atr-prueba, int-oro y reintentos | 0 los siete. |
| `git diff --check` y `git status --porcelain` | 0 ambas, sin diferencias versionadas. |

Incidencias de exploración. `ls -d node_modules ../n8nJuridico/node_modules` dio 1 por la ausencia del primero. `node --version` dio v24.22.2 (0). El primer auxiliar del revisor `juego09.mts` dio 1 por un salto de línea mal escapado. La versión corregida `juego09val.mts` dio 0 en ambos entornos. El recuento inicial de «rc=0» sin anclar incluyó tres menciones en el texto de commits. `grep -cE '^[0-9a-f]{7} .*rc=0$' "$s/re-rango.txt"` dio 270 (0).

La comprobación del recibo con `python3 -I -` dio 0. Verificó los cinco apartados, los diez veredictos en orden, los tres abiertos, la coincidencia del programa incluido con el ejecutado y la línea final.

Siguiente paso: el autor debe conciliar los denominadores y la explicación del Estatuto, corregir o justificar el reparto de las 102 abstenciones y acotar los 5xx antes de solicitar otra verificación D33.
