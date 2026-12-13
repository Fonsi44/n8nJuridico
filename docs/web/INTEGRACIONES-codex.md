# Integraciones con Google y Microsoft: encargo para Codex escritorio

> **Histórico (13/12/2026).** Instrucciones para Codex de escritorio, que dejó de trabajar en la web cuando esta se
> fusionó en `main` (`daf9142`). **Ya no mandan:** la web la implementan los carriles de Codex CLI con las reglas del modo
> web de `herramientas/lib/codex.mjs` y el plan `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`. Se conserva
> como registro de decisiones. Siguen vigentes porque también están en esas reglas o en los planes: sin datos de terceros
> antes de la fase G del motor, ninguna salida sin la puerta del motor y ningún pago ni cuenta nueva sin el propietario.
> Quedan superadas por la beta completa: «solo BOE», no enviar la app a verificación de Google, OneDrive empresarial y
> SharePoint fuera, sin borrado de expedientes, cuota diaria por cuenta, prohibición de cifras públicas (la medición
> pública las publica con lote y denominador) y «sin rastreo» frente a los contadores anónimos de los pilotos.

Escrito por Claude el 2026-12-12 con las decisiones del propietario: apps registradas con **sus cuentas personales**
de Google y Microsoft; **Codex hace todo el registro él solo desde Brave** (extensión de Codex), con el riesgo asumido por
el propietario; alcance: inicio de sesión, documentos, calendario, correo y otras integraciones útiles. Va **después** de
`docs/web/REDISENO-codex.md`. Las reglas de aislamiento de `docs/web/PROMPT-codex-escritorio.md` siguen mandando.

---

## Encargo: cuentas de Google y Microsoft e integraciones del workspace

### Salvaguardas (obligatorias; ninguna frena el trabajo)

1. **Secretos solo en `web/.env.local`** (ya existe, chmod 600, ignorado por git). Nunca en el chat, en los logs, en un
   commit, en capturas ni en `ENTREGA.md`. Al copiar un secreto de una consola, escríbelo directamente en ese archivo.
2. **Nada de pago ni de cuentas nuevas**: usa las cuentas personales ya abiertas en Brave. Puedes crear un proyecto de
   Google Cloud y un registro de aplicación en Microsoft Entra (gratis); **no actives facturación** ni crees cuentas,
   tenants o suscripciones nuevas.
3. **Modo de pruebas**: la pantalla de consentimiento de Google queda en «Testing» con el propietario como usuario de
   prueba. **No envíes la app a verificación** de Google (los permisos restringidos de Gmail y Drive la exigen en
   producción y puede costar dinero): eso lo decide el propietario.
4. **Permisos mínimos e incrementales**: al entrar solo `openid email profile`; cada integración pide su permiso cuando
   el usuario la activa, y se puede desconectar (revocando el token).
5. En las consolas, cambia solo lo necesario para esta app y anota en `web/INTEGRACIONES.md` cada cosa creada (proyecto,
   app, URI de redirección, permisos), sin secretos.

### Registro en las consolas (desde Brave)

- **Google Cloud**: proyecto «n8nJuridico web (pruebas)», pantalla de consentimiento (tipo externo, en pruebas), cliente
  OAuth de aplicación web con redirección `http://127.0.0.1:3100/api/auth/callback/google`, APIs activadas: Drive,
  Picker, Calendar, Gmail, People y Tasks.
- **Microsoft Entra** (registro de aplicaciones): cuentas personales y de organización, redirección
  `http://127.0.0.1:3100/api/auth/callback/microsoft-entra-id`, secreto de cliente, permisos delegados de Microsoft Graph
  que se piden al activar cada integración.

### Integraciones, por orden

1. **Iniciar sesión con Google y con Microsoft** junto al correo y la contraseña que ya existen, enlazando la cuenta por
   correo verificado. Usa la librería mantenida de referencia para Next 16 (Auth.js); comprueba la versión con
   `npm view`.
2. **Documentos**: importar archivos de Drive y OneDrive al expediente con los **selectores oficiales** (Google Picker y el
   selector de OneDrive), que dan acceso solo al archivo elegido (`drive.file` en Google). El archivo se copia al almacén
   del expediente con su sha256.
3. **Calendario**: los plazos y tareas del expediente se envían a Google Calendar o a Outlook, y se actualizan si cambian.
4. **Correo**: traer al expediente un correo de Gmail u Outlook (con sus adjuntos) elegido por el usuario; solo lectura.
5. **Otras que propone el coordinador**: exportar un escrito a Google Docs o a Word en OneDrive para editarlo allí;
   contactos de Google y de Outlook para dar de alta a los clientes del expediente; tareas en Google Tasks y Microsoft
   To Do; enlace de reunión de Google Meet o Teams en una cita del expediente.

### Datos y seguridad

- Tokens de acceso y de refresco **cifrados en reposo** en la base `web` (clave en `web/.env.local`), con caducidad y
  revocación al desconectar o borrar la cuenta.
- Nada sale del workspace hacia un modelo de IA sin una acción explícita del usuario. Lo importado entra al expediente
  con su origen (servicio, id y fecha).
- La política de privacidad en borrador se amplía con estos tratamientos, marcada «pendiente de revisión del
  propietario».

### Pruebas

- Tests sin red. Con tu sesión de pruebas ya conectada, **graba respuestas reales** de cada API (sin tokens ni datos
  personales: sustituye nombres y correos) en `web/fixtures/google/` y `web/fixtures/microsoft/`, y construye los tests
  sobre ellas.
- Un recorrido real en Brave por cada integración con la cuenta del propietario, anotado en `web/INTEGRACIONES.md`.
- Las mismas puertas: typecheck, lint, tests, build, Playwright y axe a 0. Commits pequeños en tu rama.
