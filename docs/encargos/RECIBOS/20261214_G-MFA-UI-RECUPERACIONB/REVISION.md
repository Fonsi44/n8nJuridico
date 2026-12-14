# G-MFA-UI-RECUPERACIONB · Confirmación, diálogos y datos retirados

integrar la rama: NO
verificado: SÍ (sondas, 338 focales, 1133 de web, build, 159 recorridos y dos mutaciones individuales, con fallos adicionales reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver el acumulado de las cinco rutas para G-MFA-UI-RECUPERACIONC.
El encargo de SHA-256 `311d11fb731345b094a6e1add050e58f13af438eca60319415096f7abbac18c2`
pasó la revisión de `d32_recuperacionb_encargo`. Sobre la entrega, `d32_recb_resultado`
y coordinación coinciden en el NO. Ambas revisiones se hicieron sin contexto previo.
El Plan 3 exige que el diálogo de invitación y el de segundo factor no aparezcan
a la vez, que el control de reentrada detecte listas fugaces y que la clave retirada
quede vacía. La conexión del QR queda aparcada.

En `codex/mfa-ui-recuperacion-b` comprobé HEAD `0fe8494`, cinco rutas autorizadas,
índice sin diferencias adicionales y parche binario idéntico al del recibo,
`d73001bd9acb9396016fab3bd86134ca97a94736edf4b2747938e95e0688e23f`.
El ejecutor agotó 1801 s, rc 143, broker cerrado, con RESULTADO parcial de SHA-256
`1aec7ce067a3ccabff2318ed064699ec89e6d1d0d8fdbd812ced4abc46e3d8fe`.
Las cifras de 465 y 1131 que comunica son anteriores a dos controles de cierre.
En auxiliares hay pasadas posteriores con rc 0 y una mutación conjunta con rc 124.
No declaro completa esa mutación ni imputo al ejecutor mis pruebas.

### P2 · #0108, dos diálogos y un código de invitación

En `web/componentes/cuenta/Equipo.tsx:125-127,163-169,276-285` la invitación
resuelta y la apertura pendiente del segundo factor pueden llegar juntas al render.
Probé en Chrome con la petición de invitación diferida, una única respuesta
sintética de éxito y el disparador del segundo factor para el mismo miembro.
Si abro segundo factor antes de resolver, queda un diálogo y cero campos de
invitación. Al registrar en el formulario un manejador de `reset` de un solo uso
que encola `queueMicrotask(() => disparador.click())` y después resolver, obtuve
dos diálogos y un código. En ambos controles el foco queda en segundo factor
y hubo una sola petición. `cuenta-equipo-mfa.test.tsx:313-333` solo cubre el primer orden.
La revisión independiente reprodujo el segundo en jsdom con createRoot,
StrictMode y un clic pendiente antes del render, sin depender de un servidor.

### P2 · #0109, la prueba pierde un montaje transitorio

`web/recorridos/cuenta.spec.ts:41-52` comprueba añadidos que pueden estar ya
vacíos cuando se entrega el registro. Desde la raíz principal, sobre el acumulado,
`/bin/zsh -e tmp_codex/salidas/coord-relevo/recuperacion-b/transitorio.sh ../n8nJuridico-trabajo/mfa-ui-recuperacion-b`
dio 1. Transpilé la función real. El control de lista inicial, el de inserción
directa, el de sección intacta y el de ausencia funcionan. Añadir la lista dentro
de un contenedor y retirarla antes que el padre, también con dos contenedores,
pasó inadvertido en ambos casos. Se debe inspeccionar también lo retirado sin
registrar credenciales. Es un fallo probado del detector. No observé entrega
real de una lista al reentrar.

### P3 · #0110, clave en referencias de nodos retirados

En `web/componentes/cuenta/SegundoFactor.tsx:111-115,136-146,287-293,414-420`
guardé referencias a `dd code` y a su primer Text antes de enviar en el alta en frío.
Después del envío y tras continuar, el elemento estaba desconectado y ambos
conservaban el texto. El control de la lista retirada sí funcionó. La sonda
independiente amplía el fallo a 503, pagehide, Escape, cierre y desmontaje.
Se pide vaciar hojas antes de desprenderlas, sin prometer borrar copias de
cadenas de JavaScript. No se observó exposición fuera de esas referencias.

## Verificaciones de coordinación

- Repetí las tres comprobaciones iniciales con los mismos bloques de la mesa.
  En A dieron 0, 1, 0. En B dieron 0, 0, 0. Observé cero DELETE en las doce
  confirmaciones inciertas, rechazo de redirección, ocho abortos y cero filas
  con texto al continuar en ambos recorridos de alta.
- Repetí con la cola y PostgreSQL 17 desechable las pruebas de los dos archivos
  de la entrega (338/338), `pnpm -C web test` (1133/1133 en 66 archivos) y
  `pnpm -C web build`. En Chrome ejecuté los dos recorridos de cuenta del encargo
  (2/2, 22,6 s) y toda la suite de Playwright (159/159, 238,5 s), sin traza.
  En seis controles propios también comprobé la entrada solo con la cookie del
  reto, continuación única sin nodos del lote y cuatro reaperturas del mismo
  miembro con fetch o JSON pendiente. Cero fallos en esos seis.
  El control adicional de avisos descrito arriba dio 1 y reprodujo #0108 y #0110.
  Mantuve las entradas y resultados privados en memoria, retiré los enlaces
  temporales y los contenedores y comprobé de nuevo el parche intacto.
- Repetí `pnpm -C web mutar --mutate` por componente y cotejé los bytes de
  fuente e inventarios por identificador, línea, columna, mutador y huella
  de sustitución. Sin diferencias de claves en los 214 y 502 mutantes.
  En Equipo detecté 161, sobrevivieron 10, 1 sin cobertura, 41 errores de
  compilación, 1 agotado y 0 errores de ejecución. D27 da 161/172 (93,60 %)
  y 161/173 (93,06 %) incluyendo el agotado solo abajo. El id 0, L13, había
  sido detectado por el autor. El 169 de L265 sobrevive al quitar la guarda,
  los controles existentes pasan también por el desmontaje de la instancia.
- En SegundoFactor la primera repetición agotó la espera y ejecución.
  En exclusiva dio 0 a los 278,4 s. Detecté 316, sobrevivieron 24, 161 errores
  de compilación y uno en ejecución (id 6, L11). Sin agotados ni falta de cobertura.
  Tasas 316/340 (92,94 %) y 316/341 (92,67 %). De ocho agotados del autor,
  cuatro sobreviven en L496,497,499,519 y cuatro se detectan en L409 y L519.
  También detecté 129 y 280 antes supervivientes. No están acreditados como
  equivalentes los supervivientes de limpieza de L111,113,146. La tasa por sí
  sola no garantiza el tratamiento de los casos observados.
- Los controles de coordinación se conservan en
  `tmp_codex/salidas/coord-relevo/recuperacion-b/` del principal,
  incluidos `control-browser.cjs`, `control-avisos.cjs` y `transitorio.sh`.
  Trasladar a C el parche cotejado y las referencias de mutación sin tocar
  el árbol de QR. Repetir con ambas órdenes de apertura y los nodos retirados.

Aprendido: nada nuevo

## Commit

fix(web): G-MFA-UI-RECUPERACIONB, aislar cada apertura del segundo factor

Propuesta para la reparación completa. Esta entrega queda devuelta.
