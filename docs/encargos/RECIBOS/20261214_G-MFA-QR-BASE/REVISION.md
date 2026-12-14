# G-MFA-QR-BASE · Lectura de la clave y retirada del reto

integrar la rama: NO
verificado: SÍ (14 focales, 867 de web, build, mutaciones, lectura independiente de los tres QR y seis grupos de retirada con fallo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Conservar el índice de `codex/qr-mfa-base` para G-MFA-QR-BASEB. La orden del propietario
de las 15:53 permite cerrar las reparaciones de esta entrega ya lanzada. La conexión
de la pantalla y el correo vinculado al reto quedan aparcados.

En la base `f636e8e` comprobé las cuatro altas previstas, sin cambios fuera del índice,
`git diff --cached --check` limpio y `cmp` exacto de `git diff --cached --binary HEAD`
con el parche `8ff58f8f75d931e01cd32bc4f8f50413b3ac6be75764effdbc3dee37bea2e923`.
META indica salida 0, sin vencimiento, RESULTADO presente y `broker_cerrado: false`.
El lanzador terminó y retiró el entorno. El dictamen previo de `d32_qr_base_encargo`
sobre `4d02a1b4cc08818d545541bc79f81041ab4daa49fb5bd741c568b456cd4b5f03` fue favorable.
La revisión de entrega `d32_qr_base_resultado` y la de coordinación coinciden en el NO.
Ambas revisiones independientes se abrieron sin contexto previo.

### P2 · #0111, se restaura el reto al reactivar contenido oculto

En `web/componentes/cuenta/ClaveTotp.tsx:42-65` el efecto de disposición que
limpia la vista también retira la escucha de `pagehide`. Bajo StrictMode, al
ocultar mediante Activity o suspender un hermano dentro de Suspense, desaparecen
el texto y el trazado. Despaché `pagehide` y `pageshow` durante esa pausa.
Al reactivar el mismo reto ambos reaparecieron, igual que al pausar sin evento.
El control visible con esos eventos sí termina con ambos vacíos.
La prueba de `web/pruebas/cuenta-clave-totp.test.tsx:409-464` no cubre esa pausa.

### P2 · #0112, el elemento vacío desprende nodos con datos

En `ClaveTotp.tsx:45-51,61-71` vaciar el elemento y quitar el atributo deja
el valor anterior en `code.firstChild` y en `path.getAttributeNode("d")` si se conservan
los nodos antes de cambiar, invalidar, desmontar o salir. Las cuatro operaciones
retienen ambos valores. El control de rerender con las mismas entradas conserva
el dibujo vigente. Un observador de hijos y subárbol sin solicitar valores antiguos
también encontró el texto previo en los nodos retirados al cambiar, desmontar
y salir. Las pruebas de las líneas 400-407 y 471-482 comprueban los elementos.
La limpieza ha de alcanzar al texto y al atributo antes de desprenderlos.

Para repetir ambos, desde el principal, con el árbol todavía en esta entrega,
`/bin/zsh -e tmp_codex/salidas/coord-relevo/qr-mfa/retirada.sh ../n8nJuridico-trabajo/qr-mfa-base`
dio 1. Son pruebas sintéticas en memoria del componente autónomo. No observé salida
de datos fuera del DOM ni he supuesto que la página actual use ese componente.
No se garantiza el borrado de copias de cadenas de JavaScript.

## Comprobaciones de coordinación

- La sonda inicial sobre la pantalla sigue dando 1 con una preparación, clave
  manual y cero gráficos, como se espera antes de la conexión. La de la librería dio 0.
  Cotejé el paquete local con el lock y `dist/index.mjs` con el control de `uqr` 0.1.3,
  SHA-256 `7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325`.
- Mi primer lector exigía atributos literales de color. Reemplacé ese supuesto por
  el color calculado en Chrome. El componente utiliza el fondo blanco del tema y
  el relleno inicial de SVG. Con el CSS de tokens, comprobé negro y blanco opacos,
  sin trazo, formato cuadrado y ancho dentro de la ventana en claro y oscuro.
  `/bin/zsh -e tmp_codex/salidas/coord-relevo/qr-mfa/leer-color-calculado.sh ../n8nJuridico-trabajo/qr-mfa-base`
  dio 0. Extraje del trazado real los módulos y verifiqué los cuatro de margen.
  OpenCV leyó las tres matrices de lados 57, 57 y 85 a cuatro píxeles por módulo
  y devolvió la URI exacta esperada en los tres casos. Solo datos sintéticos en
  memoria, sin guardar imágenes, credenciales ni trazas.
- Repetí con la cola `pnpm -C web test pruebas/cuenta-clave-totp.test.tsx pruebas/cuenta-uri-totp.test.ts`
  (14/14), `pnpm -C web test` (867/867 en 67 archivos) y `pnpm -C web build`, rc 0.
  El ejecutor informó además rc 0 de tipos, lint y los 58 controles anteriores de MFA.
- Repetí `pnpm -C web mutar --mutate` por fuente, rc 0, sin tiempos agotados,
  errores de ejecución ni mutantes sin cobertura. Cotejé bytes de fuente,
  identificadores, estados, ubicaciones y mutadores contra sus dos resúmenes.
  En URI también comparé las sustituciones con el JSON conservado.
  URI tuvo 17 detectados, 1 superviviente en L14 y 7 errores de compilación,
  17/18 = 94,44 %. ClaveTotp tuvo 48 detectados, 3 supervivientes en L22,34,35
  y 25 errores de compilación, 48/51 = 94,12 %. Ninguna tasa acredita la retirada.
- Usé contenedores PostgreSQL desechables con rol web sin privilegios de superusuario.
  Cada pasada dejó cero esquemas de prueba y conservó el parche. La suite del
  ejecutor cortada a los 290 s sí dejó uno en el Postgres habitual (#0082).
  Correspondía al directorio vacío de este árbol creado 0,356 s antes del corte.
  Comprobé titular, cuenta sintética, 29 huellas y hora, cero conexiones y bloqueos
  de terceros y ausencia de dependencias externas. Ensayé con rollback y retiré
  solo el recurso propio y su directorio. Comparación exacta de los 52 previos,
  SHA-256 `1e0b7f47750e28293ab6b9cfdb4a0ef52f7e700b9f37f26f9ea8ae7168a62e19`.

Aprendido: nada nuevo

## Commit

fix(web): G-MFA-QR-BASE, preparar la clave y el QR local del segundo factor

Propuesta para la reparación completa. Este acumulado queda devuelto.
