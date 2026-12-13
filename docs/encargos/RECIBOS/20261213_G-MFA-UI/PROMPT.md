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

# G-MFA-UI · Completar el alta y la verificación TOTP en el acceso local y externo

Complejidad: alta (continuidad del compositor, accesibilidad y dos recorridos de acceso)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Requiere solo G-MFA, integrada en `9f5a9dc`. Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:80-87,92`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245`, D7, D33 y D35 en `docs/DECISIONES.md`. `rg -ni 'segundo factor|TOTP' docs/` y `pjm search "segundo factor"` confirman la decisión del propietario de 13/12/2026. Lee `docs/conocimiento/paginas/trampas-encargos.md`. Por el desglose de coordinación, la entrega de códigos, la recuperación y el restablecimiento por el titular quedan para G-MFA-UI-RECUPERACION. Los demás recorridos y configuración quedan fuera.
- `web/lib/cuenta/acceso.ts:58-72` devuelve 202 en alta y entrada. `web/lib/cuenta/auth.ts:63` devuelve `/cuenta/mfa` al proveedor. `web/app/api/cuenta/mfa/route.ts:5-15` delega en `web/lib/cuenta/mfa.ts:11-22,128-145,160-202` y `web/lib/cuenta/sesion.ts:46-61`. El primer factor abre un reto, solo la confirmación abre sesión. `web/recorridos/utiles.ts:31-65` ya confirma las altas por API. `web/playwright.config.ts:10-41` ya aporta la clave efímera.
- `web/componentes/cuenta/Acceso.tsx:26-48,119-170,195-247` espera 200/201. `web/app/mesa/page.tsx:35-51` conserva la clave de `Consulta` al refrescar la mesa nueva. `web/componentes/Consulta.tsx:189-200` mantiene el texto en el compositor. `web/recorridos/cuenta.spec.ts:16-57,129-156` exige recuperar las conversaciones y conservar la pregunta móvil sin enviarla. Una navegación completa en el flujo local perdería el texto.

## Lo que hay que hacer

1. Empieza por `web/pruebas/cuenta-mfa-ui.test.tsx` en jsdom con el patrón de `web/pruebas/inicio.test.tsx:1-16`. Prueba `useAcceso` en un contenedor accesible y la página con su componente. Registra el rojo del 202 y de la pantalla ausente antes de implementar. Lee las guías locales de Next sobre páginas y `useRouter`.
2. En `Acceso.tsx`, solo POST de alta o entrada con 202 y JSON estricto `{mfa:true}` sustituye los campos de credenciales por `SegundoFactor` dentro del mismo `Dialogo` con título «Verificación en dos pasos». Descarta correo y contraseña. Restablece el estado pendiente. No refresques ni muestres sesión activa aún. Conserva cierre de sesión, acceso externo y errores del primer factor. Tras confirmación correcta, cierra el diálogo y llama una vez a `router.refresh()`. Mantén en memoria el texto no enviado sin copiarlo en URL, almacenamiento ni peticiones.
3. En `web/app/cuenta/mfa/page.tsx` exporta por defecto `PaginaMfa`, con título «Verificación en dos pasos» y el mismo componente cliente `SegundoFactor({ alCompletar, alCancelar }: { alCompletar?: () => void, alCancelar?: () => void })`. La página de retorno externo lo monta sin callbacks. Tras confirmar en esta página usa `router.replace("/mesa")`. En el diálogo usa los callbacks locales. No importes criptografía de servidor en el cliente.
4. Al montar, `POST /api/cuenta/mfa` con JSON `{accion:'preparar'}` y `cache:'no-store'`. Evita solicitudes duplicadas y respuestas tardías al desmontar. Valida con zod solo 200 y `{modo:'alta',semilla}` con Base32 `/^[A-Z2-7]{32}$/` (contrato en `web/recorridos/utiles.ts:38-42`) o `{modo:'verificar'}`. Solo en alta muestra la «Clave de configuración» manual y las instrucciones para la aplicación autenticadora. Nunca envíes la semilla a terceros ni la guardes en URL, registros, almacenamiento, analítica o capturas.
5. Campo «Código de verificación», texto con `inputMode="numeric"` y `autoComplete="one-time-code"`. Conserva ceros iniciales y exige `/^[0-9]{6}$/` (`web/lib/cuenta/mfa.ts:11-14`). Botón «Verificar» envía únicamente `{accion:'confirmar',codigo}` al mismo POST. Solo 200 con identidad válida `{id,correo}` (UUID y correo) completa. Anuncia errores propios con `role="alert"`, limpia el código tras error, permite reintentar o volver a empezar si caduca, indica espera con 429 y evita duplicar envíos. Foco en el campo y uso por teclado. «Cancelar» llama a `DELETE /api/sesion` (`web/app/api/sesion/route.ts:9-17`). Tras 200 vuelve a la mesa en la página, en el diálogo vuelve al acceso local sin enviar la consulta. Descarta los datos al cerrar, también con Escape. No canceles un reto ya confirmado ni cierres la nueva sesión al desmontar.
6. En `web/recorridos/cuenta.spec.ts` adapta solo los dos casos de las líneas 16 y 129. Tras cada primer factor usa el formulario real de segundo factor. En alta obtén la clave manual sintética visible, en reentrada verifica que no se vuelve a mostrar. Guarda la semilla solo en memoria de esa prueba. Usa `decodificarBase32(s:string)` y `codigoTotp(semilla:Buffer,ahora:Date)` de `web/lib/cuenta/totp.ts:10-22,33-51`. Para la reentrada emplea un intervalo posterior al consumido, esperando solo hasta el cambio de intervalo de 30 segundos si hace falta. Cuenta ese intervalo en el tiempo del caso de reentrada. No desactives la protección de reutilización. Comprueba que aún no hay sesión antes de confirmar. Mantén las aserciones de cookie, historial, cierre, recuperación de conversación y móvil con texto intacto y cero peticiones al chat. Evita capturas automáticas o manuales mientras haya claves o códigos visibles. Conserva las capturas previas y posteriores y las pruebas de accesibilidad.

## Añadido por el coordinador

- `/cuenta/mfa` debe funcionar cargada en frío, con solo la cookie del reto y sin pasar por `Acceso.tsx`: es la entrada
  del callback de Google y Microsoft (`auth.ts` devuelve `'/cuenta/mfa'`), la de las cuentas verificadas, y ningún
  recorrido la cubre. Añade su prueba en `web/pruebas/cuenta-mfa-ui.test.tsx`: la página montada solo con el reto
  muestra el alta o la verificación según el estado, y sin reto válido envía a la entrada.

- La validación del 200 de confirmación admite campos de más: G-MFA-RECUPERACION añade `codigosRecuperacion` en el
  alta. Valida `{id, correo}` sin `.strict()` e ignora el resto (su pantalla es de G-MFA-UI-RECUPERACION).

## Comprobación previa

- En `main` (`9f5a9dc`), `rg -n 'SegundoFactor|cuenta/mfa|202' web/componentes/cuenta/Acceso.tsx` dio rc 1. `node -e 'const fs=require("fs"); for (const f of ["web/app/cuenta/mfa/page.tsx","web/componentes/cuenta/SegundoFactor.tsx"]) console.log(f,fs.existsSync(f))'` devolvió false para ambos. La página de destino no existe y los dos flujos de navegador esperan la sesión antes de aportar TOTP. Los fallos de navegador proceden de `docs/encargos/RECIBOS/20261213_G-MFA/REVISION.md:13-16`.

## Archivos que puedes tocar

`web/app/cuenta/mfa/page.tsx`, `web/componentes/cuenta/Acceso.tsx`, `web/componentes/cuenta/SegundoFactor.tsx`, `web/pruebas/cuenta-mfa-ui.test.tsx`, `web/recorridos/cuenta.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Vitest con página, acceso y segundo factor. Cubre ambas ramas, primer factor fallido, 202 malformado, rechazo de 200/201 en el primer POST, reto inválido, preparación, confirmación, cero inicial, respuestas no JSON, 401, 403, 429 y 503, desconexión, cancelación, doble clic, limpieza, foco, teclado y etiquetas. Verifica rutas y cuerpos exactos, retorno externo, cierre de sesión, diálogo reabierto y refresco local solo tras confirmar. Prueba ambas funciones de retorno y sus alternativas de página.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `pnpm -C web mutar --mutate 'componentes/cuenta/Acceso.tsx,componentes/cuenta/SegundoFactor.tsx'` y `pnpm -C web exec playwright test cuenta.spec.ts --list -g 'el alta abre una sesión|en móvil el acceso desde el compositor'`. No arranques servidores. El listado solo acredita descubrimiento.
- PENDIENTE DEL COORDINADOR: con los puertos reservados y build actual, `pnpm -C web exec playwright test cuenta.spec.ts -g 'el alta abre una sesión|en móvil el acceso desde el compositor'`.

## Aceptación

- Órdenes a cero, ≥ 85 % por componente (regla 8g), página montada por test y build. El coordinador confirma los dos recorridos aprobados en navegador. RESULTADO distingue descubrimiento y ejecución. Solo los archivos permitidos, sin APIs externas ni cuentas reales.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
