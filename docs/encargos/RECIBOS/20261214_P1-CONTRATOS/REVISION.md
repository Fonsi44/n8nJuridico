# P1-CONTRATOS · Consumo en servidor del índice v1

integrar la rama: SÍ
verificado: SÍ (prueba conjunta de núcleo y web 19/19, focal web 62/62, suite web 648/648, 37/37 mutantes puntuables)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Sin P1 ni P2 pendientes en esta entrega ni P3 nuevos reproducidos. Es la parte del índice v1 de
P1-CONTRATOS. La tarjeta queda abierta para los demás productores. El índice localiza artículos.
Para citar aún hay que recuperar y comprobar el texto histórico. Se conserva la búsqueda de fichas.

- META indica salida 0, RESULTADO presente y cierre del ejecutor. Cotejé los cuatro archivos del
  índice de `codex/contrato-indice` en `f224bb5` con el parche original SHA-256
  `7ddd9b3c10d5f82f9bb9c7c69ad051381210c76b9365deeeacc2bdae14685843`.
- `d32_contratos_encargo` comprobó el encargo de huella
  `d3b1df322291ecbcb72f8f832c4d4096f0fdb7f3d75e6b97e8538863e3a21c76`. `d32_contratos_resultado`
  revisó implementación, pruebas y mutantes. Ambas revisiones independientes son favorables al alcance parcial.
- `web/config/indice.ts:18-61` exige el valor exacto `1` y un proveedor. Valida entrada antes de
  delegar y conserva fecha y límite originales ante mutaciones. Rechaza la respuesta entera si el
  tamaño, los pares de norma y bloque o los intervalos no concuerdan. Los mensajes de error separan
  entrada, proveedor y respuesta sin exponer texto ni causas privadas.
- El cotejo por bytes de `src/indice/contrato.ts` y `web/lib/nucleo/contrato-indice.ts` dio
  `6d0b0db9a1e13e42a89a4741465746751c7d743d50c390d93f92c46b5a08e9c1`.
  La prueba conjunta de `tests/herramientas/indice-nucleo.db.test.ts:52-118` usa el productor SQL real
  y el consumidor web a través de JSON. D32 contrastó además siete valores de activación, 25 rechazos,
  1.452 combinaciones temporales, once llamadas simultáneas y 240 comparaciones de esquemas.

## Repetición de coordinación

El lanzador aislado que elegí facilitó una conexión BOE de sustitución. Eso impidió autenticar
cuatro pruebas de la focal y ocho de la suite del autor. El autor repitió ambas con fixtures
temporales. Repetí de forma independiente las órdenes completas con el entorno web ordinario.

- `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/herramientas/indice-nucleo.db.test.ts tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts`
  dio 19/19 en PostgreSQL desechable. `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`
  dio 1.711 aprobadas y una omitida en 82 archivos.
- Por la cola, focal web del encargo 62/62, suite completa 648/648 en 55 archivos,
  tipos, lint y compilación con salida 0. No hay pantallas ni rutas nuevas.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/nucleo/contrato-indice.ts,config/indice.ts'`
  dio salida 0. Fuentes idénticas. Configuración 32 eliminados y 21 errores de compilación,
  contrato 5 eliminados y 3 errores de compilación. Ningún superviviente, caso sin cobertura,
  agotado ni error de ejecución. Informe `tmp_codex/salidas/coord-contratos-web-1/contratos.json`
  con SHA-256 `671db0ba2312341cf146c4e9465c06a1eeccd010fd45538e18ac02d411c0f902`.
  Sin aumento en los 52 esquemas previos.
- En el primer intento de registrar los recibos, gitleaks detectó los tres señuelos de errores
  de `web/pruebas/indice-nucleo.test.ts:74,80,86` como posibles claves. Como coordinador sustituí
  únicamente esos literales sintéticos por tres frases distintas en castellano. El índice original
  se cotejó antes de la sustitución. La copia local previa está en
  `tmp_codex/salidas/coord-relevo/recibos-catalogo-contratos/contratos-original.diff`.
  El `codex.diff` registrado corresponde al parche final, SHA-256
  `dafa989ea1b25750c2497a6081b4b9799e4a8e2887d24c02ccb230f48a12f6e2`.
  En el diff solo varían los tres literales y la huella Git del archivo. D32 lo cotejó y repitió
  los cuatro rechazos sin fugas. Se declara la prueba en la autoría de coordinación.
- Gitleaks sobre el índice dio cero alertas. Repetí focal, suite, tipos, lint, compilación y mutación
  en `coord-contratos-web-2` con los datos definitivos. Mismos recuentos, todas las salidas a cero,
  cero esquemas nuevos. Informe `d7043b0a61ec16592adb25b40a7c7a7ced5204d237a5c51cb0d50c6a49abf98f`.
- Conservar la prueba de ida y vuelta al verificar la punta conjunta con F1. Quedan fuera
  la conexión al buscador, el enlace histórico y los contratos de los otros productores.

Aprendido: [[ganchos]]

## Commit

feat(web): P1-CONTRATOS, validar el consumo del índice v1 por fecha jurídica

Cotejar el contrato de ambas instalaciones y probar el paso por JSON con el proveedor SQL.
Conservar el acceso por fichas si el proveedor del índice no está habilitado.
