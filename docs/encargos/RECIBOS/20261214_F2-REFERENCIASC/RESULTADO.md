# F2-REFERENCIASC · Lectura de referencias

## Skills usadas

- Superpowers `using-superpowers` para elegir las prácticas del encargo.
- `superpowers:systematic-debugging` para repetir la sonda de B, aislar en qué punto se perdía el final y comprobar también las continuaciones pegadas y las fechas.
- `superpowers:test-driven-development` para convertir la sonda y los límites en pruebas antes de modificar el lector y comprobar cada rojo.
- `superpowers:verification-before-completion` para contrastar salidas, copia de la fuente en el informe y limpieza de las bases.
- `cierre-de-sesion` en la modalidad de Codex, con este recibo. Las otras dos skills del repo reservan el lanzamiento y la integración al coordinador.

## Bloqueado

Pendiente de comprobación final.

## Cambiado

- `src/comprobador/referencias.ts` consume la numeración, lee ambos extremos en el original y resuelve el alias completo antes de filtrar pares.
- `tests/comprobador/referencias.test.ts` conserva B, añade la sonda sintética y sus variantes y prueba la elección del rango íntegro y el rechazo del prefijo.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance y resultados. Registros auxiliares en `tmp_codex/salidas/`.

## Encontrado

- El HEAD efectivo es `50a1d6f`. La base indicada `1081819` existe y el cotejo de src, tests y package.json entre ambas da diff vacío. El índice contiene exclusivamente las dos altas de B. El SHA-256 de su diff binario coincide con el recibo de B antes y después, `2cae5e44bbc6b28d6e31495a0690ae72a7cfae3d1f655f4e4c0321368357e93f`. Continué sobre ese parche intacto. Los cambios de C están fuera del índice. Sin commits, cambios de rama, instalaciones, servicios externos ni datos de clientes.
- En el principal, projectmem devolvió registros sobre F2-REFERENCIAS y precheck sin avisos. Releí ambos encargos y revisiones, plan 5, §6, D5/D7/D27/D33/D34, trampas, BOE, redacción y grafías documentadas. La guía de Vitest instalada es aplicable a estas pruebas unitarias. No cambia la interfaz de la tarjeta ni se acredita vigencia o literalidad.
- **Rojo de B**. La ley espaciada admitía el alias corto Ley, incluso con Orgánica. LO y RDL aisladas creaban un artículo. LO con numeración distinta permitía identificar M/x. En los dos ordinales espaciados y las dos formas de undecies quedaba elegible L/a9 en [5,6). El guion U+2013 dejaba [6,7) y perdía el 10. LECrim ausente y XXnombre sin nexo daban la misma elección. Se conservaron los controles de B.
- **Resultado sintético**. En la sonda final las leyes ajenas dan solo [5,6) sin opciones, las designaciones aisladas dan lista vacía. Los ordinales dan [5,12) y [5,13) con artículo 9 bis. Las formas dudosas conservan [5,16) y [5,15). Los guiones ASCII y U+2013 dan [6,14) sin localizar y [17,19) identificado L/a10. El segundo indicador tras la ley espaciada da [31,33). La matriz usa catálogo invertido y prefijo con emoji, acento descompuesto y espacio no separable, y compara la lista completa y cada corte UTF-16. La fixture de LAU y las propiedades de B se mantienen.
- Las numeraciones tienen prioridad sobre la sigla antepuesta. El espacio en torno a la barra solo se pliega entre dígitos en la clave. Los finales proceden de los tokens originales. Se distingue norma ausente de conjunto explícito vacío. Sin norma se exige elección aun con un solo par. Un alias compartido sigue pendiente.
- Se usa la frontera propuesta para las siglas mixtas ausentes sin nexo. Tres o más mayúsculas seguidas de minúsculas retienen LECrim y ABCtexto sin asignar identidad. XXnombre permanece pendiente y con nexo se bloquea. Un alias completo conocido prevalece. Se pueden retener palabras comunes y dejar pasar marcas de dos mayúsculas con cola minúscula. Revisar esta decisión en auditoría.
- El lector conserva como dudosas familias latinas, variantes con diacríticos y sufijos encadenados. Solo el normalizador intacto determina los artículos admisibles. Las familias no constituyen un vocabulario exhaustivo. Un ordinal sin sufijo se descarta. La a admite extremos adyacentes incluso con sufijo. Una continuación numeral después del apartado se retiene sin resolver. El plural reanuda tras elementos inválidos. Sin inferencias sobre otras frases ni sobre el banco ciego.
- En sondas adicionales encontré dos límites. Un sustantivo o preposición corriente antes de una fecha podía cerrar el 9 como norma desconocida, y una sigla alfanumérica podía rescatar su alias corto con otro año. Añadí pruebas antes de ajustar esos dos casos. Las entradas son sintéticas.

## Órdenes ejecutadas

Las ejecuciones largas llevan `TMPDIR="$PWD/tmp_codex"` y tope externo de 294 s con 4 s de gracia. Cada orden usa su cola de proyecto. El sufijo C1 indica una ejecución intermedia, C2 la posterior a la última corrección.

| Orden o grupo de lecturas | rc y resultado |
|---|---|
| `git rev-parse --short HEAD`, `git rev-parse --verify 1081819`, `git log -1 --oneline`, `git status --short`, `git diff --cached --name-status`, `git diff --name-status`, `git diff --exit-code 1081819 HEAD -- src tests package.json` | 0 cada una. Sin cambios locales iniciales fuera del índice. |
| `git diff --cached --binary \| shasum -a 256` y `shasum -a 256` del codex.diff de B en el principal | 0 ambas, misma huella. |
| `pjm brief`, `pjm search "F2-REFERENCIAS"`, `pjm precheck src/comprobador/referencias.ts` desde el principal | 0 las tres. |
| `rg -ni 'F2-REFERENCIAS\|referencias explícitas' docs/`, consultas locales con rg, sed, grep, head, tail, cat, cp, wc y diff | 0 las lecturas relevantes. La consulta inicial de RESULTADO.md dio 1 porque aún no existía. |
| `node -v`, `pnpm -v`, comprobación del destino de .env.example sin imprimir credenciales, `docker ps` y consultas de pg_database | 0. Node 24.22.2, pnpm 12.8.1. El sandbox denegó ps al consultar procesos de la cola (1). Se esperó a la propia cola. |
| `sh "$S/sonda.txt"` con S=tmp_codex/salidas, transcripción de REVISION.md de B, líneas 47–74 | 0 antes y después, es observación. Ver sonda-rojo.txt y sonda-final.txt. |
| `node --import tsx -` con aserciones sintéticas de atribución, extensiones y fecha, sin caché | 1 en cada rojo y 0 en cada repetición final. Ver controlC-rojo.txt, extra-rojo.txt, fechas-rojo.txt, control-final.txt, extra-final.txt y fechas-verde.txt. Sondas exploratorias sin aserciones 0. |
| Ediciones locales con Python, sed, mv, cat y apply_patch | 0. |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts` | 1 sobre B, 50 fallos y 193 aciertos. 0 con 255/255. 1 al añadir el control de fecha, 1 fallo y 255 aciertos. 0 final con 256/256 en 3 archivos y ninguna omitida. Ver rojo.txt, verdeC1.txt, rojoC2.txt y verdeC2.txt. |
| `pnpm verificar --sin-mutantes` | C1 rc 0 con 1913 aciertos y 4 omisiones. C2 rc 1 con 1914 aciertos, 4 omisiones y fallo de suite en el afterAll de tests/expediente/adaptadores/claves-postgres.db.test.ts:60 (10000 ms). Repetición C3 rc 0 con 81 archivos, 1914 aciertos, 4 omitidas de 1918. No se cambiaron controles ni tiempos. El resumen no enumera las omitidas. |
| `pnpm typecheck`, `pnpm lint`, `pnpm test:cobertura`, `pnpm duplicados` dentro de la verificación final C3 | 0 cada una. Cobertura de referencias.ts del 99,5 % en sentencias, 99,38 % en ramas y 100 % en funciones y líneas. Dos coincidencias de duplicación en otros módulos. |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts` | C1 rc 124 con 482/578 procesados de la versión intermedia. C2 rc 124 con 328/597 de la versión final. Límites externos de duración, sin puntuación válida de estas ejecuciones. |
| Comprobaciones de la cola y del catálogo con `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` y psql sobre postgres | 0. La advertencia nice(5) al iniciar la vigilancia no impidió ejecutar ni consultar. Los PID 86023 y 17484 ya no existían (ESRCH) y sus bases identificadas en el muestreo tenían cero conexiones. DROP DATABASE individual sin FORCE y relectura, rc 0 cada vez. |

### Aislamiento

Se verificó la guarda de herramientas/lib/postgres.mjs y el mapeo del servicio db de Docker a 127.0.0.1:5433. Sin conexión a la base de trabajo. Los registros `*-inicio.txt`, `*-durante.txt` y `*-fin.txt` permiten distinguir temporales solapadas en el tiempo. Los nombres `verif_` del producto contienen los PID 85462, 93553 y 46169. Los tres se retiraron al salir del verificador. El catálogo de `verif_` volvió a cero tras productoC3. Los intentos de mutación C1 y C2 interrumpidos por el tope no pasaron por el cierre normal. Se eliminaron exclusivamente sus bases propias y se comprobó su ausencia en `limpieza-C1.txt` y `limpieza-C2.txt`.
