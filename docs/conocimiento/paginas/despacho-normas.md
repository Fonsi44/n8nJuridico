---
titulo: Plazos, LexNET, Verifactu, conflictos y firma (D0)
fuentes: [docs/empresa/fuentes/2026-12-13-verificacion-d0.md, https://www.administraciondejusticia.gob.es/lexnet/manuales-de-integracion, https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu.html]
actualizado: 2026-12-14
---

Verificación D0 del Plan 6 (subagente, 13/12/2026; revisión propia, D35, no dictamen). Detalle y citas en
`docs/empresa/fuentes/2026-12-13-verificacion-d0.md`.

- **Inhábiles:** LEC art. 130.2 (sábados, domingos, 24 de diciembre a 6 de enero, festivos autonómicos y locales y
  agosto); LOPJ 183, LRJS 43.4 y LPAC 30 parecidos pero no iguales; LJCA 128.2 no declara agosto inhábil, solo que el
  plazo «no correrá». Fiestas de 2027 en BOE-A-2026-21254; inhábiles de la AGE en BOE-A-2026-23826. Festivos locales sin
  confirmar: el calendario va como datos versionados por jurisdicción.
- **LexNET:** hay servicios web para software de despachos con homologación del Ministerio (formulario E), solo con la
  aplicación terminada; recepción y presentación se homologan por separado; descarga cada 5 minutos como mínimo, acuse
  obligatorio y registro de peticiones y respuestas. Propietario (13/12/2026): empezar por la recepción.
  Respuesta de SGNTJ (correo al propietario, 14/12/2026):
  - Un servicio en la nube para varios despachos puede homologarse como integrador, sin requisitos adicionales.
  - Se puede homologar solo la recepción y la presentación después.
  - El alta tarda 1 o 2 días; la homologación depende del desarrollo.
  - El entorno de pruebas se explica en las FAQ de la documentación.
  - No cubre las comunidades con sistema propio: hay que contactar con cada una.
- **Verifactu:** el plazo del productor (RD 1007/2023, disposición final cuarta) venció el 29/07/2025 por cálculo propio;
  el aplazamiento a 2028 es de los obligados. Propietario (13/12/2026): el producto emite facturas y cumple como
  productor antes de la beta. Vigilar la convalidación del RDL 43/2026.
- **Conflictos:** EGAE art. 51: no actuar en conflicto con clientes actuales o antiguos, para todo el despacho; no impone
  herramienta. El Código Deontológico no se pudo leer (muro anti-bot, no se salta): obtenerlo a mano.
- **Firma:** AutoFirma primero; la lista de confianza (72 prestadores) no trae API ni precio: D0-FIRMA solo si un piloto
  exige prestador.

Ver también [[reutilizacion-fuentes]].
