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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# D3-CLIENTES · Advertir de posibles conflictos de intereses y registrar la decisión del abogado

Complejidad: muy alta (secreto profesional, referencias históricas, revisión humana y concurrencia)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,67-73`, sin spec propia, `docs/empresa/plan-de-empresa.md:166,402`, D7, D27 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/despacho-normas.md:20-21` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'D3-CLIENTES|conflicto de intereses' docs/` y `pjm search "conflictos"` remiten a #0036 y A13-02. D0 figura cerrada con comprobaciones pendientes.
- D3-CONFLICTOS-REGLAS integrada en `f009b6d`. Reutiliza `interviniente`, `Interviniente`, `Aviso` y `compararIntervinientes` de `web/lib/clientes/conflictos.ts:20-35,52-79`. La conservación de antecedentes que hoy se pierden al retirar fichas corresponde a D3-ANTECEDENTES, del coordinador.
- Fuente `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:171-200,243-244`, EGAE arts. 21, 22 y 51. Solo cotejo interno del despacho. El artículo 13 del Código Deontológico está sin verificar. No lo cites ni deduzcas un plazo de conservación. No emitas dictamen jurídico.
- `web/lib/clientes/registro.ts:27-34,139-175` cifra y permite retirar fichas de contactos. `web/lib/expedientes/contrato.ts:120-139` no distingue representante ni grupo. `web/lib/expedientes/ficha.ts:22-65` conserva las partes al perder el enlace, pero sustituir la ficha no crea un archivo histórico completo. `web/migraciones/018_clientes.sql:2-21` y `023_c_ficha_asunto.sql:1-7` son de solo lectura.
- PENDIENTE DEL COORDINADOR: resolver #0036 y aprobar el alcance mínimo y el modo de cotejo interno de D0:243 antes de habilitar datos reales. PENDIENTE DEL PROPIETARIO: texto literal del Código, base jurídica, conservación, gestión de autorizaciones escritas y visto bueno legal del Plan 8. Solo ejemplos sintéticos en esta entrega.

## Lo que hay que hacer

1. Empieza por las pruebas de registro y de la interfaz. Importa de `web/lib/clientes/conflictos.ts` el contrato `Interviniente` con `{papel:'cliente'|'contrario'|'representante'|'procurador'|'perito'|'otro',nombre:string,documento:string|null,grupo:string|null}` y `compararIntervinientes(consulta:Interviniente, antecedentes:readonly Interviniente[]):Aviso`. No cambies ese módulo. Los campos presentes siguen `web/lib/clientes/contrato.ts:10-16`.
2. De `web/lib/expedientes/contrato.ts:120` conserva sin traducción los cinco papeles cliente, contrario, procurador, perito y otro. Las fichas de contactos aportan cliente y nombre, las partes de D1 aportan papel y nombre. Para ambos usa null en documento y grupo si se desconocen. No inventes representante a partir de procurador. Sociedades del mismo grupo y representantes solo se detectan si la consulta los declara. El resultado muestra siempre `revision_necesaria` como obligación de revisar, con `posible_coincidencia` adicional si procede.
3. Crea `web/migraciones/027_c_conflictos.sql`. Usa el siguiente libre en `main` cuando se lance (hoy 025 es de G-MFA-RECUPERACION); el coordinador lo fija al integrar. La ruta indicada refleja la numeración del árbol actual y no reserva número. Si cambia, el coordinador renumera antes de lanzar (`web/lib/bd/migraciones.ts:8-23`). En la migración crea `decisiones_conflicto` con `id uuid PRIMARY KEY`, `despacho_id` y `expediente_id` UUID con FK compuesta a expediente, `actor_id uuid REFERENCES cuentas`, `creada timestamptz DEFAULT now()`, `evidencia_cifrada bytea`, todo NOT NULL. Una fila por decisión confirmada. Sigue el patrón actual de la aplicación con `conExpediente` y consultas a `decisiones_conflicto` siempre con `despacho_id` derivado del recurso autorizado, también por id de decisión. No atribuyas a la tabla una política RLS inexistente. Sin decisión automática ni datos personales de terceros en claro. No implementes purga ni alteres el borrado de otras fichas.
4. En `web/lib/clientes/revision.ts` exporta `comprobarConflictos(a:Asunto, entrada:Consulta):Promise<Vista>` y `registrarDecision(a:Asunto, entrada:Decision):Promise<{id:string}>`. `Consulta` contiene `interviniente`, `accesoEsperado` UUID, `compartidoEsperado` boolean y `sinTerceros:true`. `Decision` añade `revision`, `decision:'aceptar'|'pedir_autorizacion'|'rechazar'`, `referenciaEscrita:string|null` con la misma cota de nombre y `confirmada:true`. Ambos métodos llaman a `conExpediente` y `comprobarAlcance` (`web/lib/expedientes/permisos.ts:11-47` y `escritura.ts:51`). Deriva despacho del expediente autorizado, nunca de la petición. La cuenta y la asignación deben seguir vigentes.
5. Coteja en servidor contra clientes, partes de fichas de asunto y antecedentes registrados en decisiones del mismo despacho, actuales y pasados, incluido el propio asunto y los expedientes cerrados, sin filtrar por fecha ni estado. Restringe a los expedientes autorizados por membresía y titularidad o asignación a compartido según `permisos.ts:11-29`. No descifres asuntos no autorizados. Una consulta SQL parametrizada con filtro de despacho en todas las ramas y orden estable obtiene una sola instantánea. Usa los formatos y contextos de descifrado de `ficha.ts:22-55` y `registro.ts:27-34`. Solo proyecta identidad y papel, nunca narraciones, documentos, cuestiones ni direcciones. Si falta una clave o falla integridad, detén la operación. No concedas acceso a otros expedientes. Para asuntos sin permiso individual nunca devuelvas datos, ids, lista, conteos, papel ni motivos específicos de otros asuntos. Muestra siempre el aviso idéntico «Revisión interna necesaria», haya o no asuntos reservados. No confirmes cobertura completa del historial previo.
6. `Vista` contiene solo el aviso autorizado y `revision`, una huella HMAC-SHA256 opaca sobre versión de regla, actor, asunto, entrada validada, versiones de antecedentes autorizados ordenados, resultado autorizado y el texto genérico constante. Ningún id, recuento, cambio ni otro dato de expedientes sin acceso interviene en la huella. Deriva la subclave de `claveDe(c, expediente)` (`web/lib/documentos/registro.ts:23-32`) separando propósitos `conflictos/v1/revision` y `conflictos/v1/evidencia`. Antes de registrar repite la comprobación bajo bloqueo, rechaza con 409 si la revisión difiere y evita una segunda confirmación de la misma vista. En la transacción cifra entrada, resultado, revisión, referencia y decisión con `cifrar` de `web/lib/integraciones/cifrado.ts:11-28` y contexto de despacho, asunto, actor e id. Anota en actividad solo «Registró una decisión de conflicto». El registro acredita lo decidido por la persona, nunca acredita autorización escrita ni habilita actuar o enviar.
7. En `web/app/api/expedientes/[id]/clientes/conflictos/route.ts` usa `conClientes` de `web/lib/clientes/api.ts:11-29`, `cuerpo` y `json` privados. POST con unión estricta por `accion:'comprobar'|'decidir'` según el paso 4. Responde 200 con Vista o 201 con id respectivamente, 400 entrada inválida, 401 sin sesión, 403 origen ajeno, 404 recurso ajeno o inexistente, 409 revisión o permisos desfasados y 503 genérico ante fallo interno. Nunca registres consultas, motivos ni excepciones con datos.
8. Monta `<Conflictos key={"conflictos-" + id} expediente={expediente} />` junto a `FichaAsunto` en `web/app/expedientes/[id]/page.tsx:32-34` con clave distinta de sus hermanos. En `web/componentes/clientes/Conflictos.tsx` muestra «Comprobar conflicto», campos del paso 1, advertencia de prueba, revisión de resultados y límites históricos. Muestra siempre «Revisión interna necesaria» y «El historial de clientes retirados no se conserva» (`web/lib/clientes/registro.ts:172` borra la fila). La eventual conservación queda para D3-ANTECEDENTES. Para cualquier desenlace exige elección expresa sin valor por defecto y botón «Registrar decisión». Sin alta por consultar. Invalida la revisión al editar o recibir 409. Ignora respuestas tardías al cerrar o cambiar de asunto. Sin almacenamiento de navegador, URL con datos ni mensajes de conformidad automática.

## Comprobación previa

- En `main` (`79333a7`) ejecuté `rg -n 'comprobarConflictos|decisiones_conflicto|posible coincidencia' web/{lib,componentes,migraciones}` y obtuve rc 1. `web/lib/clientes/registro.ts:157` alude al conflicto de alta de una ficha. No implementa el cotejo del Plan 6. `ls web/migraciones/ | tail -3` terminó en `024_e_mfa.sql`.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {compararIntervinientes}=require("./web/lib/clientes/conflictos.ts"),a={papel:"cliente",nombre:"Prado Sol",documento:null,grupo:null}; console.log(compararIntervinientes({...a,papel:"representante"},[a]))'`. El resultado fue `{estado:'posible_coincidencia',revision_necesaria:true,motivos:['nombre','representante']}`. La regla integrada no registra decisiones por sí misma.

## Archivos que puedes tocar

`web/migraciones/027_c_conflictos.sql`, `web/lib/clientes/revision.ts`, `web/app/api/expedientes/[id]/clientes/conflictos/route.ts`, `web/componentes/clientes/Conflictos.tsx`, `web/app/expedientes/[id]/page.tsx`, `web/pruebas/clientes-revision.test.ts`, `web/pruebas/clientes-conflictos-ui.test.tsx`, `tmp_codex/RESULTADO.md`.

## Tests

- `clientes-revision.test.ts` ejercita repositorio, migración y ruta en Postgres real, esquemas aleatorios de `web/pruebas/aislamiento.ts`. Dos despachos y una cuenta en ambos, asuntos reservados y compartidos, cambio de asignación, histórico conservado, autorización escrita como referencia, cifrado, sobre trasplantado, ocultación de terceros, cambios entre consulta y confirmación, doble confirmación concurrente y rollback de actividad. Cuenta y expediente ajenos nunca reciben registros. Con SQL directo inspecciona la tabla y los bytes del sobre para descartar que nombre, documento o grupo queden en claro. Prueba que insertar o modificar un asunto reservado deja idénticos el aviso, el resultado y la huella, y que un antecedente autorizado cerrado se considera. `clientes-conflictos-ui.test.tsx` cubre página y componente, teclado, avisos, confirmación, edición, cierres y errores.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `pnpm -C web mutar --mutate 'lib/clientes/revision.ts'` y `pnpm -C web mutar --mutate 'componentes/clientes/Conflictos.tsx,app/api/expedientes/[[]id[]]/clientes/conflictos/route.ts'`. Verifica que el informe incluye la ruta dinámica.

## Aceptación

- Órdenes a cero y ≥ 85 % por fuente puntuable (regla 8g), sin datos de cliente en registros generales, sin red externa, cambios de controles ni archivos adicionales. RESULTADO separa el ensayo sintético, los históricos no reconstruibles y la aprobación legal pendiente.

## Dudas para el coordinador

¿Qué procedimiento completará los históricos anteriores y las referencias de autorización en D3-ANTECEDENTES? Hasta resolver #0036 y el visto bueno legal limita la entrega a pruebas sintéticas.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
