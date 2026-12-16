# Mapa de planes

Todos los planes del proyecto, cómo se relacionan y qué plan de implementación es dueño de cada parte de la beta. Si se
crea, cierra o cambia de rumbo un plan, se actualiza este mapa en el mismo commit. Estado a 13/12/2026.

## Cómo encajan

```text
Plan de empresa (qué se vende, a quién y con qué garantías) · D34
│   docs/empresa/plan-de-empresa.md · §5 catálogo de la beta · §28 orden por dependencias
│
└── Hoja de ruta operativa (casillas de lo que se hace ahora)
    │   .projectmem/plan.md · Plan 4 «Beta completa» · Plan 2 «Corpus y chat»
    │
    ├── Plan 1 · Núcleo verificable con BOE (hecho) ── diseño: specs/2026-12-11-chat-juridico-design.md (D5)
    ├── Plan 3 · Motor de expedientes ── diseño: specs/2026-12-12-motor-expedientes-design.md (v4)
    ├── Plan 5 · Fuentes, chat y comprobador (formaliza los bloques C-F del Plan 2)
    ├── Plan 6 · Despacho y workspace
    ├── Plan 7 · Integraciones y acceso
    └── Plan 8 · Plataforma y lanzamiento (incluye la web pública, el cobro, lo legal y la operación)

Ejecución: superpowers/plans/2026-12-13-ejecucion-en-paralelo.md (carriles de Codex CLI, todo en local hasta la
puerta remota, D2)
```

El plan de empresa fija el destino y el orden. La hoja de ruta lo baja a casillas. Los planes de implementación tienen
las tarjetas que se encargan a Codex; el paso a paso TDD se escribe en el ENCARGO de cada tarjeta. Los diseños explican
el porqué; los de los planes 5 a 8 son las secciones citadas del plan de empresa, **aprobadas por el propietario el 13/12/2026**
(D34). Siguen pendientes de diseño las tarjetas E4-PREGUNTAS y E4-TABULAR del Plan 3, que no están en su spec aprobada. Los planes 5 a 8
llegan a fases y tarjetas; el paso a paso TDD se escribe al encargar cada una.

## Planes

| Plan | Archivo | Dueño | Estado |
|---|---|---|---|
| Plan de empresa | [empresa/plan-de-empresa.md](empresa/plan-de-empresa.md) | Claude (D34) | v3.1: beta completa, sin fechas |
| Hoja de ruta | [.projectmem/plan.md](../.projectmem/plan.md) | Claude | Plan 4 activo; estado por tarjeta en § Tarjetas |
| Plan 1 · Núcleo BOE | [superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md](superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md) | Claude coordina, Codex implementa | Hecho (T1-T12) |
| Plan 2 · Corpus y chat | [.projectmem/plan.md](../.projectmem/plan.md) | Claude | Casillas; sus tarjetas están en el Plan 5 |
| Plan 3 · Motor de expedientes | [superpowers/plans/2026-12-12-motor-expedientes.md](superpowers/plans/2026-12-12-motor-expedientes.md) | Claude coordina, Codex implementa | Estado por tarjeta en § Tarjetas |
| Plan 5 · Fuentes, chat y comprobador | [superpowers/plans/2026-12-13-fuentes-y-comprobador.md](superpowers/plans/2026-12-13-fuentes-y-comprobador.md) | Claude coordina, Codex implementa | Estado por tarjeta en § Tarjetas |
| Plan 6 · Despacho y workspace | [superpowers/plans/2026-12-13-despacho.md](superpowers/plans/2026-12-13-despacho.md) | Claude coordina, Codex CLI por carriles | Parte construida en la web de `main` (`daf9142`) |
| Plan 7 · Integraciones y acceso | [superpowers/plans/2026-12-13-integraciones.md](superpowers/plans/2026-12-13-integraciones.md) | Claude coordina, Codex CLI por carriles | Preparado y apagado en la web de `main` |
| Plan 8 · Plataforma y lanzamiento | [superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md](superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md) | Claude coordina; lo no técnico, el propietario | Estado por tarjeta en § Tarjetas |
| Web (`web/`) | Fusionada en `main` (`daf9142`): `web/README.md`, `web/INTEGRACIONES.md`; encargos antiguos en [web/](web/) | Codex CLI por carriles (Codex de escritorio parado) | En `main`; instrucciones de Codex de escritorio marcadas como históricas (P1-INSTRUCCIONES) |
| Ejecución en paralelo | [superpowers/plans/2026-12-13-ejecucion-en-paralelo.md](superpowers/plans/2026-12-13-ejecucion-en-paralelo.md) | Claude | Carriles y tandas definidos; estado por tarjeta en § Tarjetas |
| Medición | [../eval/PRERREGISTRO.md](../eval/PRERREGISTRO.md) | Claude | Reglas selladas; v1.2 pendiente (Plan 5) |

## Trazabilidad: cada parte de la beta con su único dueño

Filas F: catálogo del plan de empresa §5. Filas X: el resto de compromisos del plan de empresa. «Rama» es el estado en
`codex/web-workspace` (`f6871cc`, hoy en `main` con `daf9142`), leído el 13/12/2026. Lecturas de respaldo: [Plan 3 por fila](empresa/fuentes/2026-12-13-cobertura-plan3.md)
y [rama web por fila](empresa/fuentes/2026-12-13-cobertura-web.md).

| Id | Compromiso | Plan dueño y tarjeta | Estado hoy |
|---|---|---|---|
| F01 | Revisar escrito (comprobador de citas) | Plan 5 · fase 2 | Rama: contrato validado y apagado |
| F02 | Artículo a fecha y comparador | Plan 5 · F1-INDICE, F1-PROVEEDOR, F1-FUTURAS, F2-COMPARADOR | Rama: construido con pruebas sobre la copia |
| F03 | Chat con citas, abstención y alcance | Plan 5 · fases 4 y 6 | Núcleo: medido en desarrollo |
| F04 | Aviso de reforma ligado a la cita | Plan 5 · fase 3 | Nada |
| F05 | EUR-Lex, doctrina y convenios | Plan 5 · fase 5 | Nada (EUR-Lex con alta aceptada) |
| F06 | Asuntos, partes, cronología, notas | Plan 6 · D1-ASUNTOS | Rama: construido |
| F07 | Documentos del asunto y preguntas | Plan 3 · G-AISLAMIENTO, G-CLAVES, G-SALIDA, G-APROBACION, G-REGISTROS, G-COLA, G-PROXY, G-WEB-MIGRACION, E1-ALMACEN, E1-TALLER, E1-LIMITES, E2-PDF, E2-OCR, E2-FORMATOS, E2-REPRESENTACION, fase 3 y E4-PREGUNTAS | Rama: documentos en local; preguntas, nada |
| F08 | Seudonimización local | Plan 3 · fase 3 | Rama: solo pantalla de revisión, apagada |
| F09 | Revisión tabular | Plan 3 · E4-EXTRAER, E4-COTEJADOR, E4-INDICE y E4-TABULAR | Nada |
| F10 | Cronología y contradicciones | Plan 3 · E4-CRUCE | Rama: maqueta apagada |
| F11 | Borrador de dictamen | Plan 3 · E4-RELACION, E4-INYECCION, E4-API y E4-DICTAMEN | Rama: maqueta apagada |
| F12 | Biblioteca de citas y plantillas | Plan 6 · D1-PLANTILLAS | Rama: tres plantillas y biblioteca |
| F13 | Segunda lectura reproducible | Plan 5 · F3-SEGUNDA-LECTURA | Nada |
| F14 | Plazos y calendario | Plan 6 · D2-AGENDA (conexión del Plan 7, I1-CALENDARIO) | Rama: agenda local; calendarios apagados |
| F15 | Cómputo de plazos procesales | Plan 6 · D2-CALCULO | Nada |
| F16 | Notificaciones de LexNET | Plan 6 · D2-LEXNET | Nada |
| F17 | Clientes y conflicto de intereses | Plan 6 · D3-CLIENTES | Rama: fichas, sin conflictos |
| F18 | Horas y minuta | Plan 6 · D3-HORAS | Nada |
| F19 | Facturación con Verifactu | Plan 6 · D3-FACTURAS | Nada |
| F20 | Firma electrónica | Plan 6 · D4-FIRMA | Nada |
| F21 | Portal de cliente | Plan 6 · D4-PORTAL | Nada |
| F22 | Roles, permisos, MFA y SSO | Plan 8 · P1-CUENTA (consume G-MFA del Plan 3 e I1-ENTRADA en local del Plan 7) | Rama: roles y permisos; sin MFA ni SSO; #0017 y #0018 abiertos |
| F23 | Complemento de Word | Plan 7 · I2-WORD | Nada |
| F24 | Correo de Outlook y Gmail | Plan 7 · I2-CORREO | Rama: `.eml` y un mensaje, apagado |
| F25 | Nube, Docs, Tasks, Meet y Teams | Plan 7 · I1-NUBE, I2-NUBE-ESCRITOS | Rama: preparado y apagado |
| F26 | API y servidor MCP | Plan 7 · I3-API, I3-MCP | Nada |
| F27 | Aplicación web instalable | Plan 7 · I3-PWA | Nada |
| F28 | Aplicación nativa | Plan 7 · I3-NATIVA | Nada (decisión de gasto) |
| F29 | Exportación, baja y borrado | Plan 8 · P1-CUENTA | Rama: retirada de permisos; sin exportación ni borrado; historial del chat guardado por defecto |
| X01 | Web pública | Plan 8 · fase 3 | Rama: demo y método; precios y legales apagados |
| X02 | Planes, cuotas y cobro | Plan 8 · fase 2 | Rama: cuota diaria por cuenta; sin cobro |
| X03 | Diez pilotos y ensayo general | Plan 8 · P6-PILOTOS, P6-ENSAYO (el motor entra con E5-BETA y E5-LEGAL del Plan 3) | Nada |
| X04 | v1.2 ciega y medición pública | Plan 5 · fase 6 (página: Plan 8, P3-MEDICION) | Reglas selladas; v1.2 por diseñar |
| X05 | Legal | Plan 8 · P4-LEGAL | Mapa de diligencia en el plan de empresa |
| X06 | Seguridad publicada e independiente | Plan 8 · P3-CONFIANZA, P4-INTRUSION, P4-ISO (consume la fase G y E5-SEGURIDAD del Plan 3) | Diseño; tokens cifrados en la rama |
| X07 | Operación | Plan 8 · P5-OPERACION | Nada |
| X08 | Retención y borrado | Plan 8 · P1-CUENTA y P4-LEGAL | Diseño en el plan de empresa §22 |
| X10 | Base común y decisiones del propietario | Plan 8 · P0-DECISIONES, P1-T67B, H04-CARRILES, H05-STRYKER-WEB, H06-PUERTOS, H07-CALIBRAR, P1-CONTRATOS, P1-INSTRUCCIONES | T63 integrado (calibración de `costeMB` pendiente); web en `main`; T67 integrado (`b1b84f0`); instrucciones de los carriles anteriores a la beta |
| X09 | Alojamiento | Plan 8 · P5-DESPLIEGUE (con E5-DESPLIEGUE del Plan 3) | Demo local (opción D) |
| X11 | Deuda menor de la web | Plan 8 · P3-DEUDA-WEB | Tres P3 del barrido A10: tema inicial, tipos sin consumidor (uno retirado por T68) y obligaciones de licencia |

**Fuera de la beta (plan de empresa §5):** presentar escritos por LexNET sin vía oficial (Plan 6, D0-LEXNET lo
comprueba) y el dictamen autónomo.

## Tarjetas: orden, carril y estado

Única fuente: `herramientas/tarjetas.json` (la escribe el coordinador; `node herramientas/tarjetas.mjs comprobar`).
Los demás documentos enlazan aquí y no repiten orden, carril ni estado.

<!-- tarjetas:inicio -->
| id | plan | carril | tanda | depende | estado |
| --- | --- | --- | --- | --- | --- |
| H02 | herramientas | 0 | 0 |  | hecha |
| H04-CARRILES | 8 | 0 | 0 |  | hecha |
| H05-STRYKER-WEB | 8 | E | 0 |  | hecha |
| H07-CALIBRAR | 8 | coordinador | 0 |  | pendiente |
| H08 | herramientas | 0 | 0 |  | hecha |
| H09 | herramientas | 0 | 0 |  | hecha |
| H10 | herramientas | 0 | 0 |  | hecha |
| H11 | herramientas | 0 | 0 |  | hecha |
| H13-STRYKER-WEB-PUERTA | 8 | 0 | 0 | H05-STRYKER-WEB | hecha |
| H15-LECCIONES | herramientas | 0 | 0 |  | hecha |
| H16-GANCHOS | herramientas | 0 | 0 | H15-LECCIONES | hecha |
| H18-RUTAS-DINAMICAS | herramientas | 0 | 0 | H13-STRYKER-WEB-PUERTA | hecha |
| H19-OPENCLAW | herramientas | 0 | 0 |  | retirada |
| P1-INSTRUCCIONES | 8 | 0 | 0 |  | hecha |
| P1-T67B | 8 | 0 | 0 |  | hecha |
| D0-CONFLICTOS | 6 | coordinador | 1 |  | hecha |
| D0-FIRMA | 6 | coordinador | 1 |  | hecha |
| D0-INHABILES | 6 | coordinador | 1 |  | hecha |
| D0-LEXNET | 6 | coordinador | 1 |  | hecha |
| D0-VERIFACTU | 6 | coordinador | 1 |  | hecha |
| D0-VERIFACTU-ESPEC | 6 | coordinador | 1 | D0-VERIFACTU | pendiente |
| E0-LEGAL | 3 | coordinador | 1 |  | pendiente |
| E0-REGLAS | 3 | coordinador | 1 |  | pendiente |
| E0-VERIFICAR | 3 | coordinador | 1 | F0-FUENTES | en-curso |
| F0-BATERIAS | 5 | coordinador | 1 | F0-FUENTES | pendiente |
| F0-CONSOLIDACION | 5 | coordinador | 1 |  | hecha |
| F0-FUENTES | 5 | coordinador | 1 |  | hecha |
| F0-RAZONAMIENTO | 5 | coordinador | 1 | F0-FUENTES | pendiente |
| I0-APPSOURCE | 7 | coordinador | 1 |  | hecha |
| I0-ENTRA | 7 | coordinador | 1 |  | hecha |
| I0-GOOGLE | 7 | coordinador | 1 |  | hecha |
| I0-TIENDAS | 7 | coordinador | 1 |  | hecha |
| P0-DECISIONES | 8 | propietario | 1 |  | pendiente |
| D1-ASUNTOS | 6 | C | 2 | H13-STRYKER-WEB-PUERTA | hecha |
| F1-FUTURAS | 5 | A | 2 | F1-INDICE-CARGA | hecha |
| F1-INDICE | 5 | A | 2 |  | hecha |
| F1-INDICE-CARGA | 5 | A | 2 | F1-INDICE | hecha |
| F1-PROVEEDOR | 5 | A | 2 | F1-INDICE, F1-INDICE-CARGA | hecha |
| F1-RECARGA | 5 | coordinador | 2 | F1-FUTURAS, F1-PROVEEDOR | en-curso |
| G-AISLAMIENTO | 3 | B | 2 |  | hecha |
| G-APROBACION | 3 | B | 2 |  | hecha |
| G-APROBACION-PERSISTIR | 3 | B | 2 | G-AISLAMIENTO, G-APROBACION | hecha |
| G-CLAVES | 3 | B | 2 |  | hecha |
| G-CLAVES-LLAVERO | 3 | B | 2 | G-CLAVES | hecha |
| G-CLAVES-PERSISTIR | 3 | B | 2 | G-AISLAMIENTO, G-APROBACION-PERSISTIR, G-CLAVES | hecha |
| G-CLAVES-RETENCION | 3 | B | 2 | G-CLAVES | hecha |
| G-COLA | 3 | B | 2 | G-AISLAMIENTO, G-APROBACION-PERSISTIR, G-IDEMPOTENCIA | hecha |
| G-CONCILIACION | 3 | B | 2 | G-SALIDA | hecha |
| G-IDEMPOTENCIA | 3 | B | 2 | G-AISLAMIENTO | hecha |
| G-MFA | 3 | E | 2 | H13-STRYKER-WEB-PUERTA | hecha |
| G-MFA-QR | 3 | E | 2 | G-MFA-QR-BASEB, G-MFA-UI-RECUPERACIONC | pendiente |
| G-MFA-QR-BASE | 3 | E | 2 | G-MFA-UI | en-curso |
| G-MFA-QR-BASEB | 3 | E | 2 | G-MFA-QR-BASE | pendiente |
| G-MFA-RECORRIDOS | 3 | E | 2 | G-MFA-UI, G-MFA-UI-RECUPERACION | pendiente |
| G-MFA-RECUPERACION | 3 | E | 2 | G-MFA | hecha |
| G-MFA-RECUPERACIONB | 3 | E | 2 | G-MFA | hecha |
| G-MFA-REINSCRIPCION | 3 | E | 2 | G-MFA-RECUPERACIONB | hecha |
| G-MFA-UI | 3 | E | 2 | G-MFA | hecha |
| G-MFA-UI-RECUPERACION | 3 | E | 2 | G-MFA-RECUPERACION, G-MFA-REINSCRIPCION, G-MFA-UI, P1-INVITACION-UI, P1-INVITACION-UIB | en-curso |
| G-MFA-UI-RECUPERACIONB | 3 | E | 2 | G-MFA-RECUPERACION, G-MFA-REINSCRIPCION, G-MFA-UI, P1-INVITACION-UI, P1-INVITACION-UIB | en-curso |
| G-MFA-UI-RECUPERACIONC | 3 | E | 2 | G-MFA-UI-RECUPERACIONB | pendiente |
| G-PROXY | 3 | B | 2 | G-CONCILIACION, G-PROXY-AUTORIZACION, G-PROXY-TRABAJADOR | hecha |
| G-PROXY-AUTORIZACION | 3 | B | 2 | G-CONCILIACION | hecha |
| G-PROXY-TRABAJADOR | 3 | B | 2 | G-SALIDA | hecha |
| G-PROXY-TRABAJADORB | 3 | B | 2 | G-PROXY-TRABAJADOR | hecha |
| G-REGISTROS | 3 | A | 2 |  | hecha |
| G-SALIDA | 3 | B | 2 |  | hecha |
| G-SALIDA-RED | 3 | B | 2 | G-PROXY, G-SALIDA | pendiente |
| H06-PUERTOS | 8 | E | 2 | G-MFA-UI, H13-STRYKER-WEB-PUERTA, P1-INVITACION-UI, P1-INVITACION-UIB | pendiente |
| I1-CALENDARIO | 7 | D | 2 | E0-LEGAL, G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA | pendiente |
| I1-NUBE | 7 | D | 2 | E0-LEGAL, G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA, I0-ENTRA | pendiente |
| P1-CUENTA | 8 | E | 2 | G-MFA, H06-PUERTOS, H13-STRYKER-WEB-PUERTA, P1-CUENTA-VERIFICACION | pendiente |
| P1-CUENTA-UI | 8 | E | 2 | P1-CUENTA | pendiente |
| P1-CUENTA-VERIFICACION | 8 | E | 2 | H13-STRYKER-WEB-PUERTA | hecha |
| P1-INVITACION-RECORRIDOS | 8 | E | 2 | G-MFA, P1-CUENTA-VERIFICACION | hecha |
| P1-INVITACION-UI | 8 | E | 2 | G-MFA-UI, P1-CUENTA-VERIFICACION | hecha |
| P1-INVITACION-UIB | 8 | E | 2 | G-MFA-UI, P1-CUENTA-VERIFICACION | hecha |
| P2-CUOTAS | 8 | E | 2 | H13-STRYKER-WEB-PUERTA, P1-CUENTA | pendiente |
| P3-MEDIR-WEB | 8 | coordinador | 2 | H13-STRYKER-WEB-PUERTA | pendiente |
| T57B | proyecto | A | 2 |  | hecha |
| D1-PLANTILLAS | 6 | C | 3 | F2-DETECTOR, F2-DIMENSIONES2, H13-STRYKER-WEB-PUERTA | pendiente |
| D2-AGENDA | 6 | C | 3 | D0-INHABILES, D0-LEXNET, H13-STRYKER-WEB-PUERTA, I1-CALENDARIO | pendiente |
| D2-CALCULO | 6 | C | 3 | D0-INHABILES, D0-LEXNET, H13-STRYKER-WEB-PUERTA | hecha |
| D2-LEXNET | 6 | C | 3 | D0-INHABILES, D0-LEXNET, D2-CALCULO, H13-STRYKER-WEB-PUERTA | pendiente |
| D2-LEXNET-UI | 6 | C | 3 | D2-LEXNET | pendiente |
| D3-VERIFACTU | 6 | C | 3 | D0-VERIFACTU-ESPEC | pendiente |
| E1-ALMACEN | 3 | B | 3 | G-AISLAMIENTO, G-APROBACION, G-APROBACION-PERSISTIR, G-CLAVES, G-CLAVES-LLAVERO, G-CLAVES-PERSISTIR, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, G-SALIDA-RED | pendiente |
| E1-LIMITES | 3 | B | 3 | G-AISLAMIENTO, G-APROBACION, G-APROBACION-PERSISTIR, G-CLAVES, G-CLAVES-LLAVERO, G-CLAVES-PERSISTIR, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, G-SALIDA-RED | pendiente |
| E1-TALLER | 3 | B | 3 | G-AISLAMIENTO, G-APROBACION, G-APROBACION-PERSISTIR, G-CLAVES, G-CLAVES-LLAVERO, G-CLAVES-PERSISTIR, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, G-SALIDA-RED | pendiente |
| E2-FORMATOS | 3 | B | 3 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| E2-OCR | 3 | B | 3 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| E2-PDF | 3 | B | 3 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| E2-REPRESENTACION | 3 | B | 3 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| F2-BATERIA | 5 | A | 3 | F2-CATALOGO | pendiente |
| F2-CATALOGO | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | pendiente |
| F2-COMPARADOR | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F2-MARCAS | hecha |
| F2-DETECTOR | 5 | A | 3 | F2-CATALOGO, F2-GRAMATICA | pendiente |
| F2-DIMENSIONES | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F2-COMPARADOR | retirada |
| F2-DIMENSIONES2 | 5 | A | 3 | F2-COMPARADOR, F2-DETECTOR | pendiente |
| F2-DIMENSIONESB | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F2-COMPARADOR | retirada |
| F2-DIMENSIONESC | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F2-COMPARADOR | retirada |
| F2-DISPOSICIONES | 5 | A | 3 | F2-DETECTOR | pendiente |
| F2-GRAMATICA | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | pendiente |
| F2-LITERALIDAD | 5 | A | 3 | F2-DETECTOR, F2-DIMENSIONES2 | pendiente |
| F2-MARCAS | 5 | A | 3 |  | hecha |
| F2-REFERENCIAS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | retirada |
| F2-REFERENCIASB | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | retirada |
| F2-REFERENCIASC | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | retirada |
| F2-REVISION | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F2-BATERIA, F2-DETECTOR, F2-DIMENSIONES2, F2-DISPOSICIONES, F2-LITERALIDAD | pendiente |
| F4-ALCANCE | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | hecha |
| F4-DIAGNOSTICO | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | hecha |
| F4-DIAGPRUEBAS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | hecha |
| F4-HECHOS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | en-curso |
| F4-LIMITE | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | hecha |
| F4-LIMITEB | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | hecha |
| F4-LIMITEC | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEB | hecha |
| F4-METACELDA | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | hecha |
| F4-METADATOS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | hecha |
| F4-METAPRUEBAS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | hecha |
| F4-PALANCAS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, T57B | en-curso |
| F4-RANGOS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR | pendiente |
| F4-VERIFICADOR | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | en-curso |
| F4-VERIFPRUEBAS | 5 | A | 3 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F4-LIMITEC | hecha |
| G-MFA-MULTI | 3 | E | 3 | G-MFA, G-MFA-RECUPERACION | pendiente |
| G-SALIDA-MIGRAR | 3 | A | 3 | F4-LIMITE, F4-LIMITEB, G-SALIDA, G-SALIDA-RED | pendiente |
| G-SSO | 8 | E | 3 |  | en-curso |
| G-WEB-MIGRACION | 3 | C | 3 | E1-ALMACEN, H13-STRYKER-WEB-PUERTA | pendiente |
| I2-CORREO | 7 | D | 3 | H13-STRYKER-WEB-PUERTA, I0-GOOGLE | hecha |
| I3-PWA | 7 | D | 3 | E0-LEGAL, G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA, P1-CONTRATOS | pendiente |
| P1-CONTRATOS | 8 | 0 | 3 | F1-INDICE, F1-PROVEEDOR | pendiente |
| P1-SSO | 8 | E | 3 | G-MFA, H13-STRYKER-WEB-PUERTA | pendiente |
| P3-CONFIANZA | 8 | E | 3 | H13-STRYKER-WEB-PUERTA | pendiente |
| P3-WEB | 8 | E | 3 | H13-STRYKER-WEB-PUERTA | pendiente |
| P4-LEGAL | 8 | coordinador | 3 | E0-LEGAL | pendiente |
| D2-LEXNET-RECEPCION | 6 | C | 4 | D2-LEXNET, G-REGISTROS | pendiente |
| D3-ANTECEDENTES | 6 | C | 4 | D3-CLIENTES, D3-ANTECEDENTES-BASE | pendiente |
| D3-ANTECEDENTES-BASE | 6 | C | 4 | D3-CLIENTES | pendiente |
| D3-CLIENTES | 6 | C | 4 | D0-CONFLICTOS, D0-VERIFACTU, D3-CONFLICTOS-REGLAS, H13-STRYKER-WEB-PUERTA | hecha |
| D3-CONFLICTOS-REGLAS | 6 | C | 4 | D0-CONFLICTOS, H13-STRYKER-WEB-PUERTA | hecha |
| D3-FACTURAS | 6 | C | 4 | D0-CONFLICTOS, D0-VERIFACTU, D3-VERIFACTU, H13-STRYKER-WEB-PUERTA | pendiente |
| D3-HORAS | 6 | C | 4 | D0-CONFLICTOS, D0-VERIFACTU, H13-STRYKER-WEB-PUERTA | hecha |
| D3-HORAS-UI | 6 | C | 4 | D3-CLIENTES, D3-HORAS | en-curso |
| D3-HORAS-UIB | 6 | C | 4 | D3-CLIENTES, D3-HORAS | en-curso |
| D4-FIRMA | 6 | C | 4 | G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA | en-curso |
| D4-FIRMA-VALIDACION | 6 | propietario | 4 | D4-FIRMA, D4-FIRMAB, D4-FIRMAC | pendiente |
| D4-FIRMAB | 6 | C | 4 | G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA | en-curso |
| D4-FIRMAC | 6 | C | 4 | G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA | en-curso |
| D4-PORTAL | 6 | C | 4 | D4-PORTAL-PREPARAR, G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA | pendiente |
| D4-PORTAL-PREPARAR | 6 | C | 4 | G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA | en-curso |
| E3-DETECTORES | 3 | B | 4 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| E3-IDENTIDAD | 3 | B | 4 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| E3-NER | 3 | B | 4 | E1-ALMACEN, E1-LIMITES, E1-TALLER | pendiente |
| E3-REVISION | 3 | C | 4 | E1-ALMACEN, E1-LIMITES, E1-TALLER, H13-STRYKER-WEB-PUERTA | pendiente |
| E4-API | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-COTEJADOR | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-CRUCE | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-DICTAMEN | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-EXTRAER | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-INDICE | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, F1-INDICE, G-SALIDA-MIGRAR | pendiente |
| E4-INYECCION | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-PREGUNTAS | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA, G-SALIDA-MIGRAR | pendiente |
| E4-RELACION | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, G-SALIDA-MIGRAR | pendiente |
| E4-TABULAR | 3 | B | 4 | E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, E4-EXTRAER, G-SALIDA-MIGRAR | pendiente |
| E5-LEGAL | 3 | B | 4 | E0-LEGAL, E4-API, E4-COTEJADOR, E4-CRUCE, E4-DICTAMEN, E4-EXTRAER, E4-INDICE, E4-INYECCION, E4-PREGUNTAS, E4-RELACION, E4-TABULAR | pendiente |
| E5-SEGURIDAD | 3 | B | 4 | E4-API, E4-COTEJADOR, E4-CRUCE, E4-DICTAMEN, E4-EXTRAER, E4-INDICE, E4-INYECCION, E4-PREGUNTAS, E4-RELACION, E4-TABULAR, G-SALIDA-MIGRAR | pendiente |
| F3-AVISOS | 5 | A | 4 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F3-CAMBIOS | pendiente |
| F3-CAMBIOS | 5 | A | 4 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F1-RECARGA | pendiente |
| F3-SEGUNDA-LECTURA | 5 | A | 4 | F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F1-RECARGA, F2-REVISION | pendiente |
| F5-CONVENIOS | 5 | A | 4 | F0-FUENTES | pendiente |
| F5-DOCTRINA | 5 | A | 4 | F0-FUENTES | pendiente |
| F5-EURLEX | 5 | A | 4 | F0-FUENTES | pendiente |
| I2-NUBE-ESCRITOS | 7 | D | 4 | F2-COMPARADOR, F2-DETECTOR, F2-DIMENSIONES2, F2-REVISION, H13-STRYKER-WEB-PUERTA, I0-ENTRA, I0-GOOGLE | pendiente |
| I2-WORD | 7 | D | 4 | F2-COMPARADOR, F2-DETECTOR, F2-DIMENSIONES2, F2-REVISION, H13-STRYKER-WEB-PUERTA, I0-ENTRA | pendiente |
| I3-API | 7 | D | 4 | E4-API, H13-STRYKER-WEB-PUERTA, P1-CONTRATOS | pendiente |
| I3-MCP | 7 | D | 4 | H13-STRYKER-WEB-PUERTA, I3-API | pendiente |
| P2-PLANES | 8 | E | 4 | H13-STRYKER-WEB-PUERTA | pendiente |
| P3-DEUDA-WEB | 8 | E | 4 | H13-STRYKER-WEB-PUERTA, P3-MEDIR-WEB | pendiente |
| P6-PILOTOS | 8 | E | 4 | H13-STRYKER-WEB-PUERTA | pendiente |
| F6-CHAT | 5 | A | 5 | F0-BATERIAS, F4-ALCANCE, F4-HECHOS, F4-LIMITEC, F4-PALANCAS, F4-RANGOS, F4-VERIFICADOR, F6-JUEZ4 | pendiente |
| F6-JUEZ4 | 5 | A | 5 | F0-BATERIAS | pendiente |
| F6-PUBLICAR | 5 | A | 5 | F6-V12 | pendiente |
| F6-V12 | 5 | A | 5 | F0-BATERIAS, F0-RAZONAMIENTO, F6-CHAT, F2-COMPARADOR, F2-DETECTOR, F2-DIMENSIONES2, F2-REVISION, F3-AVISOS, F3-CAMBIOS, F3-SEGUNDA-LECTURA, F4-ALCANCE, F4-HECHOS, F4-LIMITE, F4-LIMITEB, F4-PALANCAS, F4-RANGOS, F4-VERIFICADOR, F5-CONVENIOS, F5-DOCTRINA, F5-EURLEX | pendiente |
| P3-MEDICION | 8 | E | 5 | F6-PUBLICAR, H13-STRYKER-WEB-PUERTA | pendiente |
| P6-ENSAYO | 8 | E | 5 | D1-ASUNTOS, D1-PLANTILLAS, D2-AGENDA, D2-CALCULO, D2-LEXNET, D2-LEXNET-UI, D3-ANTECEDENTES, D3-CLIENTES, D3-FACTURAS, D3-HORAS, D3-HORAS-UI, D3-HORAS-UIB, D4-FIRMA, D4-FIRMAB, D4-FIRMAC, D4-PORTAL, E1-ALMACEN, E1-LIMITES, E1-TALLER, E2-FORMATOS, E2-OCR, E2-PDF, E2-REPRESENTACION, E3-DETECTORES, E3-IDENTIDAD, E3-NER, E3-REVISION, E4-API, E4-COTEJADOR, E4-CRUCE, E4-DICTAMEN, E4-EXTRAER, E4-INDICE, E4-INYECCION, E4-PREGUNTAS, E4-RELACION, E4-TABULAR, E5-LEGAL, E5-SEGURIDAD, F1-FUTURAS, F1-INDICE, F1-PROVEEDOR, F2-COMPARADOR, F2-DETECTOR, F2-DIMENSIONES2, F2-REVISION, F3-AVISOS, F3-CAMBIOS, F3-SEGUNDA-LECTURA, F4-ALCANCE, F4-LIMITE, F4-LIMITEB, F4-PALANCAS, F4-RANGOS, F4-VERIFICADOR, F5-CONVENIOS, F5-DOCTRINA, F5-EURLEX, G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-MFA-MULTI, G-MFA-RECORRIDOS, G-PROXY, G-REGISTROS, G-SALIDA, G-WEB-MIGRACION, H06-PUERTOS, H13-STRYKER-WEB-PUERTA, I1-CALENDARIO, I1-NUBE, I2-CORREO, I2-NUBE-ESCRITOS, I2-WORD, I3-API, I3-MCP, I3-PWA, P1-CONTRATOS, P1-CUENTA, P1-CUENTA-UI, P1-SSO, P2-CUOTAS, P2-PLANES, P3-CONFIANZA, P3-DEUDA-WEB, P3-WEB, P6-PILOTOS, T57B | pendiente |
| E5-BETA | 3 | coordinador | R | E5-DESPLIEGUE, E5-LEGAL, E5-SEGURIDAD, F6-PUBLICAR, F6-V12, P3-MEDICION, P4-INTRUSION, P5-DESPLIEGUE, P6-ENSAYO | pendiente |
| E5-DESPLIEGUE | 3 | B | R | P5-DESPLIEGUE | pendiente |
| I1-ENTRADA | 7 | D | R | H13-STRYKER-WEB-PUERTA, I0-ENTRA, I0-GOOGLE, P5-DESPLIEGUE, P6-ENSAYO | pendiente |
| I2-WORD-PUBLICAR | 7 | D | R | H13-STRYKER-WEB-PUERTA, I0-APPSOURCE, I2-WORD, P6-ENSAYO | pendiente |
| I3-NATIVA | 7 | D | R | E0-LEGAL, G-AISLAMIENTO, G-APROBACION, G-CLAVES, G-COLA, G-MFA, G-PROXY, G-REGISTROS, G-SALIDA, H13-STRYKER-WEB-PUERTA, I0-TIENDAS, P1-CONTRATOS, P6-ENSAYO | pendiente |
| P2-PAGO | 8 | E | R | H13-STRYKER-WEB-PUERTA, P0-DECISIONES, P6-ENSAYO | pendiente |
| P4-INTRUSION | 8 | propietario | R | P5-DESPLIEGUE | pendiente |
| P4-ISO | 8 | propietario | R | P6-APERTURA | pendiente |
| P5-DESPLIEGUE | 8 | E | R | H13-STRYKER-WEB-PUERTA, P0-DECISIONES, P4-LEGAL, P6-ENSAYO | pendiente |
| P5-OPERACION | 8 | E | R | H13-STRYKER-WEB-PUERTA, P0-DECISIONES, P4-LEGAL, P6-ENSAYO | pendiente |
| P6-APERTURA | 8 | coordinador | R | E5-BETA, F6-PUBLICAR, F6-V12, P2-PAGO, P3-MEDICION, P4-INTRUSION, P4-LEGAL, P5-DESPLIEGUE, P5-OPERACION, P6-ENSAYO | pendiente |
<!-- tarjetas:fin -->

## Reglas

- Cada fila tiene un solo plan dueño. Una función nueva del plan de empresa entra aquí con su dueño en el mismo commit;
  si no tiene dueño, va al Plan 4 de la hoja de ruta como «pendiente de plan».
- Al integrar una tarjeta se marca en la hoja de ruta y, si cambia el estado de una fila, en esta tabla.
- Los diseños aprobados no se cambian sin el propietario; su estado y relación sí se anotan aquí.
