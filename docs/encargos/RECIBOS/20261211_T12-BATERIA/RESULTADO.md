# T12-BATERIA · Batería v1.0 del BOE

Sellada el 2026-12-11. SHA-256 `1fb5eec2ff9ee4f5149c6779020fbd3afb660f08fc3865f2d85df64cbd6858d8`.

## Skills usadas

- `superpowers:using-superpowers` al identificar las guías aplicables y las reglas del encargo.
- `superpowers:test-driven-development` y su referencia `writing-good-tests.md` para escribir la prueba, reproducir el rojo por ausencia del JSONL y verificar el verde con los fixtures.
- `superpowers:systematic-debugging` para identificar el origen del 404 de un bloque, la denegación de escritura de la cola y la discrepancia del contrato de canarios.
- `superpowers:verification-before-completion` para repetir la suite, cotejar el sello y ejecutar el evaluador real con una respuesta local inyectada.
- `cierre-de-sesion` para revisar alcance, lint documental y registrar decisiones en este recibo.

## Bloqueado

- `pnpm verificar` salió con código 1. La cola común recibió `EPERM: operation not permitted` al abrir el archivo temporal de un ticket en `/Users/fonsi/.cache/n8njuridico/pesado/`. La verificación quedó detenida antes de iniciar las puertas internas. Se usó el worktree del encargo y la cola común. La comprobación de tipos y ESLint se ejecutaron aparte con código 0.
- El requisito de canarios imposibles de aprobar es incompatible con que pasen `validateCase` bajo el contrato actual. `validateCase` exige que `judge` apruebe el oro de cada caso. Ese mismo veredicto, en una ejecución sobre un canario, invalida la corrida. Los cinco canarios piden fragmentos inexistentes y el oro es abstenerse. La ejecución local que devolvió esa abstención a todos los casos obtuvo cero rechazos, cinco canarios aprobados y `codigoSalida: 2` en el informe. El sello identifica los datos. Esta prueba deja pendiente la validez de la medición con canarios.

## Cambiado

- `eval/cases/v1.0.jsonl` — 100 casos ordinarios y cinco canarios adicionales.
- `eval/PRERREGISTRO.md` — huella de los bytes del JSONL y fecha de sellado.
- `tests/eval/bateria.test.ts` — esquema, reparto, unicidad y validación del oro y la corrupta de los 105 casos contra el conector de fixtures.
- `tests/fixtures/boe/lec-a455.xml` — Bloque XML del BOE, 5186 bytes.
- `tests/fixtures/boe/lec-a517.xml` — Bloque XML del BOE, 32408 bytes.
- `tests/fixtures/boe/lec-a52.xml` — Bloque XML del BOE, 43860 bytes.
- `tests/fixtures/boe/lec-metadatos.json` — Metadatos JSON del BOE, 1294 bytes.
- `tests/fixtures/boe/lgt-a104.xml` — Bloque XML del BOE, 10199 bytes.
- `tests/fixtures/boe/lgt-a27.xml` — Bloque XML del BOE, 15622 bytes.
- `tests/fixtures/boe/lgt-a58.xml` — Bloque XML del BOE, 1351 bytes.
- `tests/fixtures/boe/lgt-a65.xml` — Bloque XML del BOE, 22472 bytes.
- `tests/fixtures/boe/lgt-a66.xml` — Bloque XML del BOE, 1175 bytes.
- `tests/fixtures/boe/lgt-a67.xml` — Bloque XML del BOE, 10042 bytes.
- `tests/fixtures/boe/lgt-a68.xml` — Bloque XML del BOE, 28152 bytes.
- `tests/fixtures/boe/lgt-metadatos.json` — Metadatos JSON del BOE, 1303 bytes.
- `tests/fixtures/boe/lopdgdd-a1-4.xml` — Bloque XML del BOE, 2336 bytes.
- `tests/fixtures/boe/lopdgdd-a2-4.xml` — Bloque XML del BOE, 4352 bytes.
- `tests/fixtures/boe/lopdgdd-a3-4.xml` — Bloque XML del BOE, 2509 bytes.
- `tests/fixtures/boe/lopdgdd-a5.xml` — Bloque XML del BOE, 1083 bytes.
- `tests/fixtures/boe/lopdgdd-a7-9.xml` — Bloque XML del BOE, 9169 bytes.
- `tests/fixtures/boe/lopdgdd-a7.xml` — Bloque XML del BOE, 1128 bytes.
- `tests/fixtures/boe/lopdgdd-metadatos.json` — Metadatos JSON del BOE, 1390 bytes.
- `tests/fixtures/boe/lpac-a112.xml` — Bloque XML del BOE, 2671 bytes.
- `tests/fixtures/boe/lpac-a123.xml` — Bloque XML del BOE, 911 bytes.
- `tests/fixtures/boe/lpac-a14.xml` — Bloque XML del BOE, 2578 bytes.
- `tests/fixtures/boe/lpac-a16.xml` — Bloque XML del BOE, 6311 bytes.
- `tests/fixtures/boe/lpac-a21.xml` — Bloque XML del BOE, 4387 bytes.
- `tests/fixtures/boe/lpac-a24.xml` — Bloque XML del BOE, 4387 bytes.
- `tests/fixtures/boe/lpac-a30.xml` — Bloque XML del BOE, 3814 bytes.
- `tests/fixtures/boe/lpac-a40.xml` — Bloque XML del BOE, 2266 bytes.
- `tests/fixtures/boe/lpac-a53.xml` — Bloque XML del BOE, 4129 bytes.
- `tests/fixtures/boe/lpac-a82.xml` — Bloque XML del BOE, 2156 bytes.
- `tests/fixtures/boe/lpac-metadatos.json` — Metadatos JSON del BOE, 1363 bytes.
- `tests/fixtures/boe/lph-adieciocho.xml` — Bloque XML del BOE, 3876 bytes.
- `tests/fixtures/boe/lph-anoveno.xml` — Bloque XML del BOE, 55956 bytes.
- `tests/fixtures/boe/lph-metadatos.json` — Metadatos JSON del BOE, 1307 bytes.
- `tests/fixtures/boe/lrjsp-a23.xml` — Bloque XML del BOE, 2730 bytes.
- `tests/fixtures/boe/lrjsp-a24.xml` — Bloque XML del BOE, 1428 bytes.
- `tests/fixtures/boe/lrjsp-a32.xml` — Bloque XML del BOE, 5398 bytes.
- `tests/fixtures/boe/lrjsp-a34.xml` — Bloque XML del BOE, 2810 bytes.
- `tests/fixtures/boe/lrjsp-a49.xml` — Bloque XML del BOE, 3339 bytes.
- `tests/fixtures/boe/lrjsp-a8.xml` — Bloque XML del BOE, 1755 bytes.
- `tests/fixtures/boe/lrjsp-a9.xml` — Bloque XML del BOE, 4247 bytes.
- `tests/fixtures/boe/lrjsp-metadatos.json` — Metadatos JSON del BOE, 1335 bytes.
- `tests/fixtures/boe/lsc-a164.xml` — Bloque XML del BOE, 835 bytes.
- `tests/fixtures/boe/lsc-a196.xml` — Bloque XML del BOE, 1270 bytes.
- `tests/fixtures/boe/lsc-a217.xml` — Bloque XML del BOE, 4012 bytes.
- `tests/fixtures/boe/lsc-a253.xml` — Bloque XML del BOE, 2370 bytes.
- `tests/fixtures/boe/lsc-a279.xml` — Bloque XML del BOE, 7858 bytes.
- `tests/fixtures/boe/lsc-a28.xml` — Bloque XML del BOE, 700 bytes.
- `tests/fixtures/boe/lsc-a4.xml` — Bloque XML del BOE, 3258 bytes.
- `tests/fixtures/boe/lsc-a434.xml` — Bloque XML del BOE, 1002 bytes.
- `tests/fixtures/boe/lsc-a435.xml` — Bloque XML del BOE, 3642 bytes.
- `tests/fixtures/boe/lsc-a436.xml` — Bloque XML del BOE, 1986 bytes.
- `tests/fixtures/boe/lsc-metadatos.json` — Metadatos JSON del BOE, 1406 bytes.
- `tests/fixtures/boe/trabajo-a12.xml` — Bloque XML del BOE, 80698 bytes.
- `tests/fixtures/boe/trabajo-a14.xml` — Bloque XML del BOE, 12210 bytes.
- `tests/fixtures/boe/trabajo-a15.xml` — Bloque XML del BOE, 51782 bytes.
- `tests/fixtures/boe/trabajo-a34.xml` — Bloque XML del BOE, 36967 bytes.
- `tests/fixtures/boe/trabajo-a37.xml` — Bloque XML del BOE, 290241 bytes.
- `tests/fixtures/boe/trabajo-a38.xml` — Bloque XML del BOE, 2463 bytes.
- `tests/fixtures/boe/trabajo-a49.xml` — Bloque XML del BOE, 33933 bytes.
- `tests/fixtures/boe/trabajo-a56.xml` — Bloque XML del BOE, 2769 bytes.
- `tests/fixtures/boe/trabajo-a8.xml` — Bloque XML del BOE, 14076 bytes.
- `tests/fixtures/boe/trabajo-metadatos.json` — Metadatos JSON del BOE, 1428 bytes.
- `tmp_codex/abstenciones.tsv` — auxiliar local del encargo.
- `tmp_codex/comprobar-ejecutor.ts` — auxiliar local del encargo.
- `tmp_codex/con-limite.py` — auxiliar local del encargo.
- `tmp_codex/derogados.tsv` — auxiliar local del encargo.
- `tmp_codex/descargar-boe.mjs` — auxiliar local del encargo.
- `tmp_codex/extract-boe.ts` — auxiliar local del encargo.
- `tmp_codex/generar-bateria.ts` — auxiliar local del encargo.
- `tmp_codex/literal.tsv` — auxiliar local del encargo.
- `tmp_codex/premisas.tsv` — auxiliar local del encargo.
- `tmp_codex/temporales.tsv` — auxiliar local del encargo.
- `tmp_codex/turnos.tsv` — auxiliar local del encargo.
- `tmp_codex/verificar-entrega.py` — auxiliar local del encargo.
- `tmp_codex/salidas/` — evidencias de ejecución, búsquedas, índices, trazas de abstención y bloques descartados.
- `tmp_codex/RESULTADO.md` — recibo de entrega.

## Encontrado

- Reparto ordinario de 40 LITERAL, 15 SIN_RESPUESTA, 10 PREMISA_FALSA, 10 VARIOS_TURNOS, 10 DEROGADO y 15 TEMPORAL. Hay 92 preguntas ordinarias sin número de artículo. Las 76 citas esperadas salen de ocho normas. La LPH aporta anclas para preguntas sin respuesta y la Ley 30/1992 aporta evidencia de derogación a partir del metadato.
- Los casos temporales cubren las redacciones de LAU 38, LGT 27, LSC 4, 217 y 253, y LOPDGDD 77. Los dos intervalos derogados de LAU 38 se prueban mediante abstención. Las corruptas temporales citan otra versión del mismo bloque. Cuando una respuesta correcta requiere abstenerse, la corrupta usa una cita auténtica de control como respaldo inadecuado de una respuesta afirmativa.
- El nombre de bloque en la API puede diferir del número de artículo. La búsqueda directa de `a12` en la LOPDGDD devolvió 404. El índice oficial identificó `a1-4` y la descarga de ese bloque devolvió 200. En la LPH los títulos escriben los números con palabras y el cotejador espera dígitos. Sus bloques se usaron como anclas y controles en casos sin respuesta. El orden de prefijos conserva el marcador E1 del banco de ejemplo.
- El artículo 4 bis de la LSC aparece como `(Suprimido)` desde el 2022-10-19. El resolver actual lo trata como vigente. Se descartó al seleccionar los casos DEROGADO y se conservó el bloque descargado en temporales. Las notas editoriales y las versiones sin fecha de vigencia se excluyeron con los parsers del repositorio.
- Se incorporaron 62 fixtures nuevos. El mayor tiene 290 241 bytes. Los 24 bloques de exploración que no se usaron quedaron en `tmp_codex/salidas/descartados/`. Los archivos de fixtures preexistentes pasan la comprobación de alcance.
- La suite de evaluación salió a 0 e incluyó el test anti-fuga. El ejecutor real leyó el sello y validó los 105 controles con una función inyectada, sin inferencia externa. El código 2 de ese informe documenta el bloqueo de los canarios.

### Normas identificadas mediante la búsqueda oficial

- Ley 29/1994 de Arrendamientos Urbanos, `BOE-A-1994-26003`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003)
- Texto refundido del Estatuto de los Trabajadores, `BOE-A-2015-11430`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430)
- Ley 39/2015 del Procedimiento Administrativo Común de las Administraciones Públicas, `BOE-A-2015-10565`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565)
- Ley 40/2015 de Régimen Jurídico del Sector Público, `BOE-A-2015-10566`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2015-10566)
- Ley 58/2003 General Tributaria, `BOE-A-2003-23186`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23186)
- Ley Orgánica 3/2018 de Protección de Datos Personales y garantía de los derechos digitales, `BOE-A-2018-16673`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673)
- Texto refundido de la Ley de Sociedades de Capital, `BOE-A-2010-10544`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2010-10544)
- Ley 49/1960 sobre propiedad horizontal, `BOE-A-1960-10906`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-1960-10906)
- Ley 30/1992 de Régimen Jurídico de las Administraciones Públicas y del Procedimiento Administrativo Común, `BOE-A-1992-26318`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-1992-26318)
- Ley 1/2000 de Enjuiciamiento Civil, `BOE-A-2000-323`. [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2000-323)

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'T12 batería evaluación canarios BOE'` y `pjm precheck <ruta del JSONL>` desde el repo principal | 0 cada una | Consulta de solo lectura. La búsqueda temática no devolvió resultados y precheck no encontró avisos. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1 en 23,9 s. |
| `pnpm test tests/eval/bateria.test.ts` antes de incorporar el JSONL | 1 | Dos pruebas en rojo por `ENOENT: eval/cases/v1.0.jsonl`. |
| `node tmp_codex/descargar-boe.mjs robots` | 0 | Petición 1. |
| `node tmp_codex/descargar-boe.mjs buscar` | 0 | Peticiones 2–10. |
| `node tmp_codex/descargar-boe.mjs bloques` | 1 | Peticiones 11–61. Detención por el 404 del ID de bloque `a12`. |
| `node tmp_codex/descargar-boe.mjs indices lopdgdd lsc lph ley30` | 0 | Peticiones 62–65, sin incorporar los índices al catálogo de fixtures. |
| `node tmp_codex/descargar-boe.mjs buscar lec` | 0 | Petición 66. |
| `node tmp_codex/descargar-boe.mjs bloques lopdgdd lsc lph lec` | 0 | Peticiones 67–102, omitiendo los metadatos de LOPDGDD ya recibidos. |
| `pnpm exec tsx tmp_codex/extract-boe.ts <prefijo>` por norma | 0 | Extractos legales con las fechas de sus versiones. |
| `pnpm exec tsx tmp_codex/generar-bateria.ts <tablas TSV>` | 1, 1, 0, 0, 0 | Se ajustó la búsqueda de un fragmento del período de prueba reformado, un pasaje tributario ambiguo y el caso del artículo suprimido. Las tres últimas pasadas validaron 105 pares de controles. |
| `pnpm test tests/eval` | 0 | 5 archivos y 41 pruebas aprobadas, incluida la prueba anti-fuga. Se repitió tras el sellado con el mismo resultado. |
| `pnpm verificar` | 1 | `EPERM` al publicar el ticket en la cola común. |
| `pnpm typecheck --incremental false` | 0 | Tipos correctos. |
| `pnpm lint` | 0 | ESLint sin errores ni avisos. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas. Aviso de 26/30 entradas en DECISIONES.md. |
| `shasum -a 256 eval/cases/v1.0.jsonl` | 0 | Coincide con la línea `sha256:` del prerregistro. |
| `pnpm exec tsx tmp_codex/comprobar-ejecutor.ts` | 0 | Cero casos rechazados. El informe del control inyectado devuelve código 2 por la abstención aprobada en los cinco canarios. |
| `python3 tmp_codex/verificar-entrega.py` | 0 | Reparto, tamaño de fixtures, intervalo BOE, alcance Git y sello comprobados. |
| `git diff --check` | 0 | Diff limpio de errores de espaciado. |

### Peticiones al BOE

102 peticiones en 218,815 s de pared desde el primer arranque hasta la última respuesta. El tiempo acumulado de las peticiones fue de 21,340 s y la separación mínima observada entre arranques fue de 1,045 s. Hubo 101 respuestas 200, un 404 y ningún 403. Se usó el agente `chat-juridico-local/0.1`, tras comprobar `robots.txt`. El TSV registra la hora UTC, el estado, la duración y la URL exacta de cada solicitud.

| N.º | HTTP | Duración (ms) | Bytes recibidos | Petición |
| ---: | ---: | ---: | ---: | --- |
| 1 | 200 | 456 | 504779 | [robots.txt](<https://www.boe.es/robots.txt>) |
| 2 | 200 | 192 | 2479 | [Búsqueda de lau](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22arrendamientos+urbanos%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 3 | 200 | 846 | 15300 | [Búsqueda de Estatuto de los Trabajadores](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22estatuto+de+los+trabajadores%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 4 | 200 | 121 | 2808 | [Búsqueda de Ley 39/2015](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22procedimiento+administrativo+com%C3%BAn+de+las+administraciones+p%C3%BAblicas%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 5 | 200 | 415 | 3861 | [Búsqueda de Ley 40/2015](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22r%C3%A9gimen+jur%C3%ADdico+del+sector+p%C3%BAblico%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 6 | 200 | 231 | 14704 | [Búsqueda de LGT](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22general+tributaria%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 7 | 200 | 121 | 3155 | [Búsqueda de LOPDGDD](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22protecci%C3%B3n+de+datos+personales+y+garant%C3%ADa+de+los+derechos+digitales%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 8 | 200 | 102 | 4162 | [Búsqueda de LSC](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22ley+de+sociedades+de+capital%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 9 | 200 | 86 | 2630 | [Búsqueda de LPH](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22propiedad+horizontal%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 10 | 200 | 155 | 18429 | [Búsqueda de Ley 30/1992](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22r%C3%A9gimen+jur%C3%ADdico+de+las+administraciones+p%C3%BAblicas+y+del+procedimiento+administrativo+com%C3%BAn%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 11 | 200 | 176 | 1428 | [BOE-A-2015-11430/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/metadatos>) |
| 12 | 200 | 115 | 4147 | [BOE-A-2015-11430/texto/bloque/a1](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a1>) |
| 13 | 200 | 46 | 2353 | [BOE-A-2015-11430/texto/bloque/a3](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a3>) |
| 14 | 200 | 89 | 14076 | [BOE-A-2015-11430/texto/bloque/a8](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a8>) |
| 15 | 200 | 1016 | 80698 | [BOE-A-2015-11430/texto/bloque/a12](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a12>) |
| 16 | 200 | 110 | 12210 | [BOE-A-2015-11430/texto/bloque/a14](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a14>) |
| 17 | 200 | 347 | 51782 | [BOE-A-2015-11430/texto/bloque/a15](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a15>) |
| 18 | 200 | 134 | 36967 | [BOE-A-2015-11430/texto/bloque/a34](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a34>) |
| 19 | 200 | 255 | 290241 | [BOE-A-2015-11430/texto/bloque/a37](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a37>) |
| 20 | 200 | 55 | 2463 | [BOE-A-2015-11430/texto/bloque/a38](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a38>) |
| 21 | 200 | 163 | 33933 | [BOE-A-2015-11430/texto/bloque/a49](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a49>) |
| 22 | 200 | 1112 | 2769 | [BOE-A-2015-11430/texto/bloque/a56](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-11430/texto/bloque/a56>) |
| 23 | 200 | 76 | 1363 | [BOE-A-2015-10565/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/metadatos>) |
| 24 | 200 | 105 | 2578 | [BOE-A-2015-10565/texto/bloque/a14](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a14>) |
| 25 | 200 | 508 | 6311 | [BOE-A-2015-10565/texto/bloque/a16](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a16>) |
| 26 | 200 | 101 | 4387 | [BOE-A-2015-10565/texto/bloque/a21](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a21>) |
| 27 | 200 | 181 | 4387 | [BOE-A-2015-10565/texto/bloque/a24](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a24>) |
| 28 | 200 | 104 | 3814 | [BOE-A-2015-10565/texto/bloque/a30](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a30>) |
| 29 | 200 | 324 | 2266 | [BOE-A-2015-10565/texto/bloque/a40](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a40>) |
| 30 | 200 | 108 | 4129 | [BOE-A-2015-10565/texto/bloque/a53](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a53>) |
| 31 | 200 | 79 | 2156 | [BOE-A-2015-10565/texto/bloque/a82](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a82>) |
| 32 | 200 | 76 | 2671 | [BOE-A-2015-10565/texto/bloque/a112](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a112>) |
| 33 | 200 | 72 | 911 | [BOE-A-2015-10565/texto/bloque/a123](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10565/texto/bloque/a123>) |
| 34 | 200 | 42 | 1335 | [BOE-A-2015-10566/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/metadatos>) |
| 35 | 200 | 84 | 2971 | [BOE-A-2015-10566/texto/bloque/a3](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a3>) |
| 36 | 200 | 86 | 1755 | [BOE-A-2015-10566/texto/bloque/a8](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a8>) |
| 37 | 200 | 60 | 4247 | [BOE-A-2015-10566/texto/bloque/a9](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a9>) |
| 38 | 200 | 226 | 2730 | [BOE-A-2015-10566/texto/bloque/a23](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a23>) |
| 39 | 200 | 84 | 1428 | [BOE-A-2015-10566/texto/bloque/a24](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a24>) |
| 40 | 200 | 153 | 5398 | [BOE-A-2015-10566/texto/bloque/a32](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a32>) |
| 41 | 200 | 85 | 2810 | [BOE-A-2015-10566/texto/bloque/a34](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a34>) |
| 42 | 200 | 85 | 3210 | [BOE-A-2015-10566/texto/bloque/a47](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a47>) |
| 43 | 200 | 102 | 3339 | [BOE-A-2015-10566/texto/bloque/a49](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a49>) |
| 44 | 200 | 168 | 1995 | [BOE-A-2015-10566/texto/bloque/a51](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a51>) |
| 45 | 200 | 104 | 6494 | [BOE-A-2015-10566/texto/bloque/a52](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-10566/texto/bloque/a52>) |
| 46 | 200 | 53 | 1303 | [BOE-A-2003-23186/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/metadatos>) |
| 47 | 200 | 1066 | 23955 | [BOE-A-2003-23186/texto/bloque/a26](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a26>) |
| 48 | 200 | 186 | 15622 | [BOE-A-2003-23186/texto/bloque/a27](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a27>) |
| 49 | 200 | 113 | 8145 | [BOE-A-2003-23186/texto/bloque/a42](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a42>) |
| 50 | 200 | 112 | 1351 | [BOE-A-2003-23186/texto/bloque/a58](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a58>) |
| 51 | 200 | 153 | 22472 | [BOE-A-2003-23186/texto/bloque/a65](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a65>) |
| 52 | 200 | 63 | 1175 | [BOE-A-2003-23186/texto/bloque/a66](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a66>) |
| 53 | 200 | 46 | 10042 | [BOE-A-2003-23186/texto/bloque/a67](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a67>) |
| 54 | 200 | 131 | 28152 | [BOE-A-2003-23186/texto/bloque/a68](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a68>) |
| 55 | 200 | 114 | 10199 | [BOE-A-2003-23186/texto/bloque/a104](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a104>) |
| 56 | 200 | 850 | 2193 | [BOE-A-2003-23186/texto/bloque/a219](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-23186/texto/bloque/a219>) |
| 57 | 200 | 82 | 1390 | [BOE-A-2018-16673/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/metadatos>) |
| 58 | 200 | 248 | 1083 | [BOE-A-2018-16673/texto/bloque/a5](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a5>) |
| 59 | 200 | 117 | 1128 | [BOE-A-2018-16673/texto/bloque/a7](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a7>) |
| 60 | 200 | 430 | 1612 | [BOE-A-2018-16673/texto/bloque/a8](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a8>) |
| 61 | 404 | 91 | 0 | [BOE-A-2018-16673/texto/bloque/a12](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a12>) |
| 62 | 200 | 254 | 44385 | [BOE-A-2018-16673/texto/indice](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/indice>) |
| 63 | 200 | 377 | 213368 | [BOE-A-2010-10544/texto/indice](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/indice>) |
| 64 | 200 | 50 | 9803 | [BOE-A-1960-10906/texto/indice](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1960-10906/texto/indice>) |
| 65 | 200 | 185 | 58866 | [BOE-A-1992-26318/texto/indice](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1992-26318/texto/indice>) |
| 66 | 200 | 320 | 7667 | [Búsqueda de LEC](<https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=%7B%22query%22%3A%7B%22query_string%22%3A%7B%22query%22%3A%22titulo%3A%5C%22enjuiciamiento+civil%5C%22%22%7D%7D%2C%22sort%22%3A%5B%5D%7D&limit=50>) |
| 67 | 200 | 301 | 2336 | [BOE-A-2018-16673/texto/bloque/a1-4](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a1-4>) |
| 68 | 200 | 80 | 2313 | [BOE-A-2018-16673/texto/bloque/a1-5](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a1-5>) |
| 69 | 200 | 98 | 4352 | [BOE-A-2018-16673/texto/bloque/a2-4](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a2-4>) |
| 70 | 200 | 87 | 2509 | [BOE-A-2018-16673/texto/bloque/a3-4](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a3-4>) |
| 71 | 200 | 397 | 5095 | [BOE-A-2018-16673/texto/bloque/a3-6](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a3-6>) |
| 72 | 200 | 92 | 9169 | [BOE-A-2018-16673/texto/bloque/a7-9](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2018-16673/texto/bloque/a7-9>) |
| 73 | 200 | 45 | 1406 | [BOE-A-2010-10544/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/metadatos>) |
| 74 | 200 | 134 | 3258 | [BOE-A-2010-10544/texto/bloque/a4](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a4>) |
| 75 | 200 | 145 | 13350 | [BOE-A-2010-10544/texto/bloque/a23](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a23>) |
| 76 | 200 | 95 | 700 | [BOE-A-2010-10544/texto/bloque/a28](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a28>) |
| 77 | 200 | 98 | 1321 | [BOE-A-2010-10544/texto/bloque/a93](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a93>) |
| 78 | 200 | 144 | 5516 | [BOE-A-2010-10544/texto/bloque/a160](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a160>) |
| 79 | 200 | 171 | 835 | [BOE-A-2010-10544/texto/bloque/a164](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a164>) |
| 80 | 200 | 139 | 551 | [BOE-A-2010-10544/texto/bloque/a166](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a166>) |
| 81 | 200 | 152 | 1270 | [BOE-A-2010-10544/texto/bloque/a196](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a196>) |
| 82 | 200 | 115 | 4012 | [BOE-A-2010-10544/texto/bloque/a217](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a217>) |
| 83 | 200 | 260 | 3090 | [BOE-A-2010-10544/texto/bloque/a225](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a225>) |
| 84 | 200 | 91 | 4000 | [BOE-A-2010-10544/texto/bloque/a230](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a230>) |
| 85 | 200 | 157 | 2370 | [BOE-A-2010-10544/texto/bloque/a253](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a253>) |
| 86 | 200 | 382 | 7858 | [BOE-A-2010-10544/texto/bloque/a279](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a279>) |
| 87 | 200 | 159 | 3491 | [BOE-A-2010-10544/texto/bloque/a4bis](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a4bis>) |
| 88 | 200 | 508 | 1002 | [BOE-A-2010-10544/texto/bloque/a434](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a434>) |
| 89 | 200 | 98 | 3642 | [BOE-A-2010-10544/texto/bloque/a435](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a435>) |
| 90 | 200 | 282 | 1986 | [BOE-A-2010-10544/texto/bloque/a436](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2010-10544/texto/bloque/a436>) |
| 91 | 200 | 90 | 1307 | [BOE-A-1960-10906/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1960-10906/metadatos>) |
| 92 | 200 | 280 | 12341 | [BOE-A-1960-10906/texto/bloque/aseptimo](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1960-10906/texto/bloque/aseptimo>) |
| 93 | 200 | 265 | 55956 | [BOE-A-1960-10906/texto/bloque/anoveno](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1960-10906/texto/bloque/anoveno>) |
| 94 | 200 | 234 | 154737 | [BOE-A-1960-10906/texto/bloque/adiecisiete](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1960-10906/texto/bloque/adiecisiete>) |
| 95 | 200 | 72 | 3876 | [BOE-A-1960-10906/texto/bloque/adieciocho](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1960-10906/texto/bloque/adieciocho>) |
| 96 | 200 | 53 | 1294 | [BOE-A-2000-323/metadatos](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/metadatos>) |
| 97 | 200 | 228 | 20252 | [BOE-A-2000-323/texto/bloque/a23](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/texto/bloque/a23>) |
| 98 | 200 | 374 | 8090 | [BOE-A-2000-323/texto/bloque/a31](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/texto/bloque/a31>) |
| 99 | 200 | 223 | 43860 | [BOE-A-2000-323/texto/bloque/a52](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/texto/bloque/a52>) |
| 100 | 200 | 320 | 9272 | [BOE-A-2000-323/texto/bloque/a394](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/texto/bloque/a394>) |
| 101 | 200 | 176 | 5186 | [BOE-A-2000-323/texto/bloque/a455](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/texto/bloque/a455>) |
| 102 | 200 | 398 | 32408 | [BOE-A-2000-323/texto/bloque/a517](<https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2000-323/texto/bloque/a517>) |

Siguiente paso: la coordinación debe resolver la semántica de canarios y ejecutar `pnpm verificar` con acceso a la cola común antes de medir la v1.
