# #0170 AUD-14/12 P2. La web no registra errores: un solo console.error (cuenta/auth.ts:47), sin instrumentation ni onRequestError; conCuenta y 11 catch devuelven 503 genérico sin rastro.

- 2026-12-14T19:40:08Z `issue`: AUD-14/12 P2. La web no registra errores: un solo console.error (cuenta/auth.ts:47), sin instrumentation ni onRequestError; conCuenta y 11 catch devuelven 503 genérico sin rastro. [web/lib/expedientes/api.ts:23]
- 2026-12-16T14:17:41Z `fix`: 8363f37f G-REGISTROSB registra errores de servidor con una lista cerrada de campos.
