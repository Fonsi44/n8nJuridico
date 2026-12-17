# F4-NORMATITULOB · Recuperar la norma principal en búsquedas mixtas del BOE
Complejidad: alta (selección de normas, precedencia, límites y errores)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Asignación de Claude del 17/12 a las 12:20:19. Fase 2, producto. Lee docs/conocimiento/paginas/trampas-encargos.md. La búsqueda de relajaciones en docs lleva a docs/evidencia/2026-12-12-brazos.md. pjm search searchForEvidence sin resultados. Precheck advierte alta rotación, HECHOSE revertido y #0183, #0326 y #0328. No reintroduzcas ese cambio ni modifiques fechas, historial o gestión de errores ajena. No leas batería ni informes de evaluación. No codifiques identificadores, temas o literales de casos.

Última reparación acumulativa tras F4-NORMATITULO. Lee su ENCARGO, REVISION y codex.diff en docs/encargos/RECIBOS/20261217_F4-NORMATITULO. A no se integró. No toques aquella rama. Puedes aplicar el parche de A en tu propio árbol sin commit para reproducir el fallo antes de corregir. Conserva todos sus casos y añade el rojo nuevo. Cierra RESULTADO antes del plazo. Reserva cinco minutos para ello.

## Lo que hay que hacer

En searchForEvidence, solo BOE. Ante la primera consulta mixta de una búsqueda del plan que devuelve una o dos candidatas y conserva el título completo con al menos dos palabras significativas, prueba también ese título sin frases, antes de consumir evidencia. Una sola consulta complementaria por búsqueda del plan, no por paso ni por norma. Usa buscar, los límites y la traza habituales (tried y searching). Si la relajación normal necesita luego ese mismo resultado por título, reutilízalo completo sin repetir la llamada ni el evento. Mantén el orden de las demás relajaciones y no adelantes una norma si ya se alcanzó el límite. Sin tocar el conector.

Anteponer solo el primer resultado por título si falta en la lista mixta y su título contiene las palabras completas de la consulta en secuencia contigua y en el mismo orden. Para comparar, tokeniza por palabras Unicode, ignora mayúsculas, tildes y las partículas de y del en ambas partes. Cuenta palabras tras ese filtrado, aunque vengan en un mismo elemento. No construyas regex con entradas. Nada de coincidencias dispersas, parciales, por permutación o por segundo puesto. Si ya estaba, no reordenes. Conserva todas las mixtas en orden y no mutes objetos ni arrays. No apliques en pasos que recortaron el título o sin texto significativo. No hay cambio para cero o tres resultados mixtos ni para otra fuente.

Corrección acumulativa. Si la primera por título ya está en state.candidates por una búsqueda previa, no la antepongas a las mixtas. No permitas que su evidencia ya obtenida corte la relajación. No filtres la lista mixta ni cambies el criterio de utilidad de las normas que ya estaban en ella. Conserva la lista completa por título para su paso ordinario, sin saltar al segundo resultado como complemento. Prueba primero que con una evidencia previa de A, la mixta B sin evidencia y el título [A,C], la rama anterior omite C pese a siete plazas libres. La nueva debe recuperar evidencia de C y registrar solo tres búsquedas. Añade el negativo con A presente desde la propia mixta. Mantén deduplicación, topes y traza.

Si la consulta complementaria no está disponible, conserva las candidatas mixtas y la observación de fallo. Si se alcanza su paso ordinario, conserva el comportamiento de indisponibilidad. No tragues excepciones inesperadas. Respeta el máximo de tres candidatas por consulta, cinco globales, deduplicación y maxEvidence. No cambies selectBlocks, la respuesta, el contrato de eventos, el juez, los prompts ni el coste de llamadas al modelo.

## Comprobación previa

En fbafb870, src/pipeline/run.ts:143–163 interrumpe la relajación cuando una norma mixta aporta evidencia. Contraste de coordinación sobre la terna pública SERIES en tmp_codex/mesa-resto/norma/propuesta.md y contraste.ts. De 11 ausencias en las tres réplicas, cinco en cuatro preguntas tienen la norma requerida primera por título y ausente en la mixta. La reconstrucción reproduce el prefijo observado en 11/11. Es una hipótesis de segmentación, no una ganancia medida. Rojo actual de producto en esas cinco, falta tu rojo unitario sintético. API local SourceConnector.search(consulta, límite), NormaMeta.titulo, Vitest 5.1.2. El cambio y sus pruebas quedan en dos archivos.

En A la sonda duplicada.cjs de coordinación dio candidatas A,B y evidencia A frente a A,B,C y evidencias A,C en la base. La sonda extrae del archivo en memoria las funciones reales de búsqueda y sustituye solo la obtención de evidencia y el conector. En A la focal terminaba 185/185, pero faltaba este caso. La mutación limpia de A terminó a 15 segundos del vencimiento. No acumules repeticiones si ya tienes un resultado válido.

## Archivos que puedes tocar

- `src/pipeline/run.ts`
- `tests/pipeline/run.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Primero escribe el rojo con dobles del conector y modelo. Una norma secundaria agotaría ocho evidencias, pero la primera por título debe entrar antes. Cubre también dos mixtas tras relajar frases, una partícula intermedia, acentos, orden de llamadas y eventos, duplicados, fuente caída, error inesperado, límites y reutilización cuando no hay evidencia. Incluye la no regresión de una norma ajena por título con palabras dispersas y otra con coincidencia parcial, y los negativos del contrato. No debilites pruebas. Ejecuta la focal antes y después y luego el resto. Máximo cinco minutos por orden con espera incluida. Sin red, proveedor, costes, lectura de secretos ni medición real. Solo Postgres local desechable del verificador cuando corresponda.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_offline=true
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts
timeout -k 8 280 node /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/norma/duplicada.cjs .
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior, tanto focal como sonda. Sin regresión. Mutación real del archivo completo ≥85 % sin contar agotados como muertos. Informa del inventario y justifica supervivientes. No cambies controles ni excluyas mutantes.
- Registra pronto en tmp_codex/RESULTADO.md Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con tiempos, códigos, recuentos y residuos. Solo Claude medirá el efecto jurídico. Si la cola común está inaccesible, informa del bloqueo sin cambiar el directorio de cola ni saltar controles.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y sigue con las comprobaciones independientes.
