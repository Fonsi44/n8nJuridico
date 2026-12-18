# G-MFA-UI-RECUPERACIONF — Cubrir las confirmaciones con clave y los montajes transitorios

Complejidad: muy alta (autenticación y vigencia de operaciones asíncronas)
Carril: E
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Plan 3, docs/superpowers/plans/2026-12-12-motor-expedientes.md:82–112 y docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240–245. Lee D7, D27 y D35, docs/conocimiento/paginas/trampas-encargos.md y ENCARGO.md del recibo docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/. D agotó el plazo durante la primera mutación, sin RESULTADO. D32 devuelve por aceptación incompleta y dos P3 de cobertura de SegundoFactor. E y F son independientes. G recoge el recorrido tras F. Ninguna entrega parcial cierra #0130 ni #0131. No cambies servidor, reloj, QR, controles ni recorridos.

Crea al empezar `tmp_codex/RESULTADO.md` con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Actualízalo antes y después de cada prueba costosa. Comprueba con `shasum -a 256 docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff` la huella eeeb723340850aba826784e5eec52e71603a0be4eac862bff2e56bf61e5d6adc. Si falta o difiere algún insumo, documenta el bloqueo sin forzar ni tocar otros árboles.

## Lo que hay que hacer

1. Coordinación habrá dejado aplicados en tu árbol nuevo solo los dos archivos de D, sin commit. Antes de editar ejecuta `git diff HEAD --numstat` y `git hash-object web/componentes/cuenta/SegundoFactor.tsx web/pruebas/cuenta-mfa-ui.test.tsx`. Exige +541 −100 y +1809 −177 y los blobs e561965556228a3ae5a8832a65facaa8c261ffec y bea69bc2d63cfc91d339b0880e409ff6d00eca8b respectivamente. No apliques D ni C. Conserva el componente exacto hasta la entrega. Solo cambia la prueba para los dos P3 siguientes.
2. Guarda la entrada cotejada con `mkdir -p tmp_codex/salidas && cp web/pruebas/cuenta-mfa-ui.test.tsx tmp_codex/salidas/base-d.tsx`. Coteja la prueba acumulada por secciones de D, 1–621 adaptación, 622–1183 flujos, 1184–1633 vías y respuestas, 1634–2161 limpieza y pausas. Conserva todos los casos y controles de D, incluidos incertidumbre, 401 en frío y diálogos.
3. En 1947–1989 cubre todas las vías de 1186–1194 frente a 400, 401, 403 y 429 directos con Activity y Suspense, en pausa y tras volver. Añade 0 (alta) y 2 (confirmación de reinscripción). En ambas confirma por igualdad booleana la única clave manual legítima conservada, sin lote. En el resto sigue exigiendo ausencia de code y ol. Comprueba el aviso, foco, campo vacío editable, cero lectura o continuación indebida, segunda pausa y reintento deliberado con señal nueva. No imprimas el valor.
4. En 2084–2145 amplía el control de 1869–1895 para detectar también campos y avisos efímeros. Observa desde antes de invalidar hasta después de las reconexiones en un contenedor estable. Cuenta inserciones directas y anidadas incluso si el nodo ya fue retirado. Procesa tanto entregas asíncronas como registros pendientes, desconecta al terminar y evita conservar nodos o texto. Distingue contenido ya oculto, retiradas y una apertura distinta legítima. Mantén toda la matriz de invalidación, incluyendo pérdida y reposición de open en la misma tarea, pagehide, sustitución y desmontaje donde proceda, antes de resolver y tras resolver en pausa. Exige cero reposiciones de la apertura caducada aun al repetir el ciclo.
5. Guarda solo el incremento con `git diff --no-index -- tmp_codex/salidas/base-d.tsx web/pruebas/cuenta-mfa-ui.test.tsx > tmp_codex/salidas/incremento-f.diff` (1 esperado por diferencias). Revisa ese diff, menos de mil líneas. Anota sus cifras y hashes finales, comprueba el blob inalterado de SegundoFactor y entrega los dos archivos acumulados. Los auxiliares quedan en salidas.

## Comprobación previa

El cotejo de D confirma selección 1,3,4,5,6 y aserción de cero code incompatible con 0 y 2. La matriz final deja pasar una inserción y retirada entre observaciones. Son lagunas de prueba. Primero incorpora las vías con el oráculo actual y acredita el rojo por la clave legítima. Para el segundo caso prueba el detector con inserción y retirada en la misma tarea de campo y aviso, directos y anidados, y retirada sola como control. Acredita que el control de estado final falla al intentar detectar esas altas. Registra rojos y verdes sin volcar el árbol ni introducir defectos en producción.

## Archivos que puedes tocar

- `web/componentes/cuenta/SegundoFactor.tsx`
- `web/pruebas/cuenta-mfa-ui.test.tsx`
- `tmp_codex/RESULTADO.md`

## Tests

Desde la raíz, en serie. Antepón `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0` a cada orden Node. Git usa el repositorio real. Cola común incluso en reintentos. Sin puertos ni navegador. Usa únicamente datos sintéticos. Desactiva los volcados de DOM en errores y evita guardar o imprimir secretos, trazas o capturas.

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx`
- `node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx`
- `git diff HEAD --check`

## Aceptación

Focal final verde, informe de la única fuente solicitada con source idéntico a los bytes finales y ≥ 85 % de mutación sin contar agotados como eliminados. Deja explícitas las puertas pendientes de coordinación, suite completa, tipos, lint, build, listas y navegador por entrega aplicable y en conjunto. Registra cualquier vencimiento o insuficiencia sin relajar controles ni declarar verde lo pendiente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
