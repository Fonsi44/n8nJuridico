# F4-CRIBAVERIFB

## Skills usadas

- superpowers:test-driven-development para reproducir los defectos sobre A antes del cambio.
- superpowers:verification-before-completion para contrastar resultados, tiempos y archivos antes de cerrar.
- cierre-de-sesion en su modalidad de ejecutor Codex, con recibo local para el coordinador.

## Bloqueado

Nada pendiente dentro del alcance. El acceso a Docker desde context-mode falló por permisos. La terminal autorizada permitió completar las tandas con la misma cola y el verificador.

## Cambiado

- eval/criba-verificador.ts — sobre A, copia y verifica ambos contratos contra las dos huellas fijas antes del bucle, sanea fallos y decide con los negativos efectivos de ambos brazos.
- tests/eval/criba-verificador.test.ts — tabla en negativos efectivos, prioridad de inválidas, corrupción previa y fallos de contrato.
- tests/pipeline/verificador.test.ts — solo la ampliación original de A.
- tmp_codex/RESULTADO.md — recibo local. Salidas auxiliares bajo tmp_codex/salidas/.

## Encontrado

El recibo del worktree solo contenía ENCARGO.md. Leí RESULTADO.md y REVISION.md de A en el principal. El codex.diff de ese recibo y la copia de mesa coinciden en SHA-256 0ad750b4aebde019c795185de1854e2c3a746935d5aaf3f07470580ee39988b3. Se aplicó íntegro el del recibo. El sistema anterior coincide literalmente con el de 2514cdd961c7fc81d00769e3983c62f226e16a58, padre de 6772f137. La terna de HECHOSE ya había terminado y consta su reversión. SINCITA sigue retenida.

El contraste de fbafb870 atañe al conjunto de texto y esquema sobre entradas nuevas. No permite atribución separada. No se usa el porcentaje cuestionado en #0330. Solo se emplean dobles y datos inventados. Ningún resultado acredita mejora jurídica ni autoriza medición, restauración o gasto.

Se conserva la prioridad global de más de dos inválidas por celda. Superado ese control, se descarta si alguna guarda anterior tiene menos de nueve positivos o firma anterior tiene como máximo un negativo. Se propone restaurar con al menos cuatro negativos anteriores y a lo sumo uno actual. En los demás casos el contraste es no concluyente. Los estados individuales solo dependen de la validez. Se mantienen los recuentos directos sin imputar inválidas.

El error fijo de ejecución también cubre copia, generación, serialización y desvío de contrato. Las pruebas restauran la propiedad compartida y el doble de Zod incluso ante fallos y vuelven a ejecutar la criba válida en el mismo proceso. No se toca el lector ni se ejecuta Git en el módulo.

### Condiciones de una eventual ejecución independiente

Coordinación debe cotejar con la copia congelada las ocho identidades de versionesPrevias por caso en el orden de r1 de ea1bea78, informe SHA-256 cc11f47c58298ce2fe148ee69dda1cefc9b65ef525ae94b37390a8cbea49149e. Incluir huellaPasaje, fecha, título de norma, título de bloque y URL. Excluir la evidencia final filtrada. Usar preguntas originales v1.1 en sin-lsc-firma y temp-lsc-capital-euro. Fijar antes una autónoma explícita en turn-lsc-informacion. Es una reconstrucción y no consta como entrada histórica.

Fuera de toda terna, el llamante tendría que suministrar un LlmProvider ya limitado a 95 000 tokens de entrada y 4000 de salida, sin reintentos, sin advisor y con esfuerzo low. Debe comprobar tarifa vigente y reserva D3 antes de cada llamada e impedir que se superen 832 500 microeuros acumulados (60 × 13 875 estimados). Cualquier fallo de transporte, presupuesto o conteo debe lanzar una excepción y abortar. No registrar preguntas, pasajes, texto crudo, motivo libre ni secretos. No se ha implementado cobro ni se ha usado proveedor real.

## Órdenes ejecutadas

En cada shell se exportaron COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Se mantuvo la cola compartida y su entorno. No hizo falta instalar. Cada tanda de verificación comprueba la ausencia de .env.local y web/.env.local, incluidos enlaces, y tiene límite de 280 s con 8 s de gracia.

- ctx_resume, pwd, git status --short, ls, test de entorno, wc, which timeout, node -v y pnpm -v — rc 0. Node 24.22.2, pnpm 12.8.1. El filtro inicial de nombres N8N_PESADO_ no encontró coincidencias.
- Inspección con grep, sed, head, tail y git show de las guías, skills, fuentes, pruebas, configuración y recibos citados — rc 0. En el principal, pjm brief, pjm search "CRIBAVERIF" y pjm precheck eval/criba-verificador.ts en solo lectura — rc 0.
- shasum -a 256, git apply --stat, git apply --check y git apply del parche comprobado, mkdir -p tmp_codex/salidas, git rev-parse 6772f137^ y cotejo con git show y Python — rc 0.
- node --input-type=module para inspeccionar el descriptor de z.toJSONSchema y python3 para editar las pruebas — rc 0.
- node herramientas/pesado.mjs estado — rc 0. ps para consultar duración — rc 127 por permisos. No se alteró la cola.
- Focal con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/criba-verificador.test.ts tests/pipeline/verificador.test.ts`. rojo.txt desde context-mode — rc 1, 0 s, permiso denegado en el socket de Docker. Repetí desde la terminal autorizada con las salidas redirigidas y analizadas por context-mode. rojo2.txt sobre A — rc 1, 205 s con cola, 14 fallos esperados y 76 aciertos. Dos desvíos devolvieron 60 filas, tres errores de generación, serialización y copia escaparon sin sanear y nueve escenarios fallaron por el criterio de decisión.
- python3 para corregir exclusivamente contratos y decidir — rc 0. Mismo focal en verde.txt — rc 0, 3 s, 90 de 90.
- General con `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`. verificar.txt — rc 2, 5 s, TS2345 porque Vitest infería la sobrecarga de registro de Zod. python3 limitó el tipo del doble a la sobrecarga de esquema individual — rc 0. verificar2.txt — rc 0, 48 s, tipado, lint, 95 archivos, 3811 pruebas verdes y cuatro omitidas, cobertura y duplicados dentro de umbral. Dos coincidencias fuera del cambio. El JSON de cobertura confirma 69/69 sentencias, 13/13 funciones y 48/48 ramas en la fuente.
- Repetición del focal tras el ajuste de tipo en verde2.txt — rc 0, 47 s con cola, 90/90 en dos archivos.

- Mutación con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/criba-verificador.ts` en mutacion.txt — rc 0, 268 s con cola, 53 s de Stryker. Una pasada completa, sin tramos. Arranque con 90 pruebas. El informe reports/mutation/mutation.json contiene solo eval/criba-verificador.ts y coincide en bytes con la fuente. Las 167 mutaciones instrumentadas corresponden a 167 claves de posición, operador y reemplazo, cada una de multiplicidad uno. Hubo 54 errores de compilación y 113 puntuables. De ellos, 111 muertos, un superviviente (139, quitar io de la opción de Zod en la línea 123) y un agotado (152, ronda-- en la línea 129). Tasa bruta 99,12 %. Neta **111/113 = 98,23 %**, con el agotado en el denominador y fuera del numerador. Supera el 85 %.
- Análisis con context-mode, Python, grep y tail de las salidas, cobertura, inventario y diferencias respecto a A — rc 0. Consultas de cola con node herramientas/pesado.mjs estado — rc 0. Dos consultas de solo lectura con timeout -k 8 25 docker-compose y psql sobre el catálogo postgres del Docker del verificador — rc 0 ambas. Las nueve verif_ presentes son anteriores a la tanda, la última de las 12:22:12 de Madrid. Ninguna de esta ejecución quedó presente. No se tocó la base de aplicación.
- git diff --check y git diff --cached --check — rc 0 ambos en las dos comprobaciones. git status --short, git diff --cached --name-only y comparación con el parche mediante Python — rc 0. Índice vacío. Coincide íntegro el diff de tests/pipeline/verificador.test.ts. Los dos archivos nuevos están sin seguimiento, sin espacios finales, con cambios respecto a A solo en los puntos solicitados y sus pruebas. Recibo y salidas locales ignorados. Sin commit ni cambios de rama.
- Escritura del recibo con cat y python3 — rc 0.

Siguiente paso: coordinación debe auditar el parche acumulado y el inventario antes de decidir su integración. La medición sigue sin autorizar.
