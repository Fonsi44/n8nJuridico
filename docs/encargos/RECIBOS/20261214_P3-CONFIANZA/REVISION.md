# P3-CONFIANZA · Ficha local para el despacho

integrar la rama: SÍ
verificado: SÍ (15/15 focales, 791/791 web, 156/156 Playwright, 9/9 suplementarios, cinco fuentes al 100 % sin agotados)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Aprobar el corte local de la ficha y su descarga. Mantener P3-CONFIANZA abierta para el
cotejo con P4-LEGAL y la autorización del propietario. `d32_conf_encargo` revisó la petición.
`d32_conf_resultado` revisó el diff y sus pruebas por separado y recomendó integrar.
Sin P1 ni P2. Dos P3 externos al parche, con seguimiento abajo.

- Base `b1bae1d9253d06ece4d7bd9cd016b4601cff9d35`. Encargo
  `dc409a003e13774ea12e622f5aef18e5396cd80dbe1ac0514fe98ad566739f4d`.
  META rc 0, 954 s, sin vencimiento, resultado presente y ejecutor cerrado.
- Resultado `eb7d3ad8015f23f094bacff2803debb1919d63c3647bced33b7b9237602f4380`.
  Diff `3d0b622b04212c78bfdfe1f7a66f019d170466f258c59c5b4e8a0660d0005c09`.
  Comparé los bytes de ambos con el worktree `centro-confianza`. Coinciden. Diez rutas
  autorizadas, 988 líneas, `git diff HEAD --check` limpio, sin migración.
- El método distingue la fecha de consulta y la marca de copia. Repetí la sonda de los
  dos ámbitos. El método ya no atribuye la copia solo a legislación estatal. La ficha y
  el texto comparten inventario, fecha y aviso de borrador. Cotejé el alcance del segundo
  factor con `web/lib/cuenta/sesion.ts:46-60` y `mfa.ts:177-214`, y el de las credenciales
  con `web/lib/integraciones/boveda.ts:11-16`. La ficha no promete SSO activo ni avala
  el tratamiento de expedientes. En el recorrido no se abrió chat ni se hizo ningún envío.

## Contraste de coordinación

Desde el worktree, registros locales en `tmp_codex/salidas/`. Pruebas y compilación en la
cola de procesos pesados. El enlace temporal al entorno web se retiró. Inventarios de
52 esquemas iguales antes y después.

- `coord-conf-web`, `pnpm -C web test` con las tres pruebas nuevas y tokens, 15/15.
  Suite completa 791/791 en 61 archivos. `typecheck`, `lint` y `build` dieron 0.
- `coord-conf-e2e`, `PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test`, primero
  confianza, paginas y portada, 22/22. Luego 156/156 en la suite completa. Incluye
  teclado, axe, ambos temas, 1.440, 1.024, 390 y 320 píxeles, así como descarga sin
  JavaScript a 320. Los nueve pares de capturas de la ficha coincidieron byte por byte.
- `coord-conf-manual-5/suplemento.spec.ts`, nueve pasadas de Chrome 158.0.8127.109.
  A 1.440 × 903, el zoom real de 200 % dejó 720 × 451 píxeles CSS, escala visual 1 y
  razón de píxel 2. Revisé capturas de escritorio, móvil, zoom y colores forzados.
  Sin desbordamiento en los tamaños comprobados. En la muestra de textos y enlaces
  el contraste mínimo fue 5,155 en claro y 8,162 en oscuro. Foco de 3 px con separación
  de 3 px. Probé colores forzados por emulación. Comprobé los destinos de los enlaces,
  Tab, Mayús+Tab, Intro, Escape y el regreso al recorrido tras descargar.
- El árbol de accesibilidad y el DOM mostraron título, idioma es, cabecera, contenido,
  pie, un h1 y diez regiones con sus h2. VoiceOver estaba inactivo. Queda la prueba
  con lector real. Estos controles parciales no acreditan conformidad WCAG.
- La descarga `cotejo-confianza.txt` y una petición local independiente dieron los mismos
  2.224 bytes UTF-8. SHA-256 `bc26261ac22e416aae08ad3a72d3e20a5192c32de0e0b94804060e6e60cadd3a`.
  Comprobé estado 200, tipo de texto con charset, adjunto, nosniff, private y no-store,
  noindex y nofollow. Leí el adjunto guardado sin conexión.
- Incidencias del suplemento. El primer lanzador usaba `__dirname` en ESM. Sustituido por
  `import.meta.dirname`. Chrome imponía un mínimo nativo de 500 px en dos perfiles, así
  que fijé los tamaños móviles y conservé el zoom nativo en escritorio. La tercera pasada
  dio 9/9. Una ampliación que esperaba a la vez respuesta y descarga agotó 35 s. Interrumpí
  esa tanda con una prueba fallida, otra interrumpida y siete pendientes. Comprobé la
  retirada de los perfiles propios. En la quinta separé petición y descarga, 9/9.

## Mutación

Recalculé los JSON finales del autor y comprobé el texto exacto de cada fuente.
No repetí Stryker. Los informes iniciales de método y ficha requirieron reforzar las
pruebas y aislar importaciones. No se usa el porcentaje que incluía doce agotados.

| Archivo en web | Informe | Eliminados / puntuables | Errores de compilación |
| --- | --- | ---: | ---: |
| app/metodo/page.tsx | metodo3 | 12/12 | 3 |
| componentes/Publica.tsx | publica | 1/1 | 3 |
| app/metodo/confianza/page.tsx | pagina | 13/13 | 1 |
| app/metodo/confianza/comite/route.ts | ruta | 7/7 | 1 |
| lib/metodo/confianza.ts | ficha3 | 78/78 | 2 |

Cero agotados, omitidos, errores de ejecución, supervivientes o sin cobertura finales.
En Publica el único mutante puntuable afecta al índice de tabulación. El destino del
enlace se ejercita aparte en `pruebas/publica-metodo.test.tsx:130-147`.

## Pendientes

- P3 #0083. `web/componentes/Navegacion.tsx:11,18,26,47` asigna la página actual por
  prefijo. En las nueve comprobaciones de la subpágina, incluidas las dos variantes de
  menú, «Cómo verificamos» se anuncia como página actual. Corregir en la navegación común.
- P3 #0084. El alcance editorial de otros textos sigue pendiente en portada, marco,
  normas y textos legales, además de `SinFolios.tsx:27` y `chat/Compositor.tsx:70,87`.
- PENDIENTE DEL PROPIETARIO. Identidad, contacto, atribución y enlace del BOE, proveedores,
  garantías, plazos, revisión legal y publicación. Cotejar las cookies y el inventario
  de RESULTADO con P4-LEGAL antes de ofrecer la ficha fuera del entorno local.

Aprendido: nada nuevo

## Commit

feat(web): P3-CONFIANZA, presentar los controles y descargar la ficha para el despacho

Comparte la ficha entre la página y el texto y distingue cada control de las revisiones pendientes.
