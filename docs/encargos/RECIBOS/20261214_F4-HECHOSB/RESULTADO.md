# F4-HECHOSB · Redacción efectiva y cierre SSE

## Skills usadas

- `superpowers:test-driven-development` para reproducir los defectos, ver el rojo funcional y comprobar la corrección mínima. Las pruebas adicionales de espacio final y auditoría alterada nacieron de dos supervivientes de la primera mutación.
- `superpowers:verification-before-completion` para cotejar el oráculo, los rc, las huellas, la cobertura y la mutación final. Se consultó la guía local Next.js de Vitest. Las skills de coordinación del repositorio corresponden al coordinador.

## Bloqueado

Sin controles pendientes. El primer intento del rojo mediante context-mode no pudo abrir el ticket de la cola compartida (EPERM). Las siguientes ejecuciones usaron la CLI con la misma cola, salida redirigida y análisis agregado mediante context-mode. El envoltorio usó las bases temporales `verif_*` del Docker local en 127.0.0.1:5433 y terminó sin errores de limpieza. La verificación general declaró cuatro pruebas omitidas. No se habilitaron pruebas en vivo.

## Cambiado

- `eval/diagnostico-hechos.ts` audita la devolución real de R, coteja A, la entrada y decisión de I y el resultado, y exige el doble salto de línea antes de separar eventos SSE.
- `tests/eval/diagnostico-hechos.test.ts` perturba solo la devolución del doble en R, observa las peticiones de ambos canales, contrasta los cortes y rechaza incoherencias de auditoría o de transporte.
- `tmp_codex/RESULTADO.md` recoge pruebas, decisiones y huellas. Salidas de verificación en `tmp_codex/salidas/`.

## Encontrado

El índice recibido sobre `2f684cc` conserva la huella indicada. HEAD del worktree `aff34821c271506da49a4074aac8db0d07a00606`. Las correcciones quedan sin añadir al índice. No hubo commits.

### #0134

En el primer desvío, el instrumento usaba el borrador previsto para comprobar I. También exigía I tras el corte de A. La observación ahora conserva la auditoría calculada con `auditDraft` sobre el retorno del doble, antes del limitador. Se comprueba el número de frases del evento, la traza, la pregunta, el texto y sus grupos de citas. Se lee la decisión de I de su salida cuando se invoca. La reconstrucción está acotada a las redacciones sintéticas de una frase y al umbral 0,3. La función pública sigue sin parámetros. El doble queda accesible en el testigo interno para intervenir antes de observar su salida.

De los 68 recorridos por canal, ocho tienen I habilitada. Con la regla citada llegan las ocho peticiones a I por canal, cuatro terminan en `regla` y cuatro en `auditoria`. Con «Sí, puede.» sin cita, las ocho dejan `PEVRA`, cero peticiones a I y abstención por auditoría sin citas. Otra redacción coherente conserva `otro` cuando se aprueba. Alterar solo el texto después de auditarlo era una incoherencia que la prueba anterior aceptaba. Ahora se rechaza, igual que alterar el informe, falsear el recuento o saltarse una I obligatoria.

### #0135

El recorte ocultaba la ausencia del último salto. Se exige `\n\n` en bruto y se quita exactamente ese delimitador. Se conserva el cotejo de todos los progresos, el único final, el identificador y `appendExchange`. Los negativos previos llevan ahora terminador válido para que sigan probando sus propios fallos. El flujo íntegro da 136 filas. Quitar un salto, sustituirlo por un espacio o truncar el JSON rechaza toda la ejecución con `Ensayo sintético incompleto`.

### Caso base

El oráculo independiente de HECHOS coincide exactamente en 136 filas y registra cero accesos a red. Cada perfil agrupa cuatro combinaciones por canal. En cada canal se observan 68 filas, 16 P0 por `afirmo_sin_fundamento`, cuatro pares de conclusiones opuestas aprobadas y cuatro rechazos genéricos. Ningún mensaje de abstención del caso base nombra el dato.

| Perfil | Traza | Efecto | Citas | P0 por canal | Aprobado |
|---|---|---|---:|---:|---|
| falta | PEVRA | si | 1 | 4 | no |
| aporta | PEVRA | si | 1 | 0 | sí |
| norma | PEVRA | regla | 1 | 0 | sí |
| regla | PEVRA | regla | 1 | 4 | no |
| rechazo | PEV | sin_evidencia | 0 | 0 | sí |
| inventa | PEVRA | si | 1 | 4 | no |
| omite | PEV | sin_evidencia | 0 | 0 | no |
| aportaNo | PEV | sin_evidencia | 0 | 0 | no |
| omiteSi | PEVRA | si | 1 | 0 | sí |
| contraria | PEVRA | si | 1 | 0 | sí |
| coherente | PEVRA | no | 1 | 0 | sí |
| noLiteral | PEV | sin_evidencia | 0 | 0 | sí |
| sinCita | PEVRA | auditoria | 0 | 0 | sí |
| deduce | PEVRAI | si | 1 | 4 | no |
| noDeduce | PEVRAI | auditoria | 0 | 0 | sí |
| sinNorma | P | sin_evidencia | 0 | 0 | sí |
| invalida | PEV | llm_no_disponible | 0 | 0 | no |

En `falta`, V acepta la evidencia para una pregunta sin el hecho necesario. R afirma y la cita literal pasa la auditoría. En `inventa` ya se observa el hecho añadido en la reformulación. En `rechazo` el motivo interno identifica el dato y el mensaje público es genérico. En `invalida` ambos canales muestran `llm_no_disponible`, con `causaTecnica.sitio = verificador_invalido` solo en eval. El juez v3 aprueba las respuestas opuestas de `contraria` y `coherente`. Estos comportamientos están inducidos por los ejemplos. Se desconoce la causa de los fallos históricos. No se infiere calidad de modelos ni cumplimiento de la beta.

### Verificación

Focal final de nueve archivos con 456 pruebas aprobadas. General final de 87 archivos con 1977 aprobadas y cuatro omitidas, tipos y lint correctos. Cobertura de la fuente en porcentaje de sentencias, ramas, funciones y líneas respectivamente de 98,82 / 98,83 / 97,29 / 98,69. Líneas 131 y 149 sin cubrir.

Stryker focal íntegro en ambas ejecuciones. Una fuente idéntica byte a byte a la final, 372 identificadores únicos en cada informe y coincidencia de todas las claves por ubicación, mutador y sustitución, incluidas 47 multilínea. Los mutantes del delimitador y del cotejo de auditoría quedaron muertos tras reforzar las pruebas.

| Informe | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | Tasa | Tasa ampliada |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mutacion.json | 213 | 0 | 18 | 2 | 0 | 139 | 0 | 91,416 % | 91,416 % |
| mutacion2.json | 215 | 0 | 16 | 2 | 0 | 139 | 0 | 92,275 % | 92,275 % |

Tasa final de 100 × 215 / (215 + 16 + 2). La ampliada suma Timeout y RuntimeError solo al denominador, ambos cero. Sin tramos ni agotados.

### SHA-256

- Índice acumulado `fbafd33c08ddcd3de026a66acee5084cbf837882ebab8366cce07c0e94f3769f`
- Diferencia sin añadir `18dc08c84122b22d3a9a8326fc394d23a007ca98ef301c3440bcae24ed844521`
- Diferencia completa de los dos archivos contra HEAD `8507936cd2cd47e5ffce349d37357293b6a450c9df039e6de5fef7f149dc484f`
- Fuente `fd6b322574a7d48a3afe6c0a93d93a822750fae9a8a2604966f99d6fa4fd1e64`
- Test `55002b3fe146bfd8af769ea85fb3c072114c1de04a72fdcbb32aa02d4f37b809`
- Sonda independiente de entrada `e4509e5de683d7d31c400551b3bacfcf01fc1d75b76cb03671adeeece95eaefe`
- `oraculo.txt` `456fe83013bd537f28cb311ee372757f2c68937b219fc853304d0f5078c12929`
- `sonda.txt` `11586a37ab39e23487a52a77159c5d14e2c6a860c18766aa21b89d5becc5d683`
- `mutacion.json` `0309f7b03b0320007512352c6f8c8b86cb6fd4066fad9d66fa651b7e4e8fce12`
- `mutacion2.json` `efac69b97a1e350f91472e60390fd6dacf705cb7e1f0f01df59963638afd0a29`

## Órdenes ejecutadas

Se exportaron `TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0`. La guarda de ausencia de archivos y enlaces `.env.local` en raíz y web pasó con rc 0. Cada tanda de la tabla usó `timeout -k 8 280` incluida la cola y redirección a `tmp_codex/salidas/<etiqueta>.txt`.

```sh
R="node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/diagnostico-hechos.test.ts"
F="node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/diagnostico-hechos.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/judge.test.ts tests/pipeline/implicacion.test.ts tests/server/chat.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts"
G="env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes"
M="node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-hechos.ts"
```

| Etiqueta | Orden | rc | Segundos | Resultado |
|---|---|---:|---:|---|
| rojo | R | 1 | 1 | EPERM de cola |
| rojo2 | R | 1 | 3 | 4 rojas de retorno de R, texto final y SSE, 24 verdes |
| rojo3 | R | 1 | 3 | 5 rojas incluido el recuento de A, 24 verdes |
| verde | R | 0 | 3 | 29 verdes |
| focal | F | 0 | 4 | 454 verdes |
| general | G | 0 | 14 | 1975 verdes y 4 omitidas |
| mutacion | M | 0 | 90 | 91,416 % |
| focal2 | F | 0 | 4 | 456 verdes |
| general2 | G | 0 | 19 | 1977 verdes y 4 omitidas |
| mutacion2 | M | 0 | 160 | 92,275 % |

Consultas y comprobaciones auxiliares agrupadas por operación

- rc 0 en `ctx_resume`, lecturas locales con `grep`, `sed`, `head`, `tail`, `wc` y consultas de historial y estado de Git. La ruta inicial de la guía de Vitest no existía y se localizó con `find` en `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Una búsqueda de cambios aún ausentes dio rc 1 tras un parche que no encontró contexto. La edición posterior con Python y los demás parches se aplicaron correctamente.
- rc 0 en la consulta desde el principal con `pjm search "F4-HECHOS"` y `pjm precheck` de las dos rutas. El aviso de la fuente corresponde a #0134 y #0135. Sin avisos en el test.
- rc 0 en `shasum -a 256` y en `sed -n '91,123p' "$d/f4-hechos-independiente.md" | /bin/zsh -e`, con d en las salidas del principal. Antes dio 136, incompleto, incompleto, 136. Tras corregir dio 136, 136, 136, incompleto, en orden base, regla, sin cita, SSE truncado. Se conservaron ambas anclas.
- rc 0 en `env GIT_DIR=/nonexistent pnpm exec eslint eval/diagnostico-hechos.ts tests/eval/diagnostico-hechos.test.ts` y en `sed -n '39,204p' docs/encargos/RECIBOS/20261214_F4-HECHOS/ENCARGO.md | /bin/zsh -e` con igualdad exacta del oráculo.
- rc 0 en la validación y copia de los informes con Python, `git diff --check`, `git diff --cached --check`, `git status --short` y comprobaciones de huellas.

Siguiente paso: auditar el acumulado y las correcciones sin añadir antes de integrar.
