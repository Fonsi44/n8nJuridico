# P3-WEB · Asunto de alquiler 024 en la portada local

integrar la rama: SÍ
verificado: SÍ (27/27 focales, 815/815 web, 159/159 Playwright, 9/9 adicionales, cuatro fuentes al 100 % sin agotados)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Aprobar esta entrega local y mantener abierta P3-WEB. `d32_p3web_encargo` revisó el
encargo y `d32_p3web_resultado` revisó el resultado de forma independiente. Ambos
favorables. Sin P1, P2 o P3 nuevos para el parche. Permanecen #0083 y parte de #0084.

- Base `48b0b9140967d116de51fe6c21faa2061749c73a`. Encargo
  `041cb31cbed8566a4830fc207b6a19cfe090cbeb586f64b9ee7ff2ead28c8d6d`.
  META rc 0 en 1.074 s, sin vencimiento, resultado presente y ejecutor cerrado.
- Resultado `afb040323b41d7b64e1203220c3c7c1cb9ff8e018240cbc0513f2e2fc53d6ceb`.
  Diff `c8d76ba2309186a39b2ae780c2b218ec4ead59307676addf725cccb45146c327`.
  Comparé los bytes de ambos con `portada-alquiler`. Coinciden. Ocho rutas permitidas,
  1.022 líneas en META y `git diff HEAD --check` limpio. Sin migración.
- Leí el contrato de la grabación, las dos salidas y la fecha que usa el pie. La sonda
  de alcance pasó de tres y una menciones restrictivas a cero en ambas fuentes. Se
  conservan las grabaciones. Una sola lectura alimenta avance, informe y TXT. Sin sello
  del ejemplo se evita atribuirle el máximo de la copia. Sin ejemplo siguen disponibles
  el buscador y el aviso. La figura jurídica y el literal del artículo 9 se presentan
  como asunto ficticio y redacción fijada, con la cuestión transitoria abierta.
- En el contraste independiente, 13 cambios de la grabación retiraron la ficha.
  Siete incoherencias con la copia retiraron el enlace fijado y conservaron el pasaje.
  Dos versiones añadidas después no desviaron la redacción elegida. Las cuatro
  combinaciones de sello y enlace dieron 1.402, 1.368, 1.211 y 1.177 bytes de texto.

## Pruebas de coordinación

Registros en `tmp_codex/salidas/coord-relevo/portada/controles/coord-p3-*` del principal.
Usé la cola para las pruebas, el build y los recorridos. Retiré el enlace de entorno al
terminar cada tanda y comprobé el inventario de esquemas antes y después.

- `pnpm -C web test` con caso-alquiler, portada-publica y tokens, 27/27. Los 63 archivos
  completos dieron 815/815. `typecheck`, `lint` y `build` de web terminaron con rc 0.
- `PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test` en los seis archivos de portada,
  diseño, grabación, páginas y normas, 40/40 en 31,8 s. Suite completa 159/159 en 2,4 min.
  Incluye el primer pantallazo a 390 × 844, el resaltado de F1, las fechas, la regla,
  la foto, el texto seleccionable y el uso de la descarga sin JavaScript.
- Repetí nueve recorridos en Chrome 158.0.8127.109, 9/9 en 8,5 s. Claro y oscuro,
  1.440, 360 y 320 píxeles, zoom del navegador al 200 % (1.440 a 720 CSS), movimiento
  reducido y tres variantes con colores forzados. Sin desbordamiento horizontal ni
  peticiones a terceros, al chat o de escritura. Navegación con Tab y Mayús+Tab,
  salto al ejemplo, foco de 3 px y apertura de BOE-A-1994-26003, a9, 08/10/2026,
  fijada BOE-A-2026-20823. Las nueve descargas reales coinciden. El TXT observado
  con sello del 13/11/2026 tiene 1.402 bytes y SHA-256
  `0ebd0cae965dd9bf442a11783b6b559368173f76e8c996b357e171bf139bb7d8`.
- En las variantes sin colores forzados medí contraste 5,867 y 7,164 para la descarga.
  El mínimo muestreado del texto sobre la foto fue 7,831. VoiceOver estaba inactivo.
  Falta la comprobación con lector real. Estos recorridos no certifican WCAG.

## Mutación

Reconté los informes finales de Stryker contra los bytes de las fuentes. El denominador
incluye supervivientes, falta de cobertura y tiempos agotados. Hubo cero de los tres,
cero errores de ejecución y cero omitidos en los cuatro archivos finales.

| Fuente bajo web | Detectados / puntuables | Errores de compilación |
| --- | ---: | ---: |
| lib/caso-alquiler.ts | 89/89 | 11 |
| componentes/CasoAlquiler.tsx | 4/4 | 2 |
| app/page.tsx | 8/8 | 6 |
| app/layout.tsx | 7/7 | 3 |

## Pendientes

- La herramienta de norma y fecha libres necesita el contrato de A y la presentación
  en E. Quedan la explicación de la fecha, el relevo efectivo, Word, coste total tras
  P2-PLANES e historial operativo. P3-MEDICION depende de F6-PUBLICAR.
- PENDIENTE DEL PROPIETARIO. Atribución, revisión legal, oferta y publicación.

Aprendido: nada nuevo

## Commit

feat(web): P3-WEB, cotejar el ejemplo de alquiler y descargar el informe desde la portada

Comparte la ficha entre la portada y el texto y conserva la búsqueda si la copia falla.
