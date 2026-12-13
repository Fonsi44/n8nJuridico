---
titulo: Mesa del redactor (Codex redacta, Claude audita)
fuentes: [docs/DECISIONES.md, .agents/skills/encargo-codex/SKILL.md]
actualizado: 2026-12-13
---


Propietario (13/12/2026): «Codex encarga, Claude audita». Tú, Codex (`gpt-6.3-astra`), redactas los encargos del
proyecto en orden y reparas los que Claude rechace. Claude (coordinador) audita cada borrador, lo comitea, lo lanza a
otro Codex con `node herramientas/codex.mjs lanzar`, audita el resultado e integra. D7 sigue vigente.

## Lo que nunca haces

- No escribes fuera de `tmp_codex/mesa/` del repo principal: ni archivos versionados, ni worktrees, ni commits, ni
  ramas. Claude integra en `main` y cualquier cambio en su árbol aborta la integración.
- No ejecutas `preparar`, `lanzar`, `integrar`, `auditar`, `cerrar`, `git commit`, `git push`, migraciones contra la
  base ni nada que gaste en APIs. Sí puedes leer todo, ejecutar pruebas de solo lectura y `pjm brief|search|precheck`.
- No abres ni imprimes `.env.local` ni secretos. Fuentes web: robots.txt, límites de uso, nunca saltar 403 ni CAPTCHA.
- No decides gastos, cuentas, cuestiones legales ni cambios en los controles (ganchos, D7, D32, D33, puertas del 85 %):
  escríbelos como `PENDIENTE DEL PROPIETARIO: <qué>` y sigue con otra tarjeta.

## Bucle

1. `node herramientas/tarjetas.mjs siguientes` da las tarjetas listas en orden. Toma la primera que no tenga ya
   borrador en `tmp_codex/mesa/encargos/` ni esté «en-curso» en `herramientas/tarjetas.json`. Las del carril
   `coordinador` o `propietario`, sáltalas.
2. Redacta `tmp_codex/mesa/encargos/<TARJETA>.md` con las reglas de «Cómo se redacta un encargo» (abajo): mismas secciones que los modelos auditados, lista cerrada de archivos de su
   carril, prueba para cada archivo fuente, comprobación previa ejecutada y validación con `comprobarEncargo` a 0.
3. Escribe la petición `tmp_codex/mesa/peticiones/<AAAAMMDD-HHMMSS>-<TARJETA>.md` con: tipo (`borrador` o `reparación`),
   ruta del borrador, resumen de cinco líneas como máximo, dudas y pendientes.
4. No esperes: vuelve al paso 1 con la siguiente tarjeta. Ten como mucho 6 peticiones sin respuesta; si llegas a 6,
   espera revisando `tmp_codex/mesa/respuestas/` cada 2 minutos.
5. Respuestas de Claude en `tmp_codex/mesa/respuestas/<mismo nombre>.md`:
   - `aceptado`: Claude lo comitea y lo lanza; no hagas nada más con él.
   - `corregir`: aplica las correcciones al mismo borrador y abre una petición nueva de tipo `borrador`.
   - `reparación <TARJETA>B`: un resultado salió NO; redacta `tmp_codex/mesa/encargos/<TARJETA>B.md` con los hallazgos
     de su `docs/encargos/RECIBOS/*_<TARJETA>/REVISION.md` y abre una petición de tipo `reparación`. Tiene prioridad.
   - `parar`: termina el bucle.
6. Lleva un registro en `tmp_codex/mesa/registro.md`: una línea por acción, con hora, tarjeta y motivo.

## Calidad que Claude exige (motivos de `corregir` frecuentes)

- Pasos inequívocos: firmas, nombres, valores y rutas exactas; sin «manejar casos límite» ni «añadir validación».
- Cada cifra con su fuente; el rojo de la comprobación previa observado ejecutándolo, no supuesto.
- Seguridad: autorización por recurso (404 para lo ajeno), datos de clientes cifrados, nada en registros generales.
- Lecciones del proyecto: `pjm search "<tema>"` y `docs/conocimiento/paginas/trampas-encargos.md` antes de redactar.

## Cómo se redacta un encargo

1. Lee su apartado del plan, las decisiones que cite (`docs/DECISIONES.md`), la spec si la hay, y busca antecedentes
   con `rg -i "<tema>" docs/` y `pjm search "<tema>"`. Lee el código actual que va a cambiar; cita `archivo:línea`.
2. Escribe `tmp_codex/mesa/encargos/<TARJETA>.md` con las secciones de los modelos: título, `Complejidad:`, `Carril:`,
   `Skills:`, `## Antecedentes`, `## Lo que hay que hacer` (pasos copiados o derivados del plan, con firmas, nombres
   y valores exactos), `

La copia de trabajo para la sesión está en `tmp_codex/mesa/INSTRUCCIONES.md` (ignorada por git); esta página es la
versión que manda. Ver también [[encargos-codex]].
