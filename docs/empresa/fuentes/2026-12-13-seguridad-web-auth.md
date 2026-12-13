# Auditoría de seguridad: autenticación y sesiones (web/, ensayo f6871cc)

Alcance: solo lectura. No hay `node_modules` en el ensayo, así que el comportamiento interno de `@auth/core` (state, PKCE, validación del id_token de inicio de sesión) NO se pudo comprobar en código: va marcado «sospecha/no verificado». Todo lo demás está citado de `web/`.

## P1 (explotable / fuga entre despachos)

### P1-1. Pre-secuestro de cuenta: el alta con contraseña no verifica el correo y el inicio con Google/Microsoft se enlaza a esa cuenta
- `web/lib/cuenta/acceso.ts:16-20` (alta): `INSERT INTO cuentas (correo, clave) ... ON CONFLICT (correo) DO NOTHING`. Cualquiera crea una cuenta con el correo de otra persona; no hay verificación de correo (ni envío de nada) y la sesión se abre al instante (`:15`).
- `web/lib/cuenta/identidad.ts:32-37`: cuando la víctima entra después con Google (`email_verified`) o Microsoft, `resolverIdentidad` busca `cuentas WHERE correo = $1` y hace `enlazar(...)` a la cuenta existente, sin comprobar que esa cuenta tuviera correo verificado ni que sea de origen proveedor.
- Escenario: el atacante registra `abogada@despacho.es` con su contraseña. La abogada entra con Google, queda enlazada a la cuenta del atacante y trabaja en ella (expedientes, documentos, conexiones Drive/OneDrive). El atacante conserva la contraseña y su sesión de 7 días (no se revocan, ver P2-3) y lee todo. Es el ataque clásico de «pre-hijacking». Código lo permite: `identidad.ts:35-36` más ausencia de verificación en `acceso.ts`.
- Arreglo: verificar la propiedad del correo en el alta (enlace por correo) y, al enlazar un proveedor a una cuenta con `clave` no verificada, o bien negar, o bien borrar la clave y revocar todas sus sesiones.

### P1-2. Alta de miembros por correo sin verificar: entrada de un atacante en otro despacho
- `web/lib/cuenta/despacho.ts:85-88`: `INSERT INTO miembros ... SELECT $1, id, 'miembro' FROM cuentas WHERE correo = $2`. El titular «incorpora» a quien tenga ese correo en `cuentas`.
- Escenario: el atacante se anticipa registrando (P1-1, sin verificación) el correo de un colaborador externo del despacho A (p. ej. un perito o un abogado asociado). Cuando el titular de A lo incorpora, el atacante pasa a ser miembro del despacho A y ve sus expedientes: fuga entre despachos. Sin el arreglo de P1-1 no hay cierre posible aquí.
- Arreglo: lo mismo que P1-1 (correo verificado obligatorio antes de poder ser incorporado), y que la incorporación se haga con invitación aceptada por la persona autenticada.

## P2 (arreglar antes de usar datos reales)

### P2-1. Sin límite de intentos ni protección anti-automatización en inicio y alta
- `web/lib/cuenta/acceso.ts:34-45` y `:47-63`; `grep` de «rate limit/intentos/bloqueo» sin resultados en `lib/` ni `app/`.
- Escenario 1 (fuerza bruta): contraseña mínima de 12 caracteres sin tope de intentos por correo ni por IP. Escenario 2 (DoS): `clave.ts:4` fija scrypt N=32768, r=8, p=3 (≈32 MiB y varios cientos de ms por intento, y `comprobarClave` lo ejecuta incluso con correo inexistente, `clave.ts:27-29`); cientos de peticiones concurrentes sin sesión agotan el pool de hilos de libuv y la memoria. Escenario 3: altas masivas ilimitadas evaden la cuota diaria por cuenta (`WEB_CUOTA_DIARIA`).
- Arreglo: limitador por IP y por correo (tabla o Redis) con backoff, y cola acotada para scrypt.

### P2-2. Enumeración de cuentas
- `acceso.ts:56-58`: el alta responde 409 «No se pudo crear la cuenta» exclusivamente cuando el correo existe; el inicio responde igual para ambos casos (bien), pero el alta permite confirmar si un correo tiene cuenta. Combinado con P1-2 ayuda a elegir objetivo. Arreglo: respuesta idéntica y verificación por correo.

### P2-3. Sin revocación global ni purga de sesiones
- `sesion.ts:59-66`: el cierre borra solo la sesión actual. No existe «cerrar todas las sesiones», cambio de contraseña ni recuperación; enlazar un proveedor (`identidad.ts:36`) o cambiar de credenciales no invalida sesiones previas. Combinado con P1-1, el atacante conserva acceso.
- `sesion.ts:9`: vigencia fija de 7 días, sin caducidad por inactividad. Las filas caducadas de `sesiones` no se borran nunca (`vence>now()` solo filtra; el único `DELETE` de limpieza es de `solicitudes_conexion`, `solicitud.ts:27`).
- Arreglo: `DELETE FROM sesiones WHERE cuenta_id=$1` al enlazar identidad/cambiar clave; inactividad (p. ej. 12 h) y purga periódica.

### P2-4. Dependencia de que Auth.js valide el id_token de inicio de sesión (sospecha, no verificado)
- `web/lib/cuenta/auth.ts:18,24-33`: se delega a `@auth/core` (state/PKCE/iss/aud/exp). No hay `checks` explícito ni `issuer` obligatorio para Microsoft: `issuer: process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER` (`:27`) puede quedar `undefined`, y entonces el proveedor usa el punto «common», cuya validación de `iss` en Auth.js es especial para multi-inquilino. No lo pude probar sin `node_modules`.
- Importante para el riesgo: la confianza real descansa en `perfil.tid`, `perfil.sub`, `perfil.xms_edov` (`perfil.ts:25-33`), que son reclamos firmados del id_token; si Auth.js no verificara firma/aud, todo se cae. Arreglo: fijar `AUTH_MICROSOFT_ENTRA_ID_ISSUER` y añadir una prueba de integración que muestre rechazo de id_token con `aud`/`nonce`/firma alterados (hoy solo la ruta de conexión tiene verificación propia, ver «controles»).

## P3 (menores / defensa en profundidad)

- P3-1. `AUTH_SECRET` sirve para dos fines sin separación de dominio: lo usa Auth.js (`auth.ts:43`) y firma HMAC directa la cookie de conexión (`google.ts:102-103`, `oauth.ts:34,68`). Sin consecuencia práctica hoy; derivar subclaves (HKDF).
- P3-2. Nada impone que `AUTH_SECRET` y `WEB_TOKEN_KEY` sean distintos ni aleatorios (solo el README, línea 170). `cifrado.ts:30` acepta cualquier cadena que decodifique a 32 bytes (`Buffer.from(..., "base64")` ignora caracteres inválidos; una clave degenerada como 43 «A» pasa). Validar entropía/diferencia al arrancar.
- P3-3. Cifrado sin identificador de clave: `cifrado.ts:5,17` solo lleva byte de versión. Rotar `WEB_TOKEN_KEY` exige recifrar todo a la vez. Añadir `kid`.
- P3-4. Microsoft: al desconectar solo se borra el token local (`solicitud.ts`/`retirada.ts:51-59`, `manual: true`); el refresh token sigue vivo en Microsoft hasta que el usuario lo revoque. Está documentado como «manual» en la respuesta (`oauth.ts:60`); para Google sí hay revocación (`revocaciones_google`).
- P3-5. `regresoPropio` (`perfil.ts:48-63`) construye `meta refresh` con `propio.pathname + propio.search`. Si Auth.js devolviera una `Location` con ruta `//host-externo` mismo origen (`http://localhost:3100//evil`), `ruta` empieza por `//` y la navegación sería a otro host. Hoy `callbackUrl` es fijo `"/mesa"` (`AccesoExterno.tsx:33`) y el atacante no controla la cookie, por lo que es sospecha sin explotación demostrada. Arreglo en una línea: rechazar `ruta` que empiece por `//` o `/\`.
- P3-6. Faltan cabeceras: sin HSTS, `Permissions-Policy` ni `X-Frame-Options` (`proxy.ts:19-21`); `frame-ancestors 'none'` ya cubre el clickjacking, así que es cosmético; HSTS será necesario cuando exista despliegue HTTPS.
- P3-7. Despliegue: `origenPermitido` (`retorno.ts:8-14`) solo admite `http://localhost:3100` / `127.0.0.1:3100`; no hay camino HTTPS de producción para OAuth. Es una limitación, no un fallo; al abrirlo habrá que revisar `trustHost: true` (`auth.ts:44`) con una lista de hosts cerrada.
- P3-8. La clave del selector de Google se sirve al navegador (`oauth.ts:124`) por diseño; su seguridad depende de restringirla por referente en Google Cloud (la política `strict-origin` de `csp.ts:36` lo prevé). No hay variables `NEXT_PUBLIC_` (grep sin resultados).

## Controles correctos (con línea)

- Sesión: 256 bits aleatorios (`sesion.ts:42`), guardada solo como SHA-256 (`:13-15,50`); cookie `__Host-cotejo` HttpOnly, Secure, SameSite=Strict, path `/` (`:8,10,55`). Nueva sesión en cada acceso y borrado de la anterior (fijación de sesión cerrada, `:46`); la cookie solo se emite tras confirmar la transacción (`:55`).
- CSRF: `mismoOrigen` (`http.ts:46-59`) en alta/inicio (`acceso.ts:48`), cierre (`sesion/route.ts:10`) y todo método no GET/HEAD vía `conCuenta` (`expedientes/api.ts:10`); exige `Content-Type: application/json` (`http.ts:34`). Las rutas de Auth.js llevan su token CSRF (`AccesoExterno.tsx:27-33`).
- Hash de contraseña scrypt con sal propia, comparación en tiempo constante y mismo coste con cuenta inexistente (`clave.ts:22-30`); cuentas de proveedor sin clave no admiten contraseña (`006_identidades.sql`, `clave.ts:23-24`).
- Identidad = proveedor+sujeto, el correo solo para el primer enlace y verificado (`identidad.ts:24-30`); Microsoft: `xms_edov` o inquilino personal (`perfil.ts:28-33`), sujeto con inquilino (`:31`). Esto resuelve nOAuth, pero ver P1-1 para el hueco por el otro lado.
- Conexión de servicios: `state` aleatorio de 256 bits y guardado con hash (`solicitud.ts:25,8`), un solo uso (`canje`, `:52`), vinculado a cuenta+sesión+origen (`:36-39,51-53`), cookie firmada `__Host-` SameSite=Lax de 10 minutos con verificador PKCE (`oauth.ts:24-25,48`), PKCE S256 (`google.ts:14,33`), nonce derivado con separación de dominio (`servicios.ts:168-171`), id_token verificado: RS256, `aud`, `iss`, `exp`, `nonce`, `maxTokenAge`, `azp` y JWKS oficial por inquilino UUID (`identidad.ts:11-47`); el sujeto del token debe coincidir con una identidad ya vinculada a la cuenta (`solicitud.ts:66`). Alcances comprobados exactos en la respuesta (`google.ts:72-73`, `microsoft.ts:114-120`).
- Tokens de terceros: AES-256-GCM, IV aleatorio de 12 bytes por sobre, AAD `cuenta:proveedor:servicio:tipo` (`cifrado.ts:11-18`, `boveda.ts:8-9,14-15`); comprobación de longitud de clave y falla cerrada si falta (`cifrado.ts:7-9,29-33`); un alta nueva no hereda el refresh anterior (`boveda.ts:20`); renovación optimista por `version` (`:46-51`); `invalid_grant` borra la conexión (`credenciales.ts:59-65`); la desconexión borra la fila y, en Google, encola la revocación (`retirada.ts:17-43`).
- Autorización de rutas: todas las de `integraciones` pasan por `conCuenta` (`oauth.ts:54,114`) y consultan por `cuenta_id` de la sesión; no hay identificadores de cuenta suministrados por el cliente. `/api/auth` no requiere sesión por diseño y rechaza hosts no registrados (`retorno.ts:19-27`, `[...auth]/route.ts:21-23`). La cookie de sesión de Auth.js se descarta (`perfil.ts:38-44`).
- CSP: nonce por petición + `strict-dynamic`, sin `unsafe-inline` ni `unsafe-eval` en producción, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, `form-action 'self'` (`csp.ts:5-25`); hosts de Google solo con la integración activa (`:26-29`); `nosniff`, `Cache-Control: private, no-store` y `Referrer-Policy` mínimo (`proxy.ts:19-21`); `poweredByHeader: false` (`next.config.ts:5`). Los registros de error de Auth.js no filtran datos (`auth.ts:45-51`).

## Prioridad de arreglo
1) P1-1 y P1-2 juntos: verificación de correo en el alta; al enlazar proveedor, no tomar cuentas con clave no verificada y revocar sesiones. 2) P2-1 límites de intentos. 3) P2-3 revocación global. 4) P2-4 prueba del id_token de entrada con `node_modules` instalado.
