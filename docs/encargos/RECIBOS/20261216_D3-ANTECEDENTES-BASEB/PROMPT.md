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

# D3-ANTECEDENTES-BASEB — Conservar el contrato y comprobar el orden de los avisos

Complejidad: alta (D24, firma de revisión y tratamiento de información protegida)
Carril: C
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara la entrega D3-ANTECEDENTES-BASE del Plan 6. Lee `docs/encargos/RECIBOS/20261216_D3-ANTECEDENTES-BASE/ENCARGO.md` como contrato funcional, y su REVISION.md. Rigen exclusivamente los archivos y órdenes de B. La revisión de la primera entrega señala P2 por terminación 143 sin RESULTADO y P3 por falta de contraste de dos coincidencias distintas. Esta fase solo valida y protege datos sintéticos en memoria. Sigue pendiente D3-ANTECEDENTES. Sin expedientes reales, cambios jurídicos, interfaz, persistencia, controles ni migraciones.

## Lo que hay que hacer

1. Desde la primera orden usa `export pnpm_config_offline=true`, solo el almacén local acreditado del repositorio principal, sin copiar cachés de árboles hermanos, y lock congelado. Si falta caché, deja constancia en Bloqueado sin intentar descargas. Mantén la cola común en todos los reintentos. Antes de aplicar nada crea `tmp_codex/RESULTADO.md` con Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Deja cada comprobación como pendiente hasta verificarla. Antes y después de cada orden registra inicio, estado, retorno y evidencia resumida. Si vence el tiempo conserva lo observado y marca lo que falta. No incluyas datos, claves, firmas ni volcados de errores sensibles.
2. Trabaja únicamente en el árbol nuevo con el recibo registrado en main. No cierres, modifiques ni leas árboles hermanos. Verifica desde la raíz `parche=docs/encargos/RECIBOS/20261216_D3-ANTECEDENTES-BASE/codex.diff` y `shasum -a 256 "$parche"` igual a `bb3118b3f5e4f71b935a835f287e4ec549d802ed4e86cc35f1e1223182aac2b1`. Conserva las cuatro altas íntegras. Las dos rutas de prueba originales siguen ocupadas. Sustituye solo las cabeceras en memoria sin crear copias ni cambiar el recibo. Ante cualquier fallo para y documenta el bloqueo.

```sh
parche=docs/encargos/RECIBOS/20261216_D3-ANTECEDENTES-BASE/codex.diff
parche_antecedentes() {
  sed -E '/^(diff --git |\+\+\+ b\/)/s#web/pruebas/clientes-(datos|proteccion)-antecedente.test.ts#web/pruebas/antecedente-\1.test.ts#g' "$parche"
}
parche_antecedentes | git apply --check -
aplicar_fase_antecedentes() {
  parche_antecedentes | git apply --include="web/lib/clientes/$1-antecedente.ts" --include="web/pruebas/antecedente-$1.test.ts" -
}
aplicar_fase_antecedentes datos
git hash-object web/lib/clientes/datos-antecedente.ts web/pruebas/antecedente-datos.test.ts
```

3. Fase de datos. Antes de editar exige `d45763a61cdf29fb5e043f393e97f20154d3c077` y `b432d4f949c175a0e12ed30527ba327164e755ed`, en ese orden. Conserva también íntegra la prueba de datos. REVISION.md acredita 71/72 sin agotados. Ejecuta la focal de datos y su mutación. Registra el resultado y conserva todo lo incorporado.

4. Fase de protección en el mismo árbol. Con la misma función ejecuta `aplicar_fase_antecedentes proteccion` y `git hash-object web/lib/clientes/proteccion-antecedente.ts web/pruebas/antecedente-proteccion.test.ts`. Antes de editar exige `751cb22aad7ca2192bcc3dd5aa923eecd8e3759d` y `a93c5a59b0e0f0fa8acbd7830e9023148fca9d26`, en ese orden. Conserva los dos blobs de producto y todas las pruebas existentes sin duplicarlas. Ejecuta las demás órdenes sobre el acumulado, sin repetir la mutación de datos si no ha cambiado su fase.

5. En la prueba de protección añade un caso independiente con `const v = varias()` una sola vez. Mantén idénticas las dos filas, sus sobres, orden, permisos y resto de contexto. Usa `const b = { ...aviso, abogado: "Otra Letrada" }` y `comprobarCambios({ ...v, coincidencias: [aviso, b] }, [{ coincidencias: [b, aviso] }])`. El helper comprueba igualdad con el oráculo independiente en ambos órdenes y desigualdad entre firmas. Conserva el caso con avisos idénticos y el de cambio de orden de claves. No ordenes entradas ni alteres el oráculo. La medición previa de 83/83 sin agotados en REVISION.md no cubre por sí sola la inversión indicada.

## Comprobación previa

En 9fbfed34 el parche con esas cabeceras superó git apply --check. Las 1039 altas son previas según git apply --stat. En una sonda TypeScript en memoria con las fuentes del recibo y aserciones booleanas, los diez casos antiguos de protección pasaron incluso sustituyendo únicamente el último argumento del arreglo firmado en firmarRevision por `[...coincidencias].reverse()` y, por separado, por `[...coincidencias].sort((a,b)=>a.abogado.localeCompare(b.abogado))`. El caso nuevo dio AssertionError con cada variante y verde con el original. Es un rojo de cobertura, sin fallo probado del producto. Para el P2 basta constatar la ausencia del informe en el recibo y la salida 143 en META.json, sin provocar otro vencimiento.

## Archivos que puedes tocar

- `web/lib/clientes/datos-antecedente.ts`
- `web/lib/clientes/proteccion-antecedente.ts`
- `web/pruebas/antecedente-datos.test.ts`
- `web/pruebas/antecedente-proteccion.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Desde la raíz, máximo cinco minutos por orden. Reproduce el rojo de orden con la inversión temporal indicada solo en la fuente propia y la focal de protección. Retírala inmediatamente aun si falla la orden, comprueba el blob y repite en verde. No cambies configuración ni rebajes umbrales. Las focales no abren conexiones. La suite general mantiene Postgres real en los esquemas aislados de prueba del proyecto. Sin datos reales, servidor, instalaciones ni descargas.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-datos.test.ts`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-proteccion.test.ts`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/clientes/datos-antecedente.ts`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/clientes/proteccion-antecedente.ts`

## Aceptación

Entrega acumulada con ambos contratos intactos, pruebas únicas, oráculos en ambos sentidos y RESULTADO presente desde el inicio. Todas las órdenes finales a cero. Registra antes de la siguiente mutación los conteos de cada fuente, mínimo 85 % por fuente puntuable excluyendo agotados según D27 y regla 8g del encargo original. Un informe vacío, incompleto o vencido no acredita la puerta. Si una orden vence deja el pendiente explícito para coordinación antes de seguir, sin agotar el turno repitiendo el mismo intento. Ante defecto funcional nuevo aporta el rojo y el bloqueo sin ampliar alcance.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
