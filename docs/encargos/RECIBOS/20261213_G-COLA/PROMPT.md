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

# G-COLA · Concesiones de trabajo y conciliación de efectos externos en Postgres

Complejidad: muy alta (concurrencia, aislamiento, recuperación tras caída e idempotencia por etapa)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- G-APROBACION-PERSISTIR integrada en `dc4a978` generaliza la prueba de aislamiento (`tests/expediente/bd/aislamiento.db.test.ts:78-85`) y aporta `crearEntorno({ conexiones: 2 })` en `tests/expediente/bd/entorno.ts:57-73`. G-IDEMPOTENCIA se integró en `e820c8f`. Reutiliza `EntradaEtapa` (variantes `documento` y `conjunto`) y `claveEtapa` de `src/expediente/dominio/idempotencia.ts:14-60` sin modificar el dominio.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:47-56,78-79,88`, D7, D33 y D35 en `docs/DECISIONES.md`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:77-80,87-97,214-227`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'cuarentena|SKIP LOCKED|idempotencia por etapa' docs/` lleva a esas cláusulas. `pjm search "idempotencia"` sin coincidencias.
- `src/expediente/dominio/huellas.ts:11-18` ya exporta `sha256` y `huella`. `src/expediente/bd/conexion.ts:15-47` delimita cada operación. `src/salida/registro.ts:3-16` registra salidas completadas y no resuelve el resultado de una petición incierta. Esta tarjeta no realiza envíos.

## Lo que hay que hacer

1. Empieza por las pruebas de integración indicadas abajo, registra los rojos y trabaja por ciclos. En `src/expediente/bd/cola.ts` importa `claveEtapa(entrada:EntradaEtapa):string` y `EntradaEtapa` del dominio de G-IDEMPOTENCIA. Usa esa función para el identificador de trabajo. No guardes su entrada, citas ni contenido de cliente en la fila.
2. Tipos públicos de `cola.ts`. Un único efecto lógico por trabajo.

```ts
type Concesion = { clave: string; generacion: number; trabajador: string; venceEn: Date }
type Referencia = { clave: string; generacion: number; efectoId: string }
type Resultado = { tipo: 'confirmado'; huellaResultado: string } | { tipo: 'no_ejecutado' } | { tipo: 'desconocido' }
```

3. Crea `db/motor/004_trabajos.sql` (el siguiente libre en `db/motor/`, tras `003_claves.sql` de G-CLAVES-PERSISTIR). El coordinador renumera según el árbol de lanzamiento (`docs/encargos/RECIBOS/20261213_D1-ASUNTOS/ENCARGO.md:25`). Tabla `expediente.trabajos` con PK (despacho_id, expediente_id, clave), FK compuesta a asuntos, creado, estado, generacion, intentos, max_intentos, trabajador, vence_en, efecto_id, huella_resultado, `cancelado_en timestamptz` nullable y `conciliacion_pendiente boolean NOT NULL DEFAULT false`. Generación e intentos empiezan en cero. Restringe estados a `pendiente, concedido, incierto, completado, cancelado, cuarentena`. Son estados internos de cola. ENABLE y FORCE RLS con USING y WITH CHECK por `expediente.autorizado`. Permisos SELECT/INSERT/UPDATE solo al rol expediente, siguiendo `db/motor/001_esquemas.sql:57-99`. Usa SQL parametrizado con `conContexto` y rol real por asunto.
4. En `src/expediente/bd/cola.ts` exporta `crearCola(pool:Pool, contexto:Contexto)`, con contexto copiado, y métodos asíncronos. `encolar(entrada:EntradaEtapa,maxIntentos:number)` exige `entrada.despachoId === contexto.despachoId` y `entrada.expedienteId === contexto.asuntoId` (`src/expediente/bd/conexion.ts:4-8`), devuelve la clave estable y nunca reinicia una fila existente. `tomar(trabajador:string,duracionMs:number)` devuelve `{clave,generacion,trabajador,venceEn}` o null. En una transacción selecciona por creado y clave con `FOR UPDATE SKIP LOCKED` y actualiza con RETURNING. Admite pendientes y concesiones vencidas sin efecto pendiente solo con presupuesto, que en todo el encargo significa `intentos < max_intentos`. Incrementa generación e intentos en cada concesión. Duraciones y límites enteros positivos seguros, parametrizados sin cifras de producción.
5. `latir(concesion,duracionMs)` renueva desde el reloj de BD. `completar(concesion,huellaResultado)` publica solo la huella y `fallar(concesion)` devuelve a pendiente si quedan intentos. Las tres y `iniciarEfecto` exigen en la escritura estado concedido, misma pareja, clave, generación y trabajador, y `vence_en > clock_timestamp()` tras adquirir el bloqueo. Sin fila, error `Concesión no vigente`. Al agotar intentos por fallo o por caducidad pasa a cuarentena incluso sin otro trabajo disponible. Añade `recuperarVencidas(): Promise<number>`. Sin necesidad de tomar otro trabajo, usa el reloj de BD para pasar a cuarentena las concesiones caducadas (`estado='concedido'`, `vence_en <= clock_timestamp()`) que agotaron intentos, sin efecto pendiente, y devuelve el número de filas cambiadas. Limpia trabajador y vencimiento, sin reabrir terminales. Las vencidas que conservan presupuesto pueden retomarse con generación nueva según el paso 4. Prueba que una segunda recuperación no cambia nada. `cancelar(clave)` cancela pendiente o concedido, invalida la concesión y nunca reabre terminales.
6. `iniciarEfecto(concesion)` debe confirmar antes del envío una clave de idempotencia estable derivada del trabajo y pasar a incierto, con `conciliacion_pendiente=true` y sin nueva concesión automática. Devuelve `{clave,generacion,efectoId}`. `conciliar(referencia,resultado)` exige esa identidad y estado incierto bajo bloqueo. Con `{tipo:'confirmado',huellaResultado}` completa una vez, con `{tipo:'no_ejecutado'}` permite reintento con la misma clave externa si queda presupuesto, con `{tipo:'desconocido'}` conserva incertidumbre. No aceptes respuesta antigua tras otra generación. `cancelar` fija `cancelado_en` con hora del servidor. Si se cancela durante incertidumbre conserva `conciliacion_pendiente=true`. En cancelado admite únicamente registrar la conciliación del efecto pendiente con la misma referencia, sin reencolar ni publicar resultado. Al resolver confirmado o no_ejecutado limpia `conciliacion_pendiente`, con desconocido la conserva. No hay red ni repetición por timeout. Fija un único efecto lógico por trabajo y explica esta decisión conservadora en RESULTADO. Usa `Concesion` en los métodos del trabajador, `Referencia` como devolución de iniciarEfecto y `conciliar(referencia:Referencia,resultado:Resultado)`.

| Estado | Operación válida | Siguiente estado |
| --- | --- | --- |
| pendiente | tomar | concedido |
| concedido vigente | latir / completar / iniciarEfecto | concedido / completado / incierto |
| concedido vigente | fallar | pendiente si quedan intentos, cuarentena si se agotaron |
| concedido vencido | recuperar al tomar | concedido con generación nueva si quedan intentos, cuarentena en otro caso |
| pendiente o concedido | cancelar | cancelado |
| concedido vencido sin presupuesto | recuperarVencidas | cuarentena incluso sin otro trabajo |
| incierto | conciliar confirmado | completado |
| incierto | conciliar desconocido | incierto |
| incierto | conciliar no_ejecutado | pendiente con presupuesto, cuarentena sin presupuesto |
| incierto | cancelar | cancelado con efecto por conciliar, sin publicación posterior |
| incierto | fallar | rechazo sin cambio |
| cancelado, completado, cuarentena | ninguna transición | terminal, solo constancia de conciliación pendiente en cancelado |

Rechaza toda transición no indicada. El duplicado de encolar es una lectura idempotente.

7. Acceso ajeno e inexistencia indistinguibles para la futura traducción a 404. Impide que un rol sin membresía lea o modifique la cola. Nunca guardes cuerpos ni mensajes de error libres.

## Comprobación previa

- En `main` (`9f5a9dc`), `ls db/motor` dio `001_esquemas.sql`, `002_aprobaciones.sql` y `003_claves.sql`. Ejecuté `rg -ni 'SKIP LOCKED|\btrabajos\b|\blease\b|cuarentena' db/motor src/expediente`, rc 1. `node -e 'const fs=require("fs");for (const f of ["src/expediente/bd/cola.ts","src/expediente/dominio/idempotencia.ts"])console.log(f,fs.existsSync(f))'` devolvió `false` para la cola y `true` para idempotencia. Existe la dependencia, sigue faltando la cola.

## Archivos que puedes tocar

`db/motor/004_trabajos.sql`, `src/expediente/bd/cola.ts`, `tests/expediente/bd/cola.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Recorre con pruebas parametrizadas cada combinación de estado y operación de la tabla, con todos los resultados de conciliación, rechazos sin cambio y cancelado con y sin conciliación pendiente. Prueba `recuperarVencidas` con la última concesión caducada y sin presupuesto como único trabajo, el número devuelto, repetición a cero, vigentes intactas y recuperación con presupuesto al tomar. En Postgres usa `crearEntorno({ conexiones: 2 })`, `migrar` y limpieza de `tests/expediente/bd/aislamiento.db.test.ts:35-53`. Dos consumidores concurrentes, fila bloqueada saltada, misma clave encolada dos veces, latido, vencimiento forzado por SQL de prueba sin esperas, recuperación, escritura tardía incluso del mismo trabajador, fallo y agotamiento por caída, cancelación, caída tras marcar efecto, conciliación concurrente y tardía, roles y asuntos cruzados. Comprueba persistencia entre instancias y ausencia de roles y bases residuales.
- `GIT_DIR=/nonexistent pnpm test -- tests/expediente/dominio/idempotencia.test.ts tests/expediente/bd/cola.db.test.ts tests/expediente/bd/aislamiento.db.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/expediente/bd/cola.ts`.

## Aceptación

- Órdenes a 0 y ≥ 85 % por fuente (regla 8g), Postgres ejecutado y limpieza acreditada. No hay doble publicación ni reenvío incierto. Solo archivos permitidos. Ninguna llamada a APIs.

- RESULTADO explica el efecto único por trabajo y distingue el límite de intentos y la duración configurables de los límites técnicos de entrada.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
