# D4-FIRMAB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base 10170af, tres rutas autorizadas, 47 focales, 521 en web, 146 recorridos y dos rojos de equivalencia)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgo que impide integrar

**P3 reproducido en componente.** El punto 3 de ENCARGO exige que una copia equivalente conserve
la revisión. En `web/componentes/redaccion/Exportar.tsx:309-320,342-344` la clave de Local
serializa el escrito como objeto. La factoría y el esquema de `web/lib/redaccion/escrito.ts:50-55,62-67`
producen órdenes de claves distintos. React desmonta Local aun cuando el valor es idéntico.

Repetí en copia de B con Vitest y las utilidades de `firma.test.tsx`. Tomé `ejemplo()`, pasé
su escrito por `escrito.parse` y comprobé igualdad estricta de valores y distinto orden de claves.
Después de Preparar hice rerender con el objeto validado. Se perdió Confirmar. Al repetir con
la petición diferida ya confirmada se abortó la señal y, al entregar el PDF, hubo cero descargas
en lugar de una. Dos fallos de dos, 43 pruebas ajenas omitidas por el filtro. Evidencia local
`~/.cache/n8njuridico/coord-valor.cAzV9X/valor.log`. No identifiqué en la interfaz actual un flujo
que haga esa sustitución. No he observado una descarga ajena ni una salida de datos.

Pido D4-FIRMAC en el mismo árbol. Identidad estable de valores, incluido el orden de apartados
y tramos, texto y cita. No normalizar el texto vivo. Conservar la invalidación ante cambios reales
y las comprobaciones de B. El abogado sigue siendo responsable de la firma y validación externas.

## Verificación y límites

- META registra éxito y RESULTADO presente. El indicador de cierre del broker es falso. La rama de
  `apagarProcesos` sin hijo ni sesión devuelve false (herramientas/codex.mjs:181-184). El índice
  coincide con el parche `8af238126e1257c274f8a36883fdde67f905c4f113c3d7ca01275144c3dc350f`.
- Revisión independiente de lanzamiento `d32_firmab_lanzar` sobre el borrador
  `61bcc6cac317bffcc73b8d8c3a1c8a466e14a9a1f16d6edb2c97cd9efe833e5b`. Para la entrega,
  `d32_firmab_resultado` contrastó el plan 6, la especificación, el componente y las pruebas.
  Comprobó seis reaperturas, incluso con rechazo tardío, y señaló el P3. Su dictamen favorable
  condicionado a recorridos no cierra el punto 3. Lo dejo en NO por los dos rojos reproducidos.
- En `tmp_codex/salidas/coord-web.0s8E4R` del árbol, repetí la orden focal, la suite web,
  typecheck, lint, build y mutación de Exportar. Todo rc 0. No quedaron nuevos esquemas de
  prueba. Autor y repetición coinciden, 195 eliminados de 212 (91,98 %), 16 supervivientes,
  1 sin cobertura, 55 errores de compilación y ningún tiempo agotado de Stryker o Vitest.
- Los mutantes 4 y 267 afectan al valor por defecto que los llamadores pasan explícitamente
  y al sentido del contador de sesiones que solo requiere claves distintas. El 58 conserva
  un setter estable. 64, 89, 150, 151, 156, 188 y 209 dejan huecos en la comprobación de
  limpieza, guardas redundantes, foco, orden de tabulación, ajuste del texto y vuelta. 231,
  239, 240, 249 y 262 afectan a las condiciones de presentación del medio local, selector
  sin editores y tramos. 275 y 276 cambian clases visuales. No se acredita cobertura de
  esos casos por el mero porcentaje.
- Playwright en `coord-e2e.3eNjWB`, lista de 146, exportación y escrito en nube 5/5 sin
  conexiones y 5/5 con conexiones simuladas, suite 146/146. En `coord-e2e.zNqOHc` comprobé
  además dos cierres y reaperturas en Chromium, uno durante fetch y otro en blob. En ambos
  ya se había abortado antes de recibir close. Cero clics tardíos y diálogo nuevo listo.
  Conservar el nombre, foco y los permisos por destino sigue siendo condición en C.
  Sin llamadas reales a proveedores ni material de firma.

Aprendido: [[trampas-encargos]]

## Commit

fix(redaccion): D4-FIRMAB, conservar la sesión y el destino al exportar

La rama sigue pendiente de D4-FIRMAC por la comparación del escrito.
Repetir la verificación de la descarga y las dos modalidades de conexión.
