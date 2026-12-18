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

# D1-PLANTILLASF — Posición de las citas y conservación del borrador rechazado

Complejidad: alta (D24, autorización por expediente, interfaz y persistencia real)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara #0171 (Plan 6 fase 1) tras E, antes de C reservada para folios. Lee docs/conocimiento/paginas/trampas-encargos.md, la guía instalada de Route Handlers de Next y ENCARGO.md, RESULTADO.md y REVISION.md de docs/encargos/RECIBOS/20261216_D1-PLANTILLASE. La revisión de coordinación acredita sin agotados Redactor 60/75, Hoja 41/48, escrito 63/72 y rutas de borrador y escrito 16/16 y 5/5. Con 75 puntuables hacen falta 64 en Redactor para D27. El P3 afecta a la observación de la fila en los rechazos.

## Lo que hay que hacer

1. Desde la primera orden usa `export pnpm_config_offline=true`, solo el almacén local acreditado del repositorio principal, sin copiar cachés de árboles hermanos, y lock congelado. Si falta caché, deja constancia en Bloqueado sin intentar descargas. Mantén la cola común en todos los reintentos. Antes de aplicar nada crea `tmp_codex/RESULTADO.md` con Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Actualiza antes y después de cada puerta con estado, retorno y pendientes. En árbol propio nuevo tras registrar E en main, comprueba `shasum -a 256 docs/encargos/RECIBOS/20261216_D1-PLANTILLASE/codex.diff` igual a `621ff2f76737552d4b5dd69e0c99c876feecff978d8b717bd48b842fd7e6a3ee`. El nombre anterior sigue ocupado. Remapea solo las cabeceras de esa alta. No toques el recibo ni otros árboles. Ante discrepancia para y documenta el bloqueo.

```sh
parche_cursor() {
  sed '/^diff --git /s|web/pruebas/redactor-version-huella.test.tsx|web/pruebas/redactor-cursor-fila.test.tsx|g; /^+++ b\//s|web/pruebas/redactor-version-huella.test.tsx|web/pruebas/redactor-cursor-fila.test.tsx|' docs/encargos/RECIBOS/20261216_D1-PLANTILLASE/codex.diff
}
parche_cursor | git apply --check - && parche_cursor | git apply -
git hash-object 'web/lib/redaccion/escrito.ts' 'web/componentes/redaccion/Redactor.tsx' 'web/componentes/redaccion/Hoja.tsx' 'web/pruebas/redactor-cursor-fila.test.tsx' 'web/app/api/expedientes/[id]/borrador/route.ts' 'web/app/api/expedientes/[id]/escrito/route.ts'
```

Antes de editar exige estos blobs en orden.

```
b96c707e84471c7e356d38512e8af4b56036ab66
b34fb81d953595ef06d899acf53e3262d7d44ee1
8167db40239649d155c5c20ec9bb02e78b329b2e
3cb93655a5a231daafecd0c730f81597b5ee12b7
402836d88629bc6c366240c75c65c92ad3522c9f
847a1cd7cc240b26cc8f5fba5f1173bc1c058df7
```

2. Entrega el acumulado con cambios adicionales solo en la prueba. Conserva las cinco fuentes byte a byte. Mantén GET, PUT y POST reales, estado histórico, retirada, límites y acceso ajeno 404. Registra el esquema propio aislado antes de probar, asegura limpieza en finally y acredita su ausencia en pg_namespace. Sin esquemas ajenos, APIs de pago ni conexiones externas. Usa solo datos sintéticos.
3. Ejecuta este corpus con la interfaz y la persistencia reales. Mantén las pruebas de E sin duplicarlas. Elige dos identificadores válidos distintos con los formatos de citaDePrueba y conserva la selección al observar la siguiente acción.

- Informe vacío, dos citas sintéticas X e Y con identificadores y literales distintos. Verificar destino Análisis. En escritorio con ancho positivo del panel, pulsar Añadir cita en Antecedentes sin enfocar antes su campo. Exigir foco del panel y destino Antecedentes. Insertar desde la biblioteca y verificar el apartado por el texto y las notas. Aísla el cambio de apartado y abrir de Hoja:83,89. Restaurar el descriptor de ancho.
- Desde un estado fresco en Análisis, texto AB y cursor cero, insertar X e inmediatamente Y desde la biblioteca, sin volver a elegir apartado ni enfocar. Retener temporalmente los callbacks de requestAnimationFrame de enfocar y observar antes del foco los tres tramos vacío, vacío, AB y notas X,Y por literal. Después vaciar los callbacks dentro de act y restaurar en finally. Cubre cambio de tramo sin alterar apartado ni posición y Redactor:155. Para quitar, cursor inicial en otro apartado, retirar la cita de A|B y volver a insertar antes del foco. Exigir A|B en el apartado de la retirada y el otro intacto (161).
- Cambiar solo posición introduciendo AB con selectionEnd=1, sin select, blur ni otra preparación. Insertar desde la biblioteca y comprobar A|B (Hoja:79). Confirmar eliminación con destino distinto de Análisis y comprobar retorno a Análisis, incluso si hay conflicto y se conserva el texto (95,205). No espiar setters ni contar renderizados. No forzar clics sobre botones desactivados ni cambiar el producto para matar mutantes de identidad o dependencias.
- Postgres real en el esquema de E. Las migraciones 005 y 017 y leerBorrador muestran por qué comparar la vista omite columnas. Leer con transaccion una sola fila parametrizada por expediente_id y cuenta_id antes y después de cada rechazo. Usar SELECT to_jsonb(b) AS fila FROM borradores b WHERE expediente_id=$1 AND cuenta_id=$2 para incluir actualizado con precisión, escrito, versión, ambos identificadores, docx_cifrado y huella_vista. Comparar profundamente en memoria con isDeepStrictEqual y exigir solo el booleano para no volcar bytes. Conservar también comparación de vista, estado, mensaje y contadores de motor.
- Mantener casos independientes de versión antigua con huella vigente (cero cálculos), versión vigente con un dígito hexadecimal cambiado (uno) y éxito (uno). Tras éxito exigir documento no vacío y huella vigente en la fila. Repetir ambos rechazos sobre esa fila poblada con contadores relativos sin perder el único revisar ni llamar a confirmar. Control negativo en memoria cambiando solo uno de los dos campos omitidos, sin escribir basura en PG. No simular huellaVista ni alterar la autorización ajena.

## Comprobación previa

En 9fbfed34 el parche remapeado pasa git apply --check. En memoria sustituí en la comparación de Redactor.tsx:131-133 las expresiones de mesa16-redactor.json. Desde (1,0,0), pasar a (0,0,0) conservó erróneamente el anterior en 42,43,44,45. Pasar a (1,1,0) lo conservó en 42,43,46,47. Con insertar de escrito.ts:105 y texto AB, insertar X en (0,0,0) y después Y en (0,1,0) dio X,Y. Reutilizar el primero dio Y,X. Es una sonda de lógica. En E:564 leerBorrador solo proyecta version y escrito de la tabla. Cambiar solo el documento persistido escapa a esa comparación.

## Archivos que puedes tocar

- `web/lib/redaccion/escrito.ts`
- `web/componentes/redaccion/Redactor.tsx`
- `web/componentes/redaccion/Hoja.tsx`
- `web/pruebas/redactor-cursor-fila.test.tsx`
- `web/app/api/expedientes/[id]/borrador/route.ts`
- `web/app/api/expedientes/[id]/escrito/route.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Para acreditar el rojo, tras añadir los casos ejecuta la focal aislando primero la omisión de la igualdad de apartado y luego la de tramo en Redactor:131-132, una por vez, sustituyendo solo la comparación elegida por true. Restaura la expresión inmediatamente después de cada sonda incluso si falla, verifica el blob de Redactor y repite en verde. Para la fila usa las copias alteradas en memoria. Nunca dejes mutantes en la entrega. Prioriza la mutación de Redactor al acabar la focal verde.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-cursor-fila.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'lib/redaccion/escrito.ts'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/redaccion/Redactor.tsx'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/redaccion/Hoja.tsx'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'app/api/expedientes/*/borrador/route.ts'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'app/api/expedientes/*/escrito/route.ts'`
- `git diff HEAD --check`

En serie desde la raíz. Limita cada orden de pruebas a 280 segundos con `timeout -k 8 280 env N8N_LIVE=0` delante. Mantén la cola común en reintentos. Conserva cada informe por separado en tmp_codex/salidas antes de la orden siguiente. No repitas el lote agrupado de D.

## Aceptación

Rojo y verde observados con configuración versionada, tres casos aislados, focal y suite, tipos, lint y build verdes, limpieza acreditada. Por fuente coteja ruta exacta y source con los bytes finales, exige al menos 85 % sin contar agotados como eliminados. Anota cifras, códigos y pendientes por puerta antes de seguir. Si vence una comprobación, márcala en Bloqueado.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
