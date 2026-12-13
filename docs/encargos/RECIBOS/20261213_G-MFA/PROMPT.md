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

# G-MFA · Exigir segundo factor antes de abrir la sesión de despacho

Complejidad: muy alta (alta, acceso local y externo, persistencia cifrada y cambios de contrato web)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Núcleo de G-MFA. El coordinador reserva a G-MFA-RECUPERACION los códigos y el restablecimiento en la migración 025 y a G-MFA-UI la página, componentes y recorridos de navegador. Orden de integración 024, recuperación, interfaz. No desplegar este cambio sin las dos entregas siguientes.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:80`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245`, D7, D33 y D35 en `docs/DECISIONES.md`. `rg -ni 'MFA|TOTP|passkey' docs/superpowers` y `pjm search "MFA"` separan P1-SSO (Plan 8, línea 86) del segundo factor de esta tarjeta. `docs/empresa/plan-de-empresa.md:462` pide recuperación controlada. Lee `docs/conocimiento/paginas/trampas-encargos.md`.
- El alta local crea membresía de titular (`web/lib/cuenta/acceso.ts:14-33`) y la externa también (`web/lib/cuenta/identidad.ts:59-72`). El alcance cubre ambas desde la primera entrada. Google y Microsoft pasan por `web/lib/cuenta/auth.ts:55-64`. `web/lib/cuenta/sesion.ts:39-56` crea y publica la sesión tras confirmar la transacción. `web/componentes/cuenta/Acceso.tsx:26-48,156-170` interpreta 200/201 como acceso completo.
- Decisiones del propietario (13/12/2026): TOTP único en la beta; al activarlo se cierran las sesiones abiertas y el usuario configura el factor al entrar. La recuperación usa diez códigos de un solo uso, mostrados una sola vez, y restablecimiento por el titular para un miembro de su despacho con anotación en actividad. Las passkeys se aplazan. Ningún cambio sobre cuentas reales.

## Lo que hay que hacer

1. Empieza por el contrato de acceso en Vitest. Usa esquemas aleatorios de `web/pruebas/aislamiento.ts` y credenciales sintéticas. La migración nueva `024_e_mfa.sql` sigue a `023_c_ficha_asunto.sql`, el último número en este árbol. Si otro carril toma el número, el coordinador renumera (`docs/encargos/RECIBOS/20261213_D1-ASUNTOS/ENCARGO.md:25`). Define `factores_mfa` por cuenta con semilla cifrada y último intervalo aceptado (ambos nulos mientras no se inscriba) con `fallos integer NOT NULL DEFAULT 0` y `ventana_inicio timestamptz`, y `retos_mfa` por huella única, cuenta, vencimiento y semilla de alta cifrada opcional. Ambas FK a cuentas llevan `ON DELETE CASCADE`. Al retirar una identidad mediante el marcador de `web/lib/cuenta/identidad.ts:23-31` elimina factor y retos con un trigger `AFTER UPDATE OF correo ON cuentas FOR EACH ROW WHEN (NEW.correo LIKE 'retirada:%')` que borra `factores_mfa` y `retos_mfa` de `NEW.id` (`identidad.ts:26`). La migración debe dejar sin validez las sesiones previas al segundo factor, sin borrar cuentas. Ensáyalo solo en esquema de prueba.
2. En `web/lib/cuenta/totp.ts` exporta `codigoTotp(semilla: Buffer, ahora: Date): string` para los vectores y el ayudante de `web/recorridos/utiles.ts:25`, y `verificarTotp(semilla:Buffer,codigo:string,ahora:Date,ultimo:bigint|null):bigint|null`. Perfil propuesto de RFC 6238, secciones 4 y 5 y apéndice B, y RFC 4226, sección 5: HMAC-SHA-1, paso de 30 segundos, seis dígitos incluidas posiciones cero y semilla aleatoria de 20 bytes. Acepta únicamente el intervalo actual y el anterior aún no consumidos, comparación de tiempo constante. Comprueba con vectores estándar sin exponer factores reales. Usa Base32 estándar sin relleno para el alta manual. Exporta también `decodificarBase32(s: string): Buffer` en `totp.ts` para el ayudante de recorridos y G-MFA-RECORRIDOS. Comprueba los vectores Base32 de RFC 4648, sección 10, en su forma sin relleno (por ejemplo `MZXW6` da `foo` y `MZXW6YTBOI` da `foobar`).
3. En `web/lib/cuenta/mfa.ts` implementa `iniciarReto`, `prepararAlta` y `confirmarReto`. El primer factor correcto crea un reto de un uso ligado en servidor a la cuenta. Usa la entropía, huella y atributos de `sesion.ts:8-19,42` con cookie distinta `__Host-cotejo-mfa`, publicada tras commit. Caducidad propuesta del reto de cinco minutos. Por instrucción de coordinación del 13/12, máximo de cinco errores por cuenta en cinco minutos, compartido entre retos y sin reiniciar al renovar. Al iniciar el primer reto usa `INSERT INTO factores_mfa (cuenta_id) VALUES ($1) ON CONFLICT DO NOTHING`. Bajo bloqueo de esa fila reinicia en SQL `fallos=0, ventana_inicio=NULL` cuando `ventana_inicio + interval '5 minutes' <= now()`. Al primer fallo fija `ventana_inicio` con la hora de la base. Incrementa en SQL y confirma el contador incluso al rechazar. Al llegar al límite deniega sin verificar más códigos hasta terminar la ventana. Aplica también antes del alta. Codifica la semilla en una cadena Base32 antes de cifrar (`cifrado.ts:11` recibe string). Cifra las semillas con `cifrar/descifrar` de `web/lib/integraciones/cifrado.ts:11-32`, clave de servidor separada para MFA de 32 bytes (requisito de ese módulo) y contexto de propósito, cuenta y reto o factor. Lee `WEB_MFA_KEY` de forma perezosa en cada petición, solo en servidor, nunca al importar. Inyéctala aleatoriamente en pruebas. Verifica que el build sin ella funciona. Sin configuración válida falla cerrado. No uses servicios QR ni almacenes del navegador.
4. Adapta `acceso.ts` y `auth.ts` para iniciar el reto tras autenticar, manteniendo la separación de cuentas provisionales y verificadas. Alta e inicio locales devuelven 202 con `{mfa:true}`. El callback externo (`auth.ts:55-64`) devuelve la cadena `'/cuenta/mfa'` (redirección de Auth.js) tras crear el reto y la cookie, sin abrir sesión. Mantén la rama de fallo. No publiques sesión ni identidad final hasta verificar. En `sesion.ts` deja `abrirSesion` como función interna, no exportada. Expón `confirmarSegundoFactor(entrada:unknown)`, que comprueba la cookie y llama a `confirmarReto` de `mfa.ts` en la misma transacción de apertura. El llamante nunca aporta funciones de validación ni cuentas. Mantén la validación del cuerpo y construcción de la respuesta en `mfa.ts` para poder añadir la recuperación en el siguiente encargo. Cerrar sesión también cancela el reto y borra ambas cookies. No mantengas un emisor público que permita saltarse el segundo factor.
5. `POST /api/cuenta/mfa` con `mismoOrigen`, `cuerpo` y unión zod estricta `{accion:'preparar'}` o `{accion:'confirmar',codigo:string}`. Cuenta derivada del reto. Preparar devuelve `{modo:'verificar'}` o, solo en alta pendiente, `{modo:'alta',semilla}` de ese reto. Nunca devuelve una semilla ya inscrita. Confirmar bloquea cuenta y reto, comprueba vigencia, membresía, límite y factor, guarda el intervalo, al confirmar el alta revoca las sesiones anteriores, consume los retos competidores y abre una única sesión en la misma transacción. Registra los fallos incluso si se rechaza la confirmación. Éxito 200 con `{id,correo}`. Esta entrega no emite códigos de recuperación. Datos inválidos 400, origen ajeno 403, reto o código rechazado 401 genérico, límite 429 y fallo interno 503. `private, no-store` siempre. Sin trazas, factores, códigos ni identificadores en URL o registros generales.
6. Actualiza las pruebas de acceso e invitaciones sin perder las aserciones de #0017 y #0018. Usa el flujo completo sin excepciones de producción para pruebas. No cambies la interfaz en este encargo.
7. Compatibilidad mínima de recorridos por instrucción de coordinación del 13/12. En `web/playwright.config.ts:32-35` añade `WEB_MFA_KEY: randomBytes(32).toString('base64')` independiente junto a `WEB_TOKEN_KEY`, solo para el servidor web de pruebas (longitud de `web/lib/integraciones/cifrado.ts:7`). En `web/recorridos/utiles.ts:25-30` conserva `conCuenta(page: Page)` y su retorno de datos sintéticos. Tras POST de alta espera 202 con `{mfa:true}`. Con el mismo `page.request` haz POST a `/api/cuenta/mfa` con `{accion:'preparar'}`, exige 200 y modo alta. Usa `codigoTotp(decodificarBase32(semilla),new Date())` y confirma con POST a esa ruta y `{accion:'confirmar',codigo}`. Exige 200 e identidad de la cuenta antes de devolver los datos originales. No escribas la semilla, el código ni el cuerpo de confirmación en trazas, capturas o errores. Reserva la adaptación de altas directas de los `.spec.ts` y los recorridos de interfaz para G-MFA-RECORRIDOS.

## Añadido por el coordinador

- Los recorridos `asignaciones`, `clientes`, `correos`, `cuenta`, `documentos`, `expedientes`, `exportacion` y
  `redaccion` (`web/recorridos/*.spec.ts`) crean cuentas con POST directo a `/api/cuenta` y fallarían con el 202.
  Sustituye cada alta directa por el `conCuenta` de `utiles.ts`, que confirma el segundo factor. En `cuenta.spec.ts`,
  que prueba el propio alta, espera el 202 y completa el reto. No cambies nada más de esos archivos.
- `auth.ts` no tiene prueba propia: la puerta del 85 % puntúa el archivo entero. Cubre el callback nuevo (redirección
  a `'/cuenta/mfa'` sin abrir sesión) en `web/pruebas/google-oauth.test.ts` y `web/pruebas/microsoft-oauth.test.ts`, y
  añade `lib/cuenta/auth.ts` a la tanda de mutación.
- Tras integrar G-MFA sola, el acceso por el navegador no funciona hasta G-MFA-UI (no hay página `/cuenta/mfa` ni
  `Acceso.tsx` que trate el 202). Es una rotura planificada: el coordinador ejecuta los recorridos antes de integrar.
  No toques `Acceso.tsx` ni crees la página.

## Comprobación previa

- En `c7374f9`, `rg -ni '\b(mfa|totp|passkeys?)\b' web/{lib/cuenta,app/api/cuenta,componentes/cuenta,migraciones}` dio rc 1. `rg -n 'abrirSesion' web/lib/cuenta` localizó el uso directo tras el primer factor en `acceso.ts:16,48` y `auth.ts:62`. `web/pruebas/cuenta-acceso.test.ts:35-43` espera hoy 201 y cuenta activa. Comprobación estructural, sin abrir cuentas. La prueba funcional inicial debe exigir 202 y ausencia de sesión.

- En `8653566`, `rg -n 'decodificarBase32|WEB_MFA_KEY|cuenta/mfa' web/recorridos/utiles.ts web/playwright.config.ts web/lib/cuenta` dio rc 1. `rg -l 'conCuenta\(' web/recorridos -g '*.spec.ts' | wc -l` dio 24 archivos y `rg -n 'conCuenta\(' web/recorridos -g '*.spec.ts' | wc -l` dio 54 líneas. Las altas directas de `cuenta.spec.ts:62` y `expedientes.spec.ts:51` no pasan por el ayudante.

## Archivos que puedes tocar

`web/migraciones/024_e_mfa.sql`, `web/lib/cuenta/totp.ts`, `web/lib/cuenta/mfa.ts`, `web/lib/cuenta/acceso.ts`, `web/lib/cuenta/auth.ts`, `web/lib/cuenta/sesion.ts`, `web/app/api/cuenta/mfa/route.ts`, `web/pruebas/cuenta-totp.test.ts`, `web/pruebas/cuenta-mfa.test.ts`, `web/pruebas/cuenta-acceso.test.ts`, `web/pruebas/cuenta-invitaciones.test.ts`, `web/recorridos/utiles.ts`, `web/playwright.config.ts`, `web/recorridos/asignaciones.spec.ts`, `web/recorridos/clientes.spec.ts`, `web/recorridos/correos.spec.ts`, `web/recorridos/cuenta.spec.ts`, `web/recorridos/documentos.spec.ts`, `web/recorridos/expedientes.spec.ts`, `web/recorridos/exportacion.spec.ts`, `web/recorridos/redaccion.spec.ts`, `web/pruebas/google-oauth.test.ts`, `web/pruebas/microsoft-oauth.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `cuenta-totp` cubre vectores TOTP y Base32 del paso 2, bordes, alfabeto inválido y repetición. `cuenta-mfa.test.ts` cubre migración, ruta, reto, cierre, sesión y callbacks locales de ambos proveedores sin red, enrolamiento concurrente, vigencia, límite persistente, retirada, origen, cifrado, ausencia de datos sensibles y denegación antes de completar MFA. `cuenta-acceso` e `invitaciones` conservan regresiones. Prueba también `codigoTotp` frente a los vectores y verifica la limpieza al retirar la cuenta de ambas tablas `factores_mfa` y `retos_mfa` por retirada y por borrado. Prueba quinto fallo, petición bloqueada en reto renovado y reapertura de ventana al alcanzar cinco minutos mediante tiempo de BD. Exige redirección literal del callback y comprueba que `abrirSesion` no se exporta.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `env -u WEB_MFA_KEY node herramientas/pesado.mjs ejecutar -- pnpm -C web build`. Divide la mutación por tandas con `pnpm -C web mutar --mutate 'lib/cuenta/totp.ts,lib/cuenta/mfa.ts,app/api/cuenta/mfa/route.ts'` y `pnpm -C web mutar --mutate 'lib/cuenta/acceso.ts,lib/cuenta/auth.ts,lib/cuenta/sesion.ts'`.

- `pnpm -C web exec playwright test --list` comprueba descubrimiento y carga de configuración, sin arrancar servidores. En `cuenta-mfa.test.ts` comprueba el flujo de alta, preparación y confirmación de `conCuenta` con el mismo contexto de prueba y la clave efímera del servidor sin registrar su valor. Deja en RESULTADO la pasada de navegador para coordinación y las altas directas pendientes de G-MFA-RECORRIDOS.

## Aceptación

- Órdenes a 0 y ≥ 85 % por fuente puntuable (regla 8g), conserva evidencia por tanda. RESULTADO pide al coordinador añadir `WEB_MFA_KEY=` a `web/.env.example` sin valor y coordinar G-MFA-RECUPERACION y después G-MFA-UI. El primer factor por sí solo no da acceso a datos de despacho. Solo archivos permitidos. Sin llamadas a proveedores, cuentas reales ni migraciones manuales.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
