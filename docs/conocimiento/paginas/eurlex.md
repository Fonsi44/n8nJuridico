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
- **Sonda del 14/12:** CELLAR responde (200, 32016R0679 encontrado). El SOAP
  (`https://eur-lex.europa.eu/EURLexWebService`, SOAP 1.2 con WS-Security UsernameToken en texto) devuelve 500
  «Failed to assert identity with UsernameToken» con las credenciales de `.env.local`, que coinciden con las del
  Llavero: el propietario debe revisar o regenerar la contraseña del servicio web en su cuenta de EUR-Lex. Sonda en
  una sola petición, sin reintentos.
- Se implementa en el Plan 2 (D6), en la fase 3 del chat: solo después de que el chat cumpla la regla de la beta.

Ver [[reutilizacion-fuentes]].
