# F0-LECTORE · Exigir que la clonación produzca un registro ordinario

Complejidad: alta (validación de hechos del chat)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulada de F0-LECTORD, P2 de D32 sobre #0239. Mantén #0240 y #0246. El índice contiene el diff íntegro de D. Lee tmp_codex/mesa/coordinador/regla-hechos.md. Coordinación verificó en Node 24.22.2 los tres clones nativos y el control vm, y cotejó el contrato de hechos en docs/evidencia/2026-12-15-baterias-recuperacion.md y pjm search "hechos". Plan 5:48-62, regla-hechos.md de coordinación y dictamen tmp_codex/mesa/coordinador/F0-LECTORD.d32.md. La revisión afecta a eval/referencias.ts:344-391 de D. El clon puede conservar estado nativo aunque el original ya no tenga prototipo.

## Lo que hay que hacer

1. Empieza por tests/eval/referencias.test.ts:300-357. Reutiliza cotejarMapas con 0, 1 y 2 capas ordinarias acabadas en null para cada fábrica de la comprobación previa. Exige rechazo seguro según el lado, cero lecturas del lector, individual y lote, referencia, regla y ambas. Añade controles válidos locales y de node:vm, vacíos y con profesion propia «C», con prototipo nulo o herencia ordinaria. Conserva cero trampas, incluidas las cadenas Proxy regeneradas, cíclicas y con excepción.
2. En copiarHechos, tras todas las guardas de D y dentro del try, exige que Object.getPrototypeOf(structuredClone(mapa)) coincida por identidad con Object.getPrototypeOf(structuredClone({})) del mismo entorno. Ante discrepancia o excepción devuelve undefined. No dependas del Object.prototype del contexto llamante ni del nombre del constructor. No amplíes una lista de marcas caso por caso. Clona el mapa una sola vez. No vuelvas a consultar propiedades del original. Solo la instantánea de descriptores aporta valores al cotejo. Conserva las guardas de esMapaDeHechos, el rechazo de accesorios y __proto__, el diagnóstico fijo y el límite documentado sobre clases privadas indistinguibles.

## Comprobación previa

Ejecuté por tsx validarReferencia y validarLote de D con las entradas sintéticas de tests/eval/referencias.test.ts:8-55, sustituyendo únicamente vi.fn por la identidad fuera de Vitest. Tras Object.setPrototypeOf con las tres profundidades indicadas, cada fábrica pasó indebidamente como hechos vacíos en 18/18 combinaciones (3 profundidades × 3 lados × 2 vías). Ninguna produjo el prototipo del clon ordinario. El control runInNewContext('Object.create(null)') pasó 18/18 y sí produjo ese prototipo.

- new WebAssembly.Module(Uint8Array.of(0,97,115,109,1,0,0,0))
- new WebAssembly.Memory({initial:1,maximum:1,shared:true})
- createSecretKey(Buffer.alloc(16)) de node:crypto, solo bytes sintéticos a cero.

## Archivos que puedes tocar

- eval/referencias.ts
- tests/eval/referencias.test.ts

## Tests

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para examinarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y seis tramos completos desde el inicio. Ajusta 1–82, 83–162, 163–191, 192–244, 245–300 y 301–392 (final de D) a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Cero aceptaciones de los tres nativos, controles ordinarios verdes y cero trampas. Mantén las pruebas acumuladas, el ajuste de #0246 y el oráculo de D. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. Sin datos privados, red ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
