# G-SALIDA y G-APROBACION · Carril B

## Skills usadas

- superpowers:test-driven-development para los módulos nuevos y las regresiones reproducidas durante el trabajo.
- superpowers:verification-before-completion para contrastar resultados, cobertura, mutación por archivo y estado final.
- Consulté la aplicabilidad de encargo-codex. Está reservada al coordinador, al igual que la integración. Este encargo no cierra sesión ni integra.

## Bloqueado

Las tres órdenes de aceptación salieron a 0. No puedo certificar una ejecución totalmente sin red. Faltaba node_modules y, pese a copiar la instalación del principal con idéntico pnpm-lock.yaml, el primer pnpm test inició descargas automáticas de paquetes ya fijados (rojo.txt). No añadí dependencias ni cambié el manifiesto o el lockfile. No hubo envíos reales del motor ni llamadas a las API de los proveedores. Las comprobaciones finales se lanzaron con pnpm_config_offline=true y N8N_LIVE=0.

## Cambiado

- src/salida/contenido-aprobado.ts — marca privada, objetos congelados y WeakSet de emisiones.
- src/salida/puerta.ts — autorización síncrona previa al envío inyectado y entrega de metadatos al registro.
- src/salida/registro.ts — puerto de registro e historial en memoria con copia de los campos autorizados.
- src/salida/excepciones-transitorias.ts — las tres rutas de G-SALIDA-MIGRAR.
- src/expediente/dominio/huellas.ts — validación hexadecimal y SHA-256 de una tupla JSON de orden fijo.
- src/expediente/dominio/aprobacion.ts — estado por expediente, revisión, emisión y revocación por identidad.
- tests/salida/arquitectura.test.ts — recorrido del código de src y eval, análisis de importaciones y comprobación de excepciones.
- tests/salida/puerta.test.ts — tipos, identidad, vigencia tardía, UTF-8 y ausencia de texto en el registro.
- tests/expediente/dominio/huellas.test.ts — formato del contrato web y vector SHA-256 independiente.
- tests/expediente/dominio/aprobacion.test.ts — propiedades con fast-check, revisiones y cambios del expediente.
- tmp_codex/RESULTADO.md — recibo y evidencia resumida.

## Encontrado

- La aplicación debe mantener una instancia de Aprobaciones por expediente y llamar a actualizar con el conjunto completo de identificadores documentales y las huellas vigentes por pasaje antes de tramitar envíos. Devuelve los identificadores de aprobaciones revocadas. Añadir, retirar o sustituir documentos revoca todas. Reordenarlos conserva el conjunto. Una entrada inválida deja la instancia sin autorizaciones.
- Aprobar representa una nueva decisión humana. Se contrasta la compuesta revisada y el SHA-256 del texto UTF-8. Orden canónico de la tupla JSON de cinco cadenas: pasaje, diccionario, politica, detectores, ocr. La identidad impide que una nueva aprobación reactive una emisión anterior.
- El comprobador inyectado debe devolver exactamente true de forma síncrona. El destino se limita a anthropic y openai. El puerto devuelve el coste numérico no negativo. Se registran envíos completados con coste válido. Si el puerto falla o devuelve un coste inválido, se propaga el error sin inventar coste ni registrar texto. El envío y el registro en memoria carecen de atomicidad.
- El análisis estático cubre importaciones literales, reexportaciones, require, import dinámico literal y menciones de los dos dominios en ficheros JS/TS y variantes. El aislamiento de red y la persistencia quedan para las tarjetas posteriores.
- El doble guion llegó a Vitest y amplió la ejecución. Las 33 pruebas omitidas sin DATABASE_URL se ejecutaron con verificar, que crea y elimina su base temporal local por herramientas/lib/postgres.mjs en Docker 127.0.0.1:5433. Sin cambios de migración. El único duplicado comunicado por jscpd está en cache/migrate.ts e indice/cargar.ts, fuera del encargo.
- Sin commit, cambios de rama ni integración. Los diez ficheros nuevos visibles para Git son los autorizados. Los informes derivados quedan ignorados.

## Órdenes ejecutadas

TMPDIR="$PWD/tmp_codex". Salidas extensas en tmp_codex/salidas/. Topes de hasta 280 s con timeout. Se agrupan las consultas repetidas.

- rc 0 — pwd, git status --short, git status --porcelain --untracked-files=all, git ls-files --others --exclude-standard, git diff --check, mkdir -p, lecturas con cat, head, tail, sed, grep y rg de reglas, mapa, plan, spec, contrato, configuración, código y skills. Las búsquedas sin coincidencia devolvieron 1. ls de directorios aún ausentes y el glob inicial de la guía no encontraron ruta. find localizó app/guides/testing/vitest.md.
- rc 0 — desde el principal, pjm brief, pjm search "G-SALIDA" (sin coincidencias), pjm precheck src/salida/puerta.ts (sin avisos).
- rc 0 — pnpm -v, node -v, pnpm store path, pg_isready -h 127.0.0.1 -p 5433, cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml y timeout 160 cp -R ../n8nJuridico/node_modules node_modules. Las escrituras de pruebas, código y recibo mediante cat y python3 salieron a 0.
- rc 1 esperado — pnpm test -- tests/salida tests/expediente y pnpm test tests/expediente tests/salida. Las cuatro suites fallaron por módulos inexistentes (rojo.txt, rojo2.txt).
- rc 0 — pnpm test tests/salida tests/expediente, 29 inicialmente. pnpm typecheck a 0.
- rc 1 — pnpm verificar --sin-mutantes por complejidad 14 en visitar. Se separó la identificación de módulos del acceso al constructor.
- rc 1 y luego 0 — pnpm test tests/salida tests/expediente. Reproduje tres defectos con un destino literal confundido con importación, un comprobador asíncrono y un búfer mutable. Tras corregirlos pasaron 32 pruebas.
- rc 0 — pnpm verificar --sin-mutantes intermedio, 1054 pruebas. Primera mutación con las mismas seis rutas de abajo, rc 0 y 100 % antes del último cambio en registro.
- rc 1 esperado — pnpm test tests/salida/puerta.test.ts demostró que al llamar directamente al registro con campos extra se conservaba texto. Tras proyectar solo los metadatos y copiar huellas, pnpm test tests/salida tests/expediente dio rc 0, 33/33.

### Aceptación final

```text
pnpm test -- tests/salida tests/expediente
rc 0 · tests.txt
Test Files  47 passed | 6 skipped (53)
Tests  1022 passed | 33 skipped (1055)

GIT_DIR=/nonexistent pnpm test -- tests/salida tests/expediente
rc 0 · sin_git.txt
Test Files  47 passed | 6 skipped (53)
Tests  1022 passed | 33 skipped (1055)

pnpm verificar --sin-mutantes
rc 0 · verifica.txt
Test Files  53 passed (53)
Tests  1055 passed (1055)
All files  | 99.69 % sentencias | 98.21 % ramas | 99.69 % funciones | 99.95 % líneas
tsc, eslint, cobertura y duplicados a 0.

pnpm mutar --mutate src/salida/puerta.ts,src/salida/registro.ts,src/salida/contenido-aprobado.ts,src/salida/excepciones-transitorias.ts,src/expediente/dominio/aprobacion.ts,src/expediente/dominio/huellas.ts
rc 0 · mutar.txt
Archivo                        Puntuación    Killed   CompileError
puerta.ts                        100.00 %        23              6
registro.ts                      100.00 %         2              3
contenido-aprobado.ts            100.00 %         1              2
excepciones-transitorias.ts      100.00 %         4              0
aprobacion.ts                    100.00 %        35             22
huellas.ts                       100.00 %         7             12
Total                            100.00 %        72             45
0 supervivientes, 0 sin cobertura, 0 tiempos agotados. Umbral 85 %.
```

- rc 1 esperado — pnpm test tests/salida/arquitectura.test.ts tras retirar temporalmente src/llm/provider.ts de la lista. Falló con expected [ 'src/llm/provider.ts' ] to deeply equal [] (sin_excepcion.txt). Se restauró el archivo en finally.
- rc 0 — GIT_DIR=/nonexistent pnpm test tests/salida tests/expediente, 4 archivos y 33/33 pruebas tras restaurar la excepción (restaurado.txt).
- rc 0 — lectura con node de coverage/coverage-final.json y reports/mutation/mutation.json. Cero sentencias, ramas o funciones sin cubrir en los seis módulos. Las seis fuentes finales coinciden literalmente con las del informe de mutación.

Siguiente paso: auditar e integrar en el carril B y retirar las tres excepciones al integrar G-SALIDA-MIGRAR.
