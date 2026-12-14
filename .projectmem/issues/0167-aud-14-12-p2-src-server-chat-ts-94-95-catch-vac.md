# #0167 AUD-14/12 P2. src/server/chat.ts:94-95 catch vacío: se pierde la excepción y, si appendExchange falla tras responder, el usuario no recibe la respuesta ya pagada; tests/server/chat.test.ts:141 lo fija.

- 2026-12-14T19:40:07Z `issue`: AUD-14/12 P2. src/server/chat.ts:94-95 catch vacío: se pierde la excepción y, si appendExchange falla tras responder, el usuario no recibe la respuesta ya pagada; tests/server/chat.test.ts:141 lo fija. [src/server/chat.ts:94]
- 2026-12-14T22:33:07Z `fix`: fd223c3 integra F0-CHATB. Registra el lugar sin datos de conversación, conserva el evento terminal ante fallo de guardado y de stderr y respeta cancelación. Verificación conjunta superada.
