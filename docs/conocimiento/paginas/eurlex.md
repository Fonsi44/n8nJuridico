---
titulo: EUR-Lex (SOAP y CELLAR)
fuentes: [docs/superpowers/specs/2026-12-11-chat-juridico-design.md, https://publications.europa.eu/webapi/rdf/sparql]
actualizado: 2026-12-14
---

- **CELLAR SPARQL** (`https://publications.europa.eu/webapi/rdf/sparql`) funciona sin registro:
  el CELEX 32016R0679 se resolvió bien el 2026-12-11.
- **Servicio web SOAP**: permite búsqueda en texto completo pero no descarga documentos;
  el texto se obtiene por CELLAR.
- **Alta SOAP**: **aceptada** el 2026-12-11 («Su solicitud de servicio web de EUR-Lex se ha aceptado»), con la
  cuenta EU Login del propietario. Usuario y contraseña del servicio web nunca van al repositorio: se guardan en el
  Llavero (servicio `eurlex-webservice-n8njuridico`) y en `.env.local` (`EURLEX_USER`, `EURLEX_PASSWORD`);
  guardados el 2026-12-11. El comando con `read` debe ejecutarse en una terminal propia: con `!` no es interactivo.
- **Credenciales del SOAP (14/12):** usuario de EU Login y una **contraseña propia del servicio web de EUR-Lex**.
  No valen ni la contraseña de EU Login ni sus «claves de acceso»: con ellas responde 500 «Failed to assert identity
  with UsernameToken», y esos intentos no cuentan como fallos en EU Login. Con la contraseña del servicio web, una
  búsqueda `DN = 32016R0679` devuelve 200 con 1 resultado (sonda del 14/12, SOAP 1.2 y UsernameToken en texto).
  CELLAR SPARQL también responde.
- Se implementa en el Plan 2 (D6), en la fase 3 del chat: solo después de que el chat cumpla la regla de la beta.

Ver [[reutilizacion-fuentes]].
