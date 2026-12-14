# F4-FECHAS · Fecha de consulta y año contextual

integrar la rama: NO
verificado: SÍ (266/266, 665/665, 2.050 correctas y una omitida en mi repetición, dos P1 reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Conservar las cuatro rutas en `codex/fechas-consulta` para F4-FECHASB. En el candidato se recuperan
las dos preguntas de #0089. Dos regresiones pueden fijar la vigencia en función de otro hecho o
del final de un intervalo. #0089 sigue abierta. Ambos brazos del futuro experimento de artículo
deben partir de la misma revisión corregida. Sin medición de cobertura ni gasto.

`d32_fechas_encargo` cotejó el encargo y su clasificación independiente de fechas antes del
lanzamiento. `d32_fechas_resultado` revisó la entrega sin editarla y dictaminó NO. Comprobé
`git diff HEAD --check`, el resultado y el parche binario de 341 líneas contra el recibo.
Base `eaf084705c1a00d75784afe0bb16de8f8683df21`, SHA-256 del parche
`e9fbb28a0b614466dfb4813e5b02b46718ab32a35f18b32a3d0bb8e51536b992`. Salida 0 en 1.009 s.
Solo cambia `src/pipeline/plan.ts` y las pruebas de plan, ejecución y batería. Se mantiene la
entrada sellada v1.1, SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`.

## P1 #0101 · La fecha de un hecho gobierna la búsqueda

En `src/pipeline/plan.ts:102-114` basta encontrar un predicado en la pregunta y evitar algunas
palabras. «¿Permite el texto aprobado en 2007 aplazar el vencimiento a 12 de abril de 2021?»
fecha el vencimiento. Con propuesta 2021-04-12 el filtro devuelve ese día, la búsqueda se
ejecuta una vez y el conector vacío lleva a `sin_evidencia`. En T39 devuelve null y
`fecha_por_precisar` con cero búsquedas. También ocurre con el traslado de la firma y
la rectificación de la fecha de factura. D32 identificó «¿Qué decía el texto aprobado
en 2007 acerca del acuerdo firmado a 2021-04-12?». Reproduje la diferencia con «sobre el
acuerdo», que sí se detiene. La pregunta de la firma con «es cierto que» ya quedó
corregida entre las dos versiones del parche.

## P1 #0102 · Un intervalo se interpreta como consulta puntual

En `plan.ts:110-112` se descarta «de» antes del año contextual, pero después solo detecta
ciertos meses. D32 y coordinación confirmamos «Para el texto aprobado en 2007, ¿qué regía
de setiembre a 2021-04-12?» y «¿Qué regía según el texto aprobado en 2007 de su entrada en
vigor a 12 de abril de 2021?». Ambos aceptan la fecha final y buscan. Los controles «enero»
y «septiembre» se abstienen. Añadir la grafía alternativa de septiembre dejaría el segundo
fallo intacto. Exigir una construcción completa en que la fecha delimite la consulta.

En los tres casos de D32, con versiones inventadas de 2007, 2020 y 2023, el revisor obtuvo el
evento de `src/pipeline/run.ts:281-284` con referencia 2021-04-12 y versión 2020-01-01. En
la etapa parcial la parada deliberada llegó después de seleccionar la evidencia. La prueba
ilustra el riesgo de selección, sin afirmar un daño jurídico en una consulta real.

## P2 #0103 · Se descarta un complemento del sustantivo

«¿Qué decía el artículo del texto aprobado en 2007 a fecha de 12 de abril de 2021?» sigue
en null por «del» en `plan.ts:110`, igual que «¿Qué plazo de recurso establecía el texto
aprobado en 2007 a 12 de abril de 2021?». El control sin ese complemento sí pasa. Conservar
el corte inequívoco diferenciándolo de los extremos de intervalo. Sin P3 adicionales.

## Reproducción y alcance

En el worktree de A ejecuté estas sondas locales con `node --import tsx --input-type=module`
por la entrada estándar. Usan filtro, `runQuestion` y `limitarModeloEval` reales en etapa
`busqueda`, un plan simulado y conector vacío. Comparan propuesta 2021-04-12 y 2007-01-01
con el reloj de la propuesta y el de Madrid. Cada script sale con 1 si hay discrepancias.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas
/bin/zsh -e "$d/cortes.sh"
/bin/zsh -e "$d/rangos.sh"
/bin/zsh -e "$d/sintagmas.sh"
```

| Sonda | Base de T39 | Entrega |
| --- | --- | --- |
| cortes | 8 omisiones de 64 | 18 búsquedas indebidas de 64 |
| rangos | 4 omisiones de 32 | 6 búsquedas indebidas de 32 |
| sintagmas | 8 omisiones de 20 | 6 omisiones de 20 |

Los conjuntos dirigidos incluyen controles comunes. No se suman como casos únicos.
Los ejemplos con «aplazar el vencimiento», «de su entrada en vigor» y «artículo del»
bastan para reproducir los tres defectos. Se conservan las respectivas huellas SHA-256.

```text
c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4  cortes.sh
f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131  rangos.sh
b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91  sintagmas.sh
```

## Verificación

- Vi el rojo registrado por el autor, 27 fallidas y 207 correctas. Repetí las tres sondas
  del encargo, todas con salida 0. Ningún fallo en 14 reglas por reloj ni en seis recorridos.
  Con el oráculo externo de 105 filas solo cambiaron las líneas 97 y 100 respecto a T39.
  Con el reloj de evaluación 105/105. Con 1991-04-25, 2026-12-14 y 2065-01-02, 25 referencias
  y 80 fechas del reloj en cada uno. Sin cambios en los cinco canarios.
- Repetí el foco con URL vacía y Git ausente, 266/266. Con
  `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval`
  obtuve 665/665. Con `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, 2.050 y
  una omitida de 2.051 en 86 archivos. El verificador general restablece el entorno Git.
  El autor obtuvo 2.047 y cuatro omitidas de adaptadores. Catálogo de mantenimiento sin
  bases de verificación, roles de motor ni su candado al principio y al final de mi ejecución.
- Cotejé los 8.341 bytes de la fuente y 370 claves distintas de `mutation-2.json`.
  280 eliminados, 12 supervivientes, 14 agotados, 64 errores de compilación. 280/292
  (95,89 %) sin agotados y 280/306 (91,50 %) al penalizarlos. Excluí el primer informe
  sobre otros bytes. No repetí Stryker.

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-FECHAS, distinguir la fecha de consulta del año contextual

Propuesta retenida hasta resolver los dos usos ambiguos y el complemento nominal.
