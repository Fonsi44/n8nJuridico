# P1-INVITACION-UI · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (índice de codex/invitacion-ui sobre a0a0f86, pruebas y recorridos en su worktree)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia del 14/12

- `resultado_md: true`, salida 0 y bróker cerrado. Los cuatro archivos del índice están permitidos y coinciden
  byte a byte con `codex.diff`. Huella SHA-256 de `git diff --cached --binary` en la revisión independiente de
  resultado `d32_p1_resultado` y en la de coordinación
  `7cf676c10ea02f16348f10efae37ceb4bc0f77db3fc896e22a9043ba0977b294`. La sesión original la lanzó Claude.
- Repetí las órdenes de Tests del ENCARGO. Los dos listados de Playwright dieron 6 casos en 5 archivos y 146 en 30.
  Con la compilación entregada, en el worktree, enlacé el entorno de main solo para los recorridos y retiré el enlace.
  **5/6 y 145/146**, ambos con código 1. Registros locales `tmp_codex/salidas/coord-e2e.VCH2XM/seis.log:28-52`
  y `completa.log:170-194`. No se retiró ninguna comprobación de permisos.
- En la repetición de coordinación con entorno temporal de web y cola, Vitest dio 61/61 en la focal y 431/431
  en 49 archivos en la completa. Tipos, lint y compilación dieron código 0. Stryker devolvió 0 en `coord-web.NEFUYv`, con 87/90 en Equipo
  y 103/105 en Invitaciones (98,10 %), sin tiempos agotados. Al cruzar por ruta e id y comprobar ubicación, operador
  y reemplazo, solo cambió el mutante 239 de la línea 150, de superviviente a eliminado. Conservo la cifra menor.
- La entrega puntúa 87/90 en `Equipo.tsx` (96,67 %) y 102/105 en `Invitaciones.tsx` (97,14 %), sin tiempos
  agotados. No cuentan 44 errores de compilación ni dos errores de ejecución de mutantes de limpieza en las
  líneas 32 y 33 de Invitaciones. Los seis supervivientes no se cuentan como eliminados.

## Hallazgos

- **P2 bloqueante.** En `web/recorridos/expedientes.spec.ts:113` la consulta global de `alert` encuentra el error
  correcto del segundo canje y el anunciador de ruta de Next. Playwright informa `strict mode violation` con dos
  elementos. La prueba se para antes de verificar la retirada y la desaparición de la colaboración. Confirmado
  por ambas revisiones. El fallo observado es del selector. No prueba un fallo de permisos ni permite cerrar #0051 o #0062.
- Los otros recorridos de permisos permanecen idénticos. La implementación conserva la emisión por PATCH, el canje por
  POST con la sesión destinataria, los errores locales y la copia explícita. El descarte al salir se probó en jsdom.
- Los supervivientes en Equipo afectan al valor alternativo ante JSON inválido (línea 38, tanto null como undefined
  activan el aviso local), al recorte del correo (113, el campo email ya recorta) y a la etiqueta de rol (204).
  En Invitaciones afectan a las dependencias de efectos (36 y 88, constante y código invariable por montaje) y
  al vaciado del aviso en curso (150). Conviene comprobar el rol junto al correo y el aviso durante el envío.
- #0050 y #0061 siguen abiertos. El autor registró una descarga de dependencias por pnpm al preparar la web.
  No se acredita una ejecución íntegra sin tráfico. No se conectaron proveedores del producto en los recorridos.

## Reparación P1-INVITACION-UIB

1. Reutiliza el diff completo ya entregado sobre la base actualizada y conserva las cuatro rutas y sus pruebas.
   Coordinación lo deja aplicado al worktree. No repitas la aplicación. La primera evidencia roja son las dos
   ejecuciones de Playwright de esta revisión. La orden para volver a comprobarlas está en el ENCARGO original.
2. En la otra cuenta, localiza el formulario por `getByRole("form", { name: "Aceptar invitación" })` y busca
   dentro su `getByRole("alert")`. Mantén el texto exacto, la comprobación de campo vacío y todas las aserciones
   posteriores, incluidas retirada y pérdida de la colaboración. No uses first, last ni índices.
3. Conserva la protección de los valores sensibles, la accesibilidad y todas las pruebas existentes. Cubre los dos
   huecos de prueba identificados arriba. No edites controles ni proveedores. Coordinación repetirá 6/6 y 146/146
   en navegador antes de emitir un dictamen favorable.

Aprendido: [[trampas-encargos]]

## Commit

test(recorridos): P1-INVITACION-UI, acotar la alerta del canje antes de integrar

Este resultado queda rechazado. P1-INVITACION-UIB debe completar la verificación de los dos contextos.
