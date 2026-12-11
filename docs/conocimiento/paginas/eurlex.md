---
titulo: EUR-Lex (SOAP y CELLAR)
fuentes: [docs/superpowers/specs/2026-12-11-chat-juridico-design.md, https://publications.europa.eu/webapi/rdf/sparql]
actualizado: 2026-12-11
---

- **CELLAR SPARQL** (`https://publications.europa.eu/webapi/rdf/sparql`) funciona sin registro:
  el CELEX 32016R0679 se resolvió bien el 2026-12-11.
- **Servicio web SOAP**: permite búsqueda en texto completo pero no descarga documentos;
  el texto se obtiene por CELLAR.
- **Alta SOAP**: solicitada el 2026-12-11 con la cuenta EU Login del propietario; estado
  «Your access to the webservice is currently processed by an administrator». La clave de
  acceso nunca se copia en el repositorio: va en `.env.local`.
- Se implementa en el Plan 2, cuando se apruebe el alta.

Ver [[reutilizacion-fuentes]].
