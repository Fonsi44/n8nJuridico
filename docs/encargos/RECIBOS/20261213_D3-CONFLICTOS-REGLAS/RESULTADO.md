# D3-CONFLICTOS-REGLAS · 13/12/2026 · base 49c2250

## Skills usadas

- superpowers:test-driven-development para exigir el comparador ausente antes de implementarlo.
- superpowers:systematic-debugging para comprobar la causa del rojo y distinguirla de la instalación automática y las esperas de cola.
- superpowers:verification-before-completion para contrastar salidas, códigos y alcance antes del cierre.
- Consultada encargo-codex. Su cabecera la reserva al coordinador y excluye al ejecutor.

## Bloqueado

No se cumplió la condición de ejecución íntegramente sin red. Faltaba web/node_modules y al lanzar la primera prueba dejé habilitada la instalación automática de pnpm. Su registro indica 599 paquetes descargados y añadidos, con almacén local .pnpm-store (salidas/inicial.txt). Las órdenes posteriores llevaron npm_config_offline=true y pnpm_config_offline=true. El comparador y sus casos son puros, sin llamadas externas, BD, interfaz ni datos reales.

## Cambiado

- web/lib/clientes/conflictos.ts — esquema estricto, normalización por campo y aviso acumulado con revisión humana obligatoria.
- web/pruebas/clientes-conflictos.test.ts — tablas sintéticas y pruebas de papeles, validación, privacidad e inmutabilidad.
- tmp_codex/RESULTADO.md — resultados y límites de la comprobación.

## Encontrado

- 16/16 positivos de tabla con estado posible_coincidencia, revisión y motivos exactos en ambos órdenes de antecedentes. 20/20 negativos con revision_necesaria, revisión verdadera y motivos vacíos. Además se probó el caso mixto de cliente por separado. Los 7 tests agrupan casos y aserciones. Los porcentajes solo describen esta batería sintética.
- Se reutilizan los cinco papeles de expedientes y la validación de nombre de clientes. Solo la consulta expresa de representante añade ese motivo. Una ficha corresponde a cliente con null para datos ausentes. No se infieren vínculos. La regla de inclusión con dos términos y las formas excluidas son criterios de coordinación sin valor de umbral jurídico. El documento conserva ceros y signos distintos de los separadores pedidos.
- La revisión es siempre obligatoria. Fuera de alcance quedan la recuperación de antecedentes tras la retirada, la autorización de entradas y el registro de la decisión. #0036 y alcance de datos corresponden a coordinación. El propietario tiene pendientes fuentes deontológicas, base jurídica y conservación antes de usar datos reales.

## Órdenes ejecutadas

Desde el worktree con TMPDIR="$PWD/tmp_codex". Salidas extensas en tmp_codex/salidas/. Se indican los códigos de los procesos comprobados.

- 0 — mkdir -p tmp_codex/salidas, git status --short, git rev-parse --short HEAD, git ls-files web y git diff --check. El diff de git no cubre los dos ficheros nuevos sin seguimiento.
- 0 — lecturas con cat, head, tail, sed, grep y rg de reglas, skills, memoria, mapa, trampas, despacho-normas, plan 6, plan de empresa, D7/D27/D35, verificación D0, contratos, registro y configuración de pruebas. Guía de Vitest de Next consultada en el principal y después en el worktree. cmp de los dos web/pnpm-lock.yaml 0.
- 1 — rg -n 'compararIntervinientes|posible_coincidencia' web/lib/clientes antes del cambio. La búsqueda inicial de decisiones como encabezados también dio 1, se localizaron como filas con rg (0).
- 0 cada una — desde /Users/fonsi/Documents/n8nJuridico, pjm brief, pjm search "conflictos" (#0036), pjm precheck web/lib/clientes/conflictos.ts (sin avisos).
- 0 — command -v pnpm, pjm y timeout, node -v, pnpm -v y node herramientas/pesado.mjs estado. ls inicial de node_modules y web/node_modules 1 por ausencia. ps de diagnóstico 1 por permisos. cat web/stryker.conf.json 1 por ruta inexistente, lectura de web/stryker.config.json 0.
- 0 — escritura con cat del primer test, ampliación de tablas y creación del módulo, en ese orden y con rojos previos al módulo.
- 1, 1, 0 — GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts. Ambos rojos por Cannot find module '../lib/clientes/conflictos' (inicial.txt y rojo.txt). Verde con 1 archivo y 7/7 pruebas (verde.txt).
- 0 — pnpm -C web typecheck (tsc --noEmit, tipos.txt).
- 0 — pnpm -C web lint (eslint . --max-warnings 0, lint.txt).
- 1 — grep de espacios al final de línea en ambos archivos nuevos, sin coincidencias.
- 0 — node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/clientes/conflictos.ts' (mutacion.txt). Stryker 96,51 % frente al 85 % exigido, 2 min 48 s. De 117 mutantes, 83 eliminados, 3 supervivientes, 31 con error de compilación excluidos del cálculo y ninguno sin cobertura ni por tiempo agotado.
- 0 — node -e sobre web/reports/mutation/mutation.json para identificar supervivientes. La batería no distingue separar de uno en uno al filtrar vacíos, invertir el desempate de tamaños iguales ni pasar documentos a minúsculas en vez de mayúsculas. No se acredita cobertura de todas las variantes Unicode.
- 0 — escritura del recibo, comprobación de apartados y git status --short final. Sin commit.

Siguiente paso: coordinación debe auditar el cambio, repetir la verificación con dependencias ya disponibles y red deshabilitada, y resolver #0036 antes de la integración con antecedentes.
