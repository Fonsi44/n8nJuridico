# P2-PLANES · Cálculo interno

Base local 3a73ca5c54dcba1215f1fb11467eec6ed9cc94d2, 14 de diciembre de 2026. Sin commit.

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables. Revisé encargo-codex y descarté su flujo porque se reserva al coordinador.
- superpowers:test-driven-development para escribir las pruebas y observar los fallos de aserción antes de implementar las reglas.
- superpowers:verification-before-completion para cotejar las pruebas, las sondas, la fuente del informe y los esquemas antes del cierre.

## Bloqueado

Nada para el cálculo local. La oferta, tratamiento, calidad, apertura y condiciones de cobro siguen pendientes del propietario. Plus espera pilotos y la anualidad espera verificar renovaciones.

## Cambiado

- web/lib/cuenta/planes.ts — única función exportada calcularPlan, validación estricta, importes netos, capacidad compartida y periodo civil.
- web/pruebas/cuenta-planes.test.ts — 32 casos síncronos con tablas independientes, objetos completos, rechazos, independencia de llamadas y publicación cerrada.
- tmp_codex/RESULTADO.md — recibo y referencias a las evidencias locales en tmp_codex/salidas/.

## Encontrado

- §9, líneas 264–268. Los importes mensuales son 3900 céntimos para Profesional y 7900 por dos plazas más 2900 por cada adicional hasta diez. La capacidad parte de una sola definición por plaza. Cada respuesta crea su propio objeto.
- Las fechas ISO civiles validadas se comparan por orden de cadena. Temporal suma 14 días al inicio explícito. Se rechaza un fin de cinco cifras. El almacenamiento de prueba queda en null por falta de cifra aprobada. El piloto de cuatro semanas es independiente.
- La capacidad solo describe la propuesta. No se activa una prueba, plan, saldo, acceso, renovación, conversión ni cargo. Siguen sin decidirse evento de alta, zona de un alta real y prorrateo. Quedan para el coordinador saldo y devoluciones de P2-CUOTAS, publicación aprobada de P3-WEB y P2-PAGO. No se modificaron el catálogo ni la cuota diaria.
- Rojo con firma mínima que devolvía null, 23 fallos de aserción y 9 pases. Profesional, los nueve tamaños de Despacho y los diez casos de periodo esperaban objetos completos y recibieron null. Las tres comprobaciones de independencia recibieron undefined en ambas llamadas. Véase rojo.txt.
- Verde focal 32/32, control de cuota y método junto al cálculo 39/39 en tres archivos, suite web 823/823 en 62 archivos, cero omitidas. Tipos, lint y build correctos. Sin ampliar tiempos de pruebas.
- La prueba de publicación restauró WEB_PRECIOS en finally para ausente, 0 y 1. Sondas del encargo, en el orden de sus resultados originales

{ aprobados: 0, visibles: false, hay: true }
calculadora local conforme
2028-02-20 2028-03-05 true
2027-03-20 2027-04-03 true
2027-10-25 2027-11-08 true
2026-12-24 2027-01-07 true
2027-02-29 invalida
9999-12-18 +010000-01-01 false
9999-12-17 9999-12-31 true

### Mutación y limpieza

Un intento, sin informe anterior. Stryker ejecutó 32 pruebas y generó 52 mutantes. La única fuente incluida coincide byte a byte con la final. Tamaños en bytes y fechas UTC

web/reports/mutation/mutation.json 66546 2026-12-14T12:11:20.919Z
tmp_codex/salidas/mutation-1.json 66546 2026-12-14T12:11:20.919Z
[Object: null prototype] { 'lib/cuenta/planes.ts': 100 }
Fuente idéntica 2568
{"Killed":25,"Survived":0,"NoCoverage":0,"Timeout":0,"RuntimeError":2,"CompileError":25,"Ignored":0}
100 92.5925925925926

Stryker y la herramienta del repositorio dan 100 %. Killed / (Killed + Survived + NoCoverage) × 100 = 25/25 × 100 = 100 %. Al sumar Timeout y RuntimeError solo al denominador quedan 25/27 × 100 = 92,59 %, superior al 85 %. Sin supervivientes ni agotados. Los RuntimeError son los mutantes 0 (línea 6, discriminante vacío) y 4 (línea 8, objeto vacío). Zod informa Invalid discriminated union option en los índices 0 y 1. No se acreditan como eliminados ni estos dos ni los 25 CompileError.

Postgres web tenía 52 esquemas web_prueba_ antes y los mismos 52 al terminar. Listados ordenados idénticos, sin esquemas nuevos persistentes. Se respetaron los preexistentes. La suite usa prepararEsquema y su limpieza en web/pruebas/aislamiento.ts. El test nuevo no usa base.

### Huellas SHA-256

718f753b80397f4c7a3e3b70af86f62eb59d4110cd68f0e749a3da250322a354  web/lib/cuenta/planes.ts
5e95ebf92050dd2b4a24e2f248f91f33645f4d97dc3521b6691aa27202207f0f  web/pruebas/cuenta-planes.test.ts
02328a066f0d7ad79a3a7623149f7b0e2d7f7167759978f667e02ac366aafb74  web/config/planes.ts
01fa6c90a722ff3598d44071cf6fbd9e3b62adf5db59b0d0a5a3f39ef3d64b4b  web/reports/mutation/mutation.json
01fa6c90a722ff3598d44071cf6fbd9e3b62adf5db59b0d0a5a3f39ef3d64b4b  /Users/fonsi/Documents/n8nJuridico-trabajo/calculo-planes/tmp_codex/salidas/mutation-1.json
1e0b7f47750e28293ab6b9cfdb4a0ef52f7e700b9f37f26f9ea8ae7168a62e19  /Users/fonsi/Documents/n8nJuridico-trabajo/calculo-planes/tmp_codex/salidas/antes.txt
1e0b7f47750e28293ab6b9cfdb4a0ef52f7e700b9f37f26f9ea8ae7168a62e19  /Users/fonsi/Documents/n8nJuridico-trabajo/calculo-planes/tmp_codex/salidas/despues.txt

## Órdenes ejecutadas

Desde la raíz, TMPDIR="$PWD/tmp_codex". Salidas en tmp_codex/salidas/<nombre>.txt. Tiempos de pared en segundos enteros, con timeout -k 4 282 para las órdenes del ejecutor. Consultas de esquemas de solo lectura antes y después.

antes rc=0 0s docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c psql -XAtq -U "$POSTGRES_USER" -d web -c "select nspname from pg_namespace where nspname ~ \$\$^web_prueba_\$\$ order by 1"
rojo rc=1 2s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-planes.test.ts
verde rc=0 1s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-planes.test.ts
control rc=0 3s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-planes.test.ts pruebas/cuota.test.ts pruebas/publica-metodo.test.tsx
tipos rc=0 3s pnpm -C web typecheck
lint rc=0 4s pnpm -C web lint
build rc=0 7s node herramientas/pesado.mjs ejecutar -- pnpm -C web build
suite rc=0 48s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
mutar1 rc=0 34s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/planes.ts
despues rc=0 0s docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c psql -XAtq -U "$POSTGRES_USER" -d web -c "select nspname from pg_namespace where nspname ~ \$\$^web_prueba_\$\$ order by 1"

- pwd, git status --short, git rev-parse HEAD, node -v y pnpm -v, rc 0. Node v24.22.2 y pnpm 12.8.1. Lecturas locales con cat, head, grep, sed y rg de reglas, skills, mapa, guía Next/Vitest, decisiones, trampas, planes, contratos, configuración y aislamiento. Las búsquedas sin coincidencia de cabeceras D y del glob del recibo dieron rc 1. Se leyeron las filas D2, D3, D7, D22, D27 y D35 y se usó el encargo recibido. La búsqueda inicial del nombre de AGENTS con glob omitió el fichero oculto, corregida con head del fichero exacto.
- Desde /Users/fonsi/Documents/n8nJuridico, pjm brief brief rc 2 por argumento repetido, pjm brief rc 0. pjm search "P2-PLANES" rc 0, ahora consta la revisión previa. pjm search "prueba profesional" rc 0 sin coincidencias. pjm precheck sobre cada ruta nueva y web/config/planes.ts rc 0 en las tres, sin avisos.
- rg -n 'calcularPlan\b|centimosMesSinImpuestos\b|finExclusivo\b|despacho_plus|articulosVigilados\b' web/config web/lib/cuenta rc 1 antes de implementar, sin coincidencias. pg_isready rc 2 en el socket por defecto. Se consultó el servicio db del proyecto mediante docker-compose, rc 0. ls del informe previo rc 1 por ausencia.
- Escritura de pruebas, firma mínima e implementación con cat y ajuste del tipo con sed y mv, rc 0. La copia transitoria de sed se trasladó a salidas/borrador.txt.
- (cd web && env -i PATH="$PATH" node --input-type=module) con el cuerpo de la segunda sonda, rc 0. env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent WEB_PRECIOS=1 node --import tsx --input-type=module con el cuerpo de la primera, rc 0. Ambas por debajo de un segundo.
- cp -p del JSON, ls -lT, node --input-type=module con extraerPuntuaciones y recuento por estado, node -e para statusReason, cmp y comm de esquemas, shasum -a 256, git diff --exit-code -- web/config/planes.ts web/pruebas/cuota.test.ts, git diff --check y git status --short, rc 0. Solo las dos altas previstas en Git.

Siguiente paso: auditar e integrar el cálculo interno manteniendo cerradas la publicación y la activación.
