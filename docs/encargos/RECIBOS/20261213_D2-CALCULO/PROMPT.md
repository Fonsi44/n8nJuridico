# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# D2-CALCULO · Proponer plazos civiles con calendario versionado y desglose verificable

Complejidad: muy alta (reglas temporales, cobertura territorial y abstención ante datos jurídicos incompletos)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,33-36,55-59`, sin spec propia. Diseño `docs/empresa/plan-de-empresa.md:163-164`, D7, D27 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/despacho-normas.md` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'inhábiles|D2-CALCULO' docs/` y `pjm search "inhábiles"` remiten a #0036 y `docs/encargos/RECIBOS/20261213_A13-AUDITORIA/RESULTADO.md:42`. D0 figura hecha pero hay fuentes locales pendientes.
- Fuente de reglas y límites: `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:19-30,55-75,242`, LEC (BOE-A-2000-323), arts. 130, 131, 133 y 135.5. `src/domain/types.ts:1-14` valida fechas ISO. `web/lib/agenda/contrato.ts:4,31` refleja tareas manuales y no cambia aquí.
- PENDIENTE DEL PROPIETARIO: validación jurídica de sede aplicable, excepciones y habilitación para casos reales. PENDIENTE DEL COORDINADOR: completar #0036 y verificar versión normativa aplicable y publicaciones locales antes de cargar datos reales. Este alcance solo implementa la propuesta técnica D0 con calendarios sintéticos suministrados. La confirmación visible y persistencia las integrará la agenda. No infieras una fecha de comunicación de la descarga de LexNET. `comunicacionEfectiva` ya incorpora LEC 162.2 (D0:28) y D2-LEXNET debe aplicarla antes de llamar. Sigue sin confirmar la sede cuando difieren tribunal y domicilio del profesional (D0:68).

## Lo que hay que hacer

1. Empieza por tests. En `src/plazos/calendario.ts` define con zod estricto `calendario` y `type Calendario = z.infer<typeof calendario>`. Cada entrada anual contiene `{anio,ccaa,municipio,version,nacional,autonomico,local}`. Para cada ámbito exige `{fuente,version,confirmado,fechas}` con identificadores de fuente y versión no vacíos, booleano de confirmación y lista de fechas ISO válidas de ese año sin duplicados. Una lista vacía solo es utilizable si está confirmada expresamente. Rechaza dos calendarios para la misma sede y año. Conserva todas las procedencias si coinciden festivos de distinto ámbito.
2. En `src/plazos/calculo.ts` exporta `calcularPlazo(entrada:unknown):ResultadoPlazo` con unión discriminada. Entrada estricta `{jurisdiccion,comunicacionEfectiva,unidad,cantidad,urgente,ccaa,municipio,sedeConfirmada,reglaVersion,calendarios}`. Para #0037 define `jurisdiccion` con `z.enum(['civil','social','penal','contencioso','administrativa'])`. Con entrada válida, social, penal, contencioso y administrativa devuelven exactamente `{estado:'no_calculable',motivo:'regla_no_verificada'}`. Una jurisdicción desconocida devuelve `entrada_invalida`. Usa fecha ISO efectiva ya revisada, cantidad entera positiva segura, unidad `dias|meses|anios`, urgencia y sede confirmada booleanas y sedes identificadas sin inferirlas. Define una versión sintética `LEC-D0-20261213` (fecha del informe D0, sin atribuirle vigencia oficial). Solo calcula para `civil` con esa versión y comunicación posterior al 23 de diciembre de 2022 (D0:74-75, límite conservador de esta batería).
3. Devuelve `{estado:'no_calculable',motivo}` sin fecha cuando falten datos, haya ambigüedad, versión o jurisdicción no soportada, sede sin confirmar o cobertura anual incompleta. Usa `entrada_invalida|regla_no_verificada|sede_no_confirmada|calendario_incompleto|fuera_de_rango`. No conviertas ausencia de boletín en día hábil. Exige cobertura nacional, autonómica y local exacta para todos los años atravesados hasta el vencimiento. Si solo falta cobertura al buscar la presentación posterior, aplica el paso 5. Sin resolver plazos de horas, interrupciones, habilitaciones particulares, notificación presunta ni regímenes social, penal, administrativo o contencioso.
4. Calcula con fechas de calendario UTC, sin depender de hora actual ni de zona de ejecución. Para días arranca el día siguiente a la comunicación y cuenta el último hábil. Excluye sábados, domingos y los tres ámbitos festivos, agosto y del 24 de diciembre al 6 de enero ambos incluidos (D0:19,22-24). Para actuaciones civiles urgentes en agosto aplica la excepción documentada (D0:21-23), manteniendo fines de semana y festivos. Si una actuación urgente alcanza el intervalo navideño, abstente con `regla_no_verificada` hasta aclarar las excepciones. En meses y años calcula de fecha a fecha desde la comunicación, ajusta al último día del mes de destino si falta el ordinal y prorroga si el último día es inhábil. Comprueba desbordamiento antes de iterar y detente al faltar cobertura.
5. Éxito `{estado:'propuesta',requiereConfirmacion:true,vencimiento,desglose,fuentes,reglaVersion,presentacionSiguiente}`. Desglose ordenado `{fecha,decision,motivos,articulos}[]` con inicio, conteo o exclusión y ajuste final. Para meses/años explica fecha nominal, ajuste y prórroga, sin descontar inhábiles interiores. `fuentes` conserva año, ámbito, sede, fuente y versiones utilizadas. `presentacionSiguiente` lleva `{fecha,hora:'15:00',articulo:'LEC 135.5'}` como referencia separada para presentación sujeta a plazo (D0:26,61). `presentacionSiguiente.fecha` es el primer día hábil estrictamente posterior al vencimiento con los mismos calendarios y reglas de urgencia. Devuelve `presentacionSiguiente.fecha = null` si falta cobertura para esa fecha, sin ofrecerla como fecha útil y conservando el vencimiento ya comprobado. Nunca sustituye al vencimiento.
6. No escribas en agenda ni almacenes nada, tampoco tras recibir un booleano del llamador. Documenta en RESULTADO que D2-AGENDA deberá mostrar el desglose, obtener confirmación humana explícita y volver a calcular si cambia una entrada o versión. Enumera en RESULTADO, sin implementarlas, las entradas y reglas aún necesarias para el cómputo administrativo (D0:31-34). Incluye sede del órgano, domicilio de cada interesado (CCAA y municipio), varios interesados con plazo individual, inhábil si lo es en cualquiera de las sedes (LPAC 30.6), origen del cómputo por notificación, publicación o silencio (30.3-5) y calendario anual publicado (30.7).

## Comprobación previa

- En `90489fe`, `ls src/plazos tests/plazos` indicó que no existen y `rg -ni 'calcularPlazo|plazoProcesal' src web/lib/agenda` dio rc 1. Para las fechas sintéticas ejecuté `node -e 'for(const s of ["2024-01-31","2024-02-29","2025-02-28","2026-07-31","2026-09-01","2026-12-23","2027-01-07","2027-01-08","2027-01-11","2027-01-12"])console.log(s,new Date(s).getUTCDay())'`. Obtuve 3, 4, 5, 5, 2, 3, 4, 5, 1 y 2 respectivamente. Solo verifica día semanal, sin acreditar festivos.

## Archivos que puedes tocar

`src/plazos/calendario.ts`, `src/plazos/calculo.ts`, `tests/plazos/calendario.test.ts`, `tests/plazos/calculo.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Calendario con fuentes sintéticas, sedes ajenas, ámbitos omitidos, coincidencias, años y versiones. Cálculo con listas confirmadas vacías: 2024-01-31 más un mes da 2024-02-29 y desde esa fecha más un año da 2025-02-28. 2026-07-31 más un día ordinario da 2026-09-01 y urgente da 2026-08-03. 2026-12-23 más un día da 2027-01-07. Marca como festivos sintéticos nacional el 7, autonómico el 8 y local el 11 de enero de 2027 y exige vencimiento el 12. Comprueba desglose completo, aviso separado, fin de mes inhábil y todas las abstenciones del paso 3. Prueba por separado cada una de las cinco jurisdicciones y una desconocida. Comprueba presentación estrictamente posterior, saltos por festivo y fin de semana, urgencia y vencimiento cubierto con fecha de presentación null al faltar el año siguiente. Prueba también negativa, cero, fecha imposible y cantidad fuera de rango.
- `TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/plazos`, `TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test -- tests/plazos`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/plazos/calendario.ts,src/plazos/calculo.ts`.

## Aceptación

- Órdenes a 0 y ≥ 85 % por fuente (regla 8g). Mismo resultado en ambas zonas, sin fecha útil para el tramo que carece de fuentes, sin persistencia ni afirmación de validez jurídica. RESULTADO identifica alcance sintético y las verificaciones pendientes. Solo archivos permitidos, ninguna llamada a APIs.

## Dudas para el coordinador

Queda pendiente la fuente de sede aplicable si tribunal y profesional difieren. Mientras no se confirme, exige abstención en ese supuesto.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
