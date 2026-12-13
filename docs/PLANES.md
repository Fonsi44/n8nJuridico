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
| Hoja de ruta | [.projectmem/plan.md](../.projectmem/plan.md) | Claude | Plan 4 en pausa hasta la idea del propietario |
| Plan 1 · Núcleo BOE | [superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md](superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md) | Claude coordina, Codex implementa | Hecho (T1-T12) |
| Plan 2 · Corpus y chat | [.projectmem/plan.md](../.projectmem/plan.md) | Claude | Casillas; sus tarjetas están en el Plan 5 |
| Plan 3 · Motor de expedientes | [superpowers/plans/2026-12-12-motor-expedientes.md](superpowers/plans/2026-12-12-motor-expedientes.md) | Claude coordina, Codex implementa | Sin empezar |
| Plan 5 · Fuentes, chat y comprobador | [superpowers/plans/2026-12-13-fuentes-y-comprobador.md](superpowers/plans/2026-12-13-fuentes-y-comprobador.md) | Claude coordina, Codex implementa | Sin empezar |
| Plan 6 · Despacho y workspace | [superpowers/plans/2026-12-13-despacho.md](superpowers/plans/2026-12-13-despacho.md) | Claude coordina, Codex CLI por carriles | Parte construida en la web de `main` (`daf9142`) |
| Plan 7 · Integraciones y acceso | [superpowers/plans/2026-12-13-integraciones.md](superpowers/plans/2026-12-13-integraciones.md) | Claude coordina, Codex CLI por carriles | Preparado y apagado en la web de `main` |
| Plan 8 · Plataforma y lanzamiento | [superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md](superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md) | Claude coordina; lo no técnico, el propietario | Sin empezar |
| Web (`web/`) | Fusionada en `main` (`daf9142`): `web/README.md`, `web/INTEGRACIONES.md`; encargos antiguos en [web/](web/) | Codex CLI por carriles (Codex de escritorio parado) | En `main`; instrucciones de Codex de escritorio marcadas como históricas (P1-INSTRUCCIONES) |
| Ejecución en paralelo | [superpowers/plans/2026-12-13-ejecucion-en-paralelo.md](superpowers/plans/2026-12-13-ejecucion-en-paralelo.md) | Claude | Carriles y tandas definidos; tanda 0 en curso (T63, T67, web, H02 y H04 integrados; P1-INSTRUCCIONES hecha; quedan H05-STRYKER-WEB y H07-CALIBRAR; P1-CONTRATOS tras F1-PROVEEDOR) |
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
| X10 | Base común y decisiones del propietario | Plan 8 · P0-DECISIONES, P1-T67B (hecho con T67), H04-CARRILES (integrado), H05-STRYKER-WEB, H06-PUERTOS, H07-CALIBRAR, P1-CONTRATOS (tras F1-PROVEEDOR), P1-INSTRUCCIONES (hecha) | T63 integrado (calibración de `costeMB` pendiente); web en `main`; T67 integrado (`b1b84f0`); instrucciones de los carriles anteriores a la beta |
| X09 | Alojamiento | Plan 8 · P5-DESPLIEGUE (con E5-DESPLIEGUE del Plan 3) | Demo local (opción D) |
| X11 | Deuda menor de la web | Plan 8 · P3-DEUDA-WEB | Tres P3 del barrido A10: tema inicial, tipos sin consumidor (uno retirado por T68) y obligaciones de licencia |

**Fuera de la beta (plan de empresa §5):** presentar escritos por LexNET sin vía oficial (Plan 6, D0-LEXNET lo
comprueba) y el dictamen autónomo.

## Tarjetas: orden, carril y estado

Única fuente: `herramientas/tarjetas.json` (la escribe el coordinador; `node herramientas/tarjetas.mjs comprobar`).
Los demás documentos enlazan aquí y no repiten orden, carril ni estado.

<!-- tarjetas:inicio -->
<!-- tarjetas:fin -->

## Reglas

- Cada fila tiene un solo plan dueño. Una función nueva del plan de empresa entra aquí con su dueño en el mismo commit;
  si no tiene dueño, va al Plan 4 de la hoja de ruta como «pendiente de plan».
- Al integrar una tarjeta se marca en la hoja de ruta y, si cambia el estado de una fila, en esta tabla.
- Los diseños aprobados no se cambian sin el propietario; su estado y relación sí se anotan aquí.
