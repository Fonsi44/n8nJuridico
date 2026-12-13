---
titulo: Cómo redacta Codex un encargo en la mesa
fuentes: [.agents/skills/encargo-codex/SKILL.md, docs/conocimiento/paginas/trampas-encargos.md]
actualizado: 2026-12-13
---

Pasos de cada borrador de la [[mesa-redactor]] (D7, «Codex encarga, Claude audita»).

1. Lee su apartado del plan, las decisiones que cite (`docs/DECISIONES.md`), la spec si la hay, y busca antecedentes
   con `rg -i "<tema>" docs/` y `pjm search "<tema>"`. Lee el código actual que va a cambiar; cita `archivo:línea`.
2. Escribe `tmp_codex/mesa/encargos/<TARJETA>.md` con las secciones de los modelos: título, `Complejidad:`, `Carril:`,
   `Skills:`, `## Antecedentes`, `## Lo que hay que hacer` (pasos copiados o derivados del plan, con firmas, nombres
   y valores exactos), `## Comprobación previa` (el rojo observado sobre el código actual, ejecutándolo, o por qué no
   aplica; la fuente de cada cifra), `## Archivos que puedes tocar` (lista cerrada, rutas exactas, sin directorios),
   `## Tests` (órdenes exactas) y `## Aceptación`, y el cierre «No hagas commit…» de los modelos.
3. Valida el texto, a 0 problemas salvo los de secciones que el modelo no lleva:
   `node -e 'import("./herramientas/lib/codex.mjs").then(m=>console.log(m.comprobarEncargo(require("fs").readFileSync(process.argv[1],"utf8"),{tarjeta:process.argv[2]})))' tmp_codex/mesa/encargos/<TARJETA>.md <TARJETA>`
4. Reglas de alcance:
   - Cada archivo de la lista es del carril de la tarjeta o no tiene dueño; nunca archivos compartidos del coordinador
     (`carriles.json`, `tarjetas.json`, `.gitleaks.toml`, configuraciones de Stryker, `package.json`, migraciones
     ya existentes).
   - Las migraciones nuevas de la web se llaman `0NN_<carril en minúscula>_<nombre>.sql` con el siguiente número
     libre en `web/migraciones/`; el coordinador renumera si dos carriles chocan. Las del motor van en `db/motor/`.
   - Cada archivo fuente de la lista lleva su prueba: la puerta exige el 85 % de mutación por archivo tocado.
   - Si la tarjeta necesita una decisión del propietario (gasto, cuenta, legal) o una API externa cuya versión no
     puedas comprobar sin red, no la inventes: escribe `PENDIENTE DEL PROPIETARIO: <qué>` (decisiones) o
     `PENDIENTE DEL COORDINADOR: <qué>` (versiones y API) en Antecedentes.
   - Si el plan no basta para que el encargo sea inequívoco, escribe la duda en `## Dudas para el coordinador` en
     lugar de decidirla en silencio.

## Motivos frecuentes de «corregir»

- Pasos inequívocos: firmas, nombres, valores y rutas exactas; sin «manejar casos límite» ni «añadir validación».
- Cada cifra con su fuente; el rojo de la comprobación previa observado ejecutándolo, no supuesto.
- Seguridad: autorización por recurso (404 para lo ajeno), datos de clientes cifrados, nada en registros generales.
- Lecciones del proyecto: `pjm search "<tema>"` y `docs/conocimiento/paginas/trampas-encargos.md` antes de redactar.
