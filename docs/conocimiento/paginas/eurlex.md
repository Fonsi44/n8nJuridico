---
titulo: EUR-Lex (SOAP y CELLAR)
fuentes: [docs/superpowers/specs/2026-12-11-chat-juridico-design.md, https://publications.europa.eu/webapi/rdf/sparql]
actualizado: 2026-12-11
---

- **CELLAR SPARQL** (`https://publications.europa.eu/webapi/rdf/sparql`) funciona sin registro:
  el CELEX 32016R0679 se resolvió bien el 2026-12-11.
- **Servicio web SOAP**: permite búsqueda en texto completo pero no descarga documentos;
  el texto se obtiene por CELLAR.
- **Alta SOAP**: **aceptada** el 2026-12-11 («Su solicitud de servicio web de EUR-Lex se ha aceptado»), con la
  cuenta EU Login del propietario. Usuario y contraseña del servicio web nunca van al repositorio: se guardan en el
  Llavero (servicio `eurlex-webservice-n8njuridico`) y en `.env.local` (`EURLEX_USER`, `EURLEX_PASSWORD`);
  guardados el 2026-12-11. El comando con `read` debe ejecutarse en una terminal propia: con `!` no es interactivo.
- Se implementa en el Plan 2 (D6); el alta ya no bloquea.

Ver [[reutilizacion-fuentes]].
