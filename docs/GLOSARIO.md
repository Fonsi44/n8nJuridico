# Glosario

- **Abogado determinista**: evaluador sin LLM que puntúa respuestas contra casos con respuesta de oro y respuesta corrupta (Tarea 12).
- **Abstención**: el chat no responde porque no hay evidencia suficiente o la auditoría falla.
- **Advisor**: modelo consejero (Sonnet 5.5) al que Haiku 5.5 consulta dentro de la misma llamada a la API.
- **Auditor**: función pura que revisa el borrador línea a línea antes de enseñarlo (Tarea 4).
- **Bloque**: unidad del texto consolidado del BOE (un artículo, una disposición), con sus versiones.
- **Broker**: proceso `codex app-server` que arranca el plugin de Codex por cada carpeta; hay que apagarlo al acabar.
- **Cita válida**: fragmento literal de la evidencia con al menos 25 caracteres y 4 palabras por trozo.
- **Consolidado**: texto de una norma con sus modificaciones incorporadas (BOE, con 1 a 3 días de retraso).
- **Encargo**: tarea escrita para Codex en un `ENCARGO.md`.
- **Evidencia**: fragmento de fuente oficial recuperado y con vigencia resuelta, numerado `[E#]`.
- **Norma derogada / anulada**: sin vigencia por derogación (`fecha_derogacion`) o por anulación judicial (`estatus_anulacion`).
- **Recibo**: carpeta `docs/encargos/RECIBOS/<AAAAMMDD>_<TARJETA>/` con todo lo de un encargo.
- **Tarjeta**: identificador corto de un encargo en mayúsculas, p. ej. `T01-ESQUELETO`.
- **Vigencia**: si un texto está en vigor en la fecha consultada (Tarea 2).
