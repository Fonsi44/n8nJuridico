# F4-VERIFICADOR · Diagnóstico privado sintético

Base asignada `11ada24fe61b80847d52342d90cd0432d3b1d4cd`. Incluye `6b3d905`. Sin cambio de rama ni commit.

## Skills usadas

- superpowers:systematic-debugging para localizar las dos pérdidas y reproducirlas antes de editar el producto.
- superpowers:test-driven-development para comprobar el rojo por cero capturas después de los controles y repetir en verde.
- claude-api para revisar la parada y los bloques contra los tipos instalados. Sin SDK directo, clientes reales ni llamadas.
- superpowers:verification-before-completion para contrastar sonda, pruebas, cobertura, fuente de Stryker y limpieza.

## Bloqueado

Ningún bloqueo final. Hubo un bloqueo de cola en nucleo4 (rc 124 antes de ejecutar la comprobación) y se repitió íntegra con otra etiqueta. Sin datos protegidos inspeccionados. La causa histórica queda fuera del alcance.

## Cambiado

- `eval/diagnostico-verificador.ts` ejecuta nueve recorridos cerrados con estado independiente. Solo devuelve el informe privado en memoria.
- `tests/eval/diagnostico-verificador.test.ts` contrasta el informe completo, el orden, la privacidad, las sustituciones de ambas devoluciones, los fallos y el aislamiento entre invocaciones.
- `tmp_codex/RESULTADO.md` recoge el recibo y los recuentos derivados.

## Encontrado

El adaptador concatena los bloques de texto y pierde el motivo de parada en la interfaz de cadena. El limitador rechaza la salida antes de devolverla al verificador. Tanto la sintaxis inválida como la forma incompatible dan null en el analizador. La causa técnica llega íntegra a la proyección pública. Por ello la parada se observa al volver del método efectivo del cliente y el texto al volver del proveedor, antes del limitador. Se comprueban las dos secuencias de etapas por separado. La parada se limita a los dos valores permitidos sin deducirla de los tokens. La clasificación solo se hace tras la abstención prevista. El error externo es fijo y sin causa.

| Categoría sintética | end_turn | max_tokens | Total |
| --- | ---: | ---: | ---: |
| json_invalido | 2 | 1 | 3 |
| esquema_invalido | 3 | 0 | 3 |
| Total | 5 | 1 | 6 |

En ambos pases hubo seis abstenciones técnicas PV con una única proyección sin identificador, dos controles PV sin evidencia y una respuesta PVR auditada. De las seis, dos salidas iguales tuvieron distintas paradas. Cero accesos a red en la sonda. Gasto 0 €. La simulación no mide calidad ni habilita capturas reales.

En los ocho lotes públicos de tres réplicas, con las correcciones A09, hubo 1, 2, 2 y 0 incidencias en los cuatro primeros, sobre dos identificadores. En búsqueda local hubo otras cuatro en 1.260 lanzamientos sobre cuatro identificadores distintos (una en N=10 r2, dos en N=25 r1 y una en N=100 r1). Total de nueve en seis identificadores. Las filas históricas carecen de salida y parada. No se asigna ninguna categoría sintética ni causa a esas incidencias. No se usaron baterías, reserva ciega ni informes históricos en el código nuevo.

#0009 sigue abierta. Para corregir hace falta reproducir la causa en el recorrido del fallo y una revisión independiente. El coordinador debe contrastar antes con F4-PALANCASEB integrada, con revisión independiente de Codex en sustitución de D32 y respetando D7 y D33. Toda medición de pago o ampliación de custodia queda pendiente del propietario.

## Órdenes ejecutadas

Se usaron context-mode y filtros locales para salidas grandes. Antes de las pruebas se fijaron `GITHUB_ACTIONS=false N8N_LIVE=0` y TMPDIR dentro de tmp_codex. Se comprobó la ausencia de ficheros y enlaces .env.local en raíz y web en cada tanda (rc 0). Los comandos con etiqueta usaron el envoltorio indicado con timeout de 280 s y gracia de 8 s, cola incluida, con salidas en `tmp_codex/salidas/<etiqueta>.txt`.

- Lecturas locales con sed, rg, grep y head de instrucciones, skills, documentación citada, tipos, código y configuración, rc 0. Consultas de localización sin coincidencias, rc 1. `git rev-parse HEAD`, `git merge-base --is-ancestor 6b3d905 HEAD`, `git status --short` y `mkdir -p tmp_codex/salidas`, rc 0.
- En el principal, `pjm brief`, `pjm search "verificador_invalido"` (evento evt_44d590790b584513b60a), `pjm precheck eval/diagnostico-verificador.ts`, `pjm precheck tests/eval/diagnostico-verificador.test.ts` y búsqueda documental con rg, rc 0. Ambos precheck sin avisos.
- `sed -n '95,100p;119,120p' docs/evidencia/2026-12-12-brazos.md` y `sed -n '241,244p' docs/evidencia/2026-12-12-busqueda-local.md`, rc 0 cada una.
- Sonda del encargo por `env -i … node --import tsx --input-type=module` con GIT_DIR=/nonexistent, rc 1 antes y 0 después. Proyecciones 1 en ambos pases, capturas 0 → 6, igualdad falsa → verdadera y red 0.
- Ediciones locales por cat con entrada literal, rc 0.
- `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-verificador.test.ts` en rojo, rc 1 por EPERM del contexto al entrar en la cola compartida. Repetida desde la CLI en rojo2, rc 1 por la aserción esperada de 0 frente a 6. En verde, rc 0 con 12 pruebas. Se mantuvo la misma cola y se filtraron los ficheros de salida mediante context-mode.
- `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-verificador.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts tests/salida/arquitectura.test.ts`, focal rc 0 con 374 pruebas y focal2 rc 0 con 376 en 6 archivos.
- `env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, nucleo rc 2 por estrechamiento del tipo de la abstención, nucleo2 rc 1 por complejidad de una prueba, nucleo3 rc 1 por cobertura de funciones del módulo (86,36 %). Se corrigieron y se ejercitaron los métodos del conector. nucleo4 rc 124 en cola. nucleo5 rc 0 con typecheck, lint, cobertura y duplicados. 87 archivos, 1.966 pruebas aprobadas y 4 omitidas de la suite. Módulo con 98,88 % de sentencias, 97,95 % de ramas, 95,45 % de funciones y 98,66 % de líneas. Quedó sin ejecutar el contador de entrada de la línea 121. No se forzó una llamada para cubrirlo.
- `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-verificador.ts`, mutacion rc 0. JSON conservado en `tmp_codex/salidas/mutacion.json`. Después de reforzar dos pruebas de clasificación, misma orden en mutacion2 rc 0, JSON en `tmp_codex/salidas/mutacion2.json`.
- Cotejo por Node de los JSON y del archivo final con los siete estados de extraerPuntuaciones, rc 0. En cada uno, una fuente idéntica y 241 identificadores únicos. SHA-256 de la fuente `a2483a8def1bca05f0871f5dfb17f9b45ce46ea078a7e03651868142817ce394`.
- `node herramientas/pesado.mjs estado`, consultas de agregados con rg, wc, stat y Node, rc 0. La consulta de procesos con ps quedó restringida, se usaron pgrep y lsof por directorio. Consultas de solo lectura al catálogo de postgres del servicio db de Docker Compose, rc 0. En las comprobaciones posteriores por PID de los envoltorios observados quedaron 0 bases verif_ propias, incluidas las tandas finales de pruebas y mutación. Se mantuvo la guarda del envoltorio para 127.0.0.1:5433. No se modificó ninguna base ajena.
- `git diff --check` rc 0. Búsqueda directa de espacios finales en los dos archivos nuevos y de importaciones en src y eval/cli.ts, rc 1 sin coincidencias. Repetición final de la sonda rc 0.

| Tanda | Killed | Survived | NoCoverage | Timeout | RuntimeError | CompileError | Ignored | Tasa | Conservadora |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mutacion | 119 | 4 | 1 | 0 | 0 | 117 | 0 | 95,97 % | 95,97 % |
| mutacion2 | 121 | 2 | 1 | 0 | 0 | 117 | 0 | 97,58 % | 97,58 % |

Tasa = 100 × Killed / (Killed + Survived + NoCoverage). La conservadora añade Timeout y RuntimeError solo al denominador. Sin agotados, no procedió exclusiva. Sobrevivieron dos condiciones (líneas 75 y 121) y quedó sin cobertura una cadena de la línea 84. Se usó únicamente Stryker focal.

Siguiente paso: el coordinador debe contrastar el instrumento con la revisión integrada de F4-PALANCASEB antes de reutilizarlo y mantener abierta #0009.

