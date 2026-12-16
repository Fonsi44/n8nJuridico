# F4-DIAGNOSTICO · Distinguir fallos de JSON y de esquema en el informe por réplica

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Petición 195652 del 16/12, D34 #0009 sobre 27068f3b. Lee docs/DECISIONES.md (D3, D32–34), docs/conocimiento/paginas/trampas-encargos.md y metodo-evaluacion.md del mismo directorio. Lee docs/encargos/RECIBOS/20261211_T38-VERIFICADOR-INVALIDO/RESULTADO.md y las revisiones de 20261214_F4-VERIFICADOR, 20261214_F4-VERIFICADORB y 20261216_F4-VERIFICADORC en ese directorio de recibos. La nueva terna se detuvo en R1 con la misma categoría técnica. Se desconoce la causa. Mantén íntegra la generación y recepción de C.

Regla general D34 tras A y B. Clasifica durante la primera validación ya existente. #0143 impide exponer nombres privados de errores, #0144 impide reemplazar la primera observación y #0145 impide releer then. Sin observadores externos, cambios de promesas, callbacks de diagnóstico, envoltorios, reintentos nuevos ni cambios de gasto.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En src/pipeline/verificador.ts:30-38 exporta analizarVerificacion(raw: string), síncrona y pura. Devuelve { ok: true, data } con el mismo resultado tipado de VerificacionSchema o { ok: false, motivo } con unión cerrada. JSON.parse una sola vez. SyntaxError de esa operación sobre cadena da json_ilegible. Si hay candidato, incluido null, una única VerificacionSchema.safeParse. success false da esquema_invalido. Excepción inesperada en cualquiera de los pasos da indeterminado, incluso SyntaxError en el esquema. No leas propiedades del error ni dejes escapar un error al identificarlo, incluido un Proxy revocado. Conserva parseVerificacion(raw) como proyección a datos o null y la validación independiente del pipeline para los éxitos. Sin cambiar prompt, esquema, literal, referencias ni veredicto.

2. En eval/run.ts:159-162 usa ese análisis en lugar del parse actual solo para VERIFIER_SYSTEM. Mantén exactamente el mismo falloModeloEval y el mismo retorno. Aprovecha el contexto intentoBoe de :42,578-598. Estado nuevo en cada intento. Registra solo el código cerrado de la primera validación inválida en ese contexto, sin reemplazarlo. Si hubo varias observaciones del verificador en el intento marca ambigüedad. Fuera de contexto nada que guardar. Cierra el intento con un valor primitivo, sin compartir referencias mutables ni arrastrar datos entre reintentos, casos, lotes o réplicas. Ninguna clave de correlación basada en pregunta o id.

3. En evaluarCaso y evaluarCasos (:560-644) lleva el diagnóstico aparte del detalle. Cuenta exactamente una vez por cada respuesta final que llegue a respuestas con causaTecnica.sitio verificador_invalido y clase salida_invalida. Usa la proyección ya hecha, sin releer el error ni el original. Si falta observación, es ambigua o discrepa usa indeterminado. Sin esa causa terminal no cuentes nada, aunque se observara un fallo. Excluye intentos descartados, errores de pipeline y cortes sin respuesta publicada. Incluye casos ajenos al denominador principal. En ejecutarReplica (:769-798) añade solo diagnosticoVerificador en la raíz de cada informe nuevo, con exactamente json_ilegible, esquema_invalido e indeterminado, enteros no negativos inicializados a cero. Misma regla en informe parcial, individual y de lote. Suma exacta en cada archivo. No cambies lectores de históricos sin el campo. En docs/evidencia/2026-12-14-palancas-gasto.mjs:56 se accede por nombre a erroresPipeline. Mantén intactos los campos previos y comprueba lectores y huella.

4. No modifiques juez, configuración, respuestas, trazas, mensajes, causas, resumen, validez, parada ni publicación. Nada de contenido del modelo en el diagnóstico ni en registros, ni siquiera fragmentos, nombres, textos de excepción, claves, rutas de Zod, huellas o identificadores. Sin añadir salidas crudas, metadatos de proveedor ni custodia. Sin tocar informes reales, fixtures selladas, SDK ni proveedor. Solo pruebas sintéticas locales.

## Comprobación previa

Sonda local ejecutada sobre 27068f3b con node --require tsx/cjs por entrada estándar y las variables anteriores. Para cada cadena se usó este cuerpo dentro de una función async, con parseVerificacion y VERIFIER_SYSTEM de src/pipeline/verificador.ts y limitarModeloEval de eval/run.ts.

```ts
for (const s of ['{', '{}', 'null']) {
  const modelo = limitarModeloEval({ complete: async () => s }, 'fixture', async () => 1);
  try {
    await modelo.complete({ system: VERIFIER_SYSTEM, messages: [{ role: 'user', content: 'x' }], maxTokens: 1000 });
  } catch (e) {
    console.log(parseVerificacion(s), e instanceof Error && e.message);
  }
}
```

Tres null y tres veces «El verificador devolvió una salida inválida». No se distingue el paso. En el informe 51cfcc1d R1 de eval/resultados de 27068f3b comprobé una causa técnica con claves sitio, clase, estadoHttp y ausencia de diagnosticoVerificador. No clasifiques retrospectivamente. En tests/eval/run.test.ts:1255-1298 ya hay un camino reproducible de dos llamadas simuladas hasta el archivo.

## Archivos que puedes tocar

- src/pipeline/verificador.ts
- tests/pipeline/verificador.test.ts
- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. En tests/pipeline/verificador.test.ts cubre las tres entradas anteriores, tipo equivocado, propiedad extra privada, excepción de esquema, excepción opaca y controles válidos, motivo libre histórico, falso expreso, literal válido y E9 ausente. Verifica proyección idéntica y una lectura por validación. En tests/eval/run.test.ts amplía el recorrido real del limitador al archivo y exige los tres enteros exactos y su suma independiente. Incluye causa sin observación, observaciones contradictorias, dos casos intercalados, reintento de fuente que descarta una observación y dos réplicas con primera válida sin contaminación y segunda inválida. Lote que se corta con código 2, sin tercera. Control de ceros, canario, corte, implicación y contador ajenos. Compara los campos históricos salvo reloj y datos variables del lote. Mismos errores y número de llamadas, ninguna lectura adicional de then, ninguna marca sintética privada en informe ni consola. No vuelques contenido al fallar.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura por fuente, conciliación por réplica y compatibilidad. Documenta que los contadores no prueban truncamiento, causa histórica ni impacto en calidad.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
