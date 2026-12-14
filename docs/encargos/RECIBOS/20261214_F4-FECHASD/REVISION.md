# F4-FECHASD · Alcance de la fecha en la pregunta completa

integrar la rama: NO
verificado: SÍ (18 comprobaciones del encargo, dos contrastes propios, pruebas de pipeline y evaluación, general y mutación completa)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver el acumulado de `codex/fechas-consulta` para F4-FECHASE. D32 aprobó el
encargo de SHA-256 `6fcdea260278dadbda751b37fdddf0b9bb41a6e893cf0f31bf3f042b74110a1e`.
La revisión de la entrega por una sesión nueva y la de coordinación coinciden
en el NO. El nuevo análisis separa posiciones y supera los contrastes conocidos.
Todavía selecciona un día de vigencia cuando admite otra lectura.

### P1 · #0101, el día puede fechar la magnitud

En `src/pipeline/plan.ts:129-151` la rúbrica se admite por la acción, una forma
aparentemente plural y la ausencia del complemento en una lista de ocho nombres.
En «Para un ejercicio cerrado en 2013, ¿qué requisitos exige el artículo de
certificación de existencias a fecha de 30 de junio de 2024?» las existencias
se pueden certificar a ese día. También se busca con liquidación de intereses
o atrasos y evaluación de activos o pérdidas. La misma función de un estado a
fecha se rechaza para saldos. Además, `:161-168` devuelve antes de consultar
esa lista con un sujeto corto. «¿Qué saldos determina el texto aprobado en 2013
a 30 de junio de 2024?» y «Para un ejercicio cerrado en 2013, ¿qué pagos exige
el artículo a 30 de junio de 2024?» pasan con el día propuesto.

Se requiere distinguir positivamente la función del objeto y la del complemento
en la pregunta completa y cerrar la duda. Ampliar la lista con los ejemplos
descubiertos volvería a dejar pasar otra magnitud intercambiable.

### P1 · #0102, se acepta un posible extremo de intervalo

En `plan.ts:92-98,111-113,148-151` la forma de plural y la exclusión de meses,
días y algunos relativos admiten como materia «Reyes» y «Navidades». Con
«contratación de Reyes a 30 de junio de 2024» es posible un intervalo.
«De entonces» y «de miércoles» sí se detienen. El año incidental y la repetición
del día en el historial no resuelven qué se está fechando.

D32 reprodujo los dos riesgos con otros valores, dos relojes, propuesta de día
o de año, dos cierres, historial vacío o día repetido, conector vacío o tres
versiones ficticias. En cada ejemplo P1 de su contraste hubo 16 búsquedas
indebidas de 32, ocho sin evidencia y ocho con el pasaje intermedio del
31/01/2024 enviado al redactor en lugar de pedir precisión. Ni el pasaje de
2010 ni el de febrero de 2024 se enviaron. Las ejecuciones fueron en memoria.

### P2 · #0107, el núcleo y la especificación nominal

`plan.ts:115-123,143-145` permite «tipos de permisos» y «plazos de recurso»
en el objeto corto, pero exige que el sintagma entero coincida con un plural
al aparecer la rúbrica. Se pierde la consulta al artículo de inscripción de
licencias y al de renovación de autorizaciones, respectivamente. Funciona con
«permisos» y «plazos» solos. A la vez, se acepta una pregunta incompleta
cuando el supuesto núcleo es un adverbio. «Qué plazo de anteriormente fijaba el
artículo» y «qué tipo de posteriormente exigía la norma» dan paso a buscar.
Se pide reconocer el núcleo y trasladar su función a ambos marcos.

## Reproducción y puertas

- Cotejé HEAD `e46a692`, las cuatro rutas autorizadas, 994 altas, 22 bajas,
  `git diff --cached --check` y la igualdad del índice y los archivos con
  `codex.diff` (SHA-256 `9c38507731184733ae3f3059c5b21792b52e6f217c5771127744dbf388b4e388`).
  El RESULTADO del recibo coincide con el local, SHA-256
  `36c4fa1bf592b5475153617e163f03272307fd1d9a8414590996a94289f46eb3`.
  El proceso venció a los 1801 s, rc 143, broker cerrado. La instrumentación
  de 510 que registra en su informe no es una pasada completa.
- Repetí desde el árbol los dieciséis guiones del encargo y los dos bloques
  locales. Todos dieron 0 tras D, incluidos los intervalos y las cuatro
  variantes de sintagma frente a C. En
  `/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas`
  del principal (variable `d`), `/bin/zsh -e "$d/contraste-d-independiente.sh"`
  pasó de 24 búsquedas indebidas y 20 omisiones en C a cero de 112 en D.
  El guion tiene SHA-256 `c740de8e084f608294d21a669a973eb76224ae7b3a787cbbbb3b8799edfe8ab3`.
- En la misma sesión de pruebas, `/bin/zsh -e "$d/contraste-relevo-d.sh"`,
  SHA-256 `d07d48fb6e0ff165310bfc313c7ef6683523a2e58bb73ad2091d95f0d049eb56`,
  dio 1. De 512 recorridos con `runQuestion` y proveedor y conector sintéticos,
  hubo 136 búsquedas indebidas y 16 omisiones. Se contrasta el filtro, la
  decisión y el número de búsquedas. El conector de esta prueba está vacío.
  La selección de la versión se observó en la prueba independiente de D32.
- Ejecuté las cuatro órdenes de ENCARGO, líneas 177-180, con GITHUB_ACTIONS=false
  y N8N_LIVE=0. Pasaron 507 de 507 focales, 906 de 906 de pipeline y evaluación
  y 2291 de 2292 generales con una omitida. El autor registró 2288 y cuatro
  omitidas. En mi cobertura comprobé los 159 enunciados, 18 funciones y
  105 ramas ejecutados en plan.ts. No utilicé material ciego.
  En las dieciocho comprobaciones de D, tres guiones históricos
  (contraste-105, neutral y sonda-fechas) usan la v1.1 de desarrollo prevista
  en ENCARGO, línea 173. En E las regresiones automáticas retienen su oráculo
  y los nuevos contrastes manuales se limitan a datos sintéticos.
- La pasada completa de coordinación duró 214 s. Confronté los bytes de
  la fuente (SHA-256 `e16378ad3c3b6bd2c14689f5714f2bd49f34a764a2ebcecf85f17a2983f4cc33`)
  y las 510 claves de la instrumentación estática, corrigiendo en ella el
  origen de líneas y columnas de 0 a 1. Informe `coord-d/mut-plan.json`,
  SHA-256 `4c48f72bf7c96cfddb9a87bfd9fadd2cb7967249f4084e6c06df096414c3abab`.
  Hubo 363 detectados, 16 supervivientes, 0 sin cobertura, 34 agotados,
  97 errores de compilación y ninguno de ejecución ni ignorado. Stryker
  indicó 96,13 %. Sin acreditar agotados, 363/379 (95,78 %) y 363/413
  (87,89 %) con ellos solo en el denominador.
- Los dos tramos completos que dejó el ejecutor en sus auxiliares, D-t1
  y D-t2b, solo cubren 222 claves de esas 510. Entre ambas ejecuciones
  cuatro agotados pasan a detectados, dos detectados y un superviviente
  pasan a agotados. No sumé puntuaciones de ejecuciones distintas.
  Revisé los supervivientes de L41 y L43 (anclaje de la cerca JSON y
  rechazo temprano), L63-64 (valores por defecto de capturas), L205 y
  L215 (ruta de estado y delimitadores) y L235 (límite tras el año,
  incluida una sustitución por el texto completo). No se acredita
  equivalencia general. Deben probarse las fronteras de mención y los
  marcos incompletos sin depender solo de la puntuación.
- Al vencer D quedó una base de verificación del tramo D-t3. Contraste
  antes/durante, PID, instante de alta y titular acreditados. Sin clientes,
  bloqueos, esquemas añadidos ni tablas de usuario. Ya retirada sin forzar
  conexiones. La que aparece al final de mi repetición general de mutación
  era simultánea al control de gasto y después desapareció por su cauce.
  No se tocó la base del proyecto. Evidencias en `coord-d/` y
  `retirada-eb-d.log` de la carpeta de coordinación.

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-FECHASD, distinguir el día de consulta del objeto fechado

Propuesta para una reparación que supere los contrastes de hechos e intervalos.
