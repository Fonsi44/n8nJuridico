# Comprobador de citas: lista cerrada primero · Diseño

Fecha: 2026-12-14. Sustituye el enfoque de F2-REFERENCIAS y F2-DIMENSIONES (Plan 5, fase 2), congeladas por el
propietario el 14/12 tras cuatro vueltas (A-D) sin converger.

## Intención

El abogado comprueba las citas legales de su escrito antes de presentarlo. Lo grave es dar por buena una cita mala.
Criterio del plan de empresa §13: detección de al menos el 95 % de las referencias **dentro de alcance** y cero
coincidencias falsas observadas, con denominadores publicados.

Por qué cambia el enfoque. Las cuatro vueltas reconocían citas con reglas sobre texto libre, y en cada una aparecía
una familia nueva de casos (9.º bis, 9. undecies, guiones Unicode, «Ley 9/2020» leída como artículo 9). Las dos
tarjetas resolvían por separado dónde acaba un número de artículo. Además, no había lista de siglas ni casos reales
anotados.

## Decisiones del propietario (14/12)

- La primera versión reconoce solo una **lista cerrada de las normas más citadas**. El resto sale como «no reconocida,
  revísala».
- **Delegación (14/12): «decide tú por mí… quiero una beta lo más completa posible».** Claude decide:
  - las disposiciones adicionales, transitorias, derogatorias y finales entran en la beta, en una tarjeta propia
    (F2-DISPOSICIONES) que no bloquea a la de artículos;
  - se autoriza el gasto de anotar la batería del BOE con Sonnet, estimado en 2-3 €, con un tope de 5 €.
- **Enfoque A:** primero la lista, y un detector guiado por ella. Se descartaron B (un modelo de IA que extrae citas:
  coste por escrito, resultados variables, el escrito saldría a una API en EE. UU.) y C (una quinta vuelta de
  reparación).

## Objetivos

1. **Catálogo versionado de normas citables** (`src/comprobador/catalogo.json`, generado y revisado). Lleva de 100 a
   200 normas estatales. Cada una tiene `normaId` (BOE-A-…), su designación oficial («Ley 1/2000»), su título corto
   («Ley de Enjuiciamiento Civil») y sus siglas («LEC»), más variantes cerradas de grafía (mayúsculas, puntos y
   espacios).
2. **Una sola gramática de designación de artículo**, compartida por la detección y por la lectura de rúbricas de la
   copia. Admite el número y, opcionalmente, ordinal (`º`, `.º`, `ª`) y sufijo latino de una lista fija (bis, ter,
   quáter, quinquies, sexies, septies, octies, nonies, decies, undecies, duodecies, terdecies, quaterdecies,
   quindecies, sexdecies, septdecies, octodecies, novodecies, vicies). Opcionalmente, apartado (`.1`, «apartado 2»)
   y letra («a)»). Admite también enumeraciones («9, 10 y 12») e intervalos («9 a 12»). Lo que no encaja entero en la
   gramática no se interpreta.
3. **Detector guiado por el catálogo.** Una cita es una designación de artículo unida a una forma del catálogo, en
   uno de estos patrones cerrados:
   - «artículo X de la/del <forma>»;
   - «art. X <sigla>»;
   - «<sigla> X», con o sin «art.».

   Cada cita devuelve su posición en el texto original, la norma, el artículo normalizado y la forma encontrada.
4. **Abstención explícita.** Hay tres casos:
   - una designación sin norma, o con una norma ajena al catálogo, sale como `no_reconocida`;
   - una forma ambigua, como unas siglas que comparten dos normas, sale como `ambigua` con sus candidatas;
   - nunca se elige una norma que no esté escrita.
5. **Dimensiones por cita** (identificación y tiempo) con lo que ya hay en main. Tienen tres resultados:
   - el artículo no existe en la copia → `articulo_inexistente`;
   - la vigencia a la fecha del escrito se calcula con `src/comprobador/comparador.ts`;
   - lo que la copia no resuelve sale como «no localizada», nunca como aprobado.

   La literalidad sigue en F2-LITERALIDAD.
6. **Batería y medición** antes de dar el comprobador por bueno (ver «Medición»).

## Fuera de alcance y antiobjetivos

- **Fuera de alcance en esta versión:** normas autonómicas y europeas, jurisprudencia, citas sin artículo («según la
  LEC»), y la corrección ortográfica de las siglas. Las disposiciones entran con F2-DISPOSICIONES.
- **Fracasaría aunque funcione si:**
  - da una cita por buena sin estar en el catálogo;
  - adivina la norma de un «art. 9» sin norma;
  - sus cifras se miden con los mismos casos con los que se ajustó, o sin denominadores.

## Medición

- **Batería real del BOE.** Párrafos de la copia con citas completas («artículo 24 de la Ley 1/2000, de 7 de
  enero…»). La copia guarda solo el texto, sin enlaces, así que la verdad se anota así:
  - un modelo anota la propuesta; el texto es público, así que puede enviarse;
  - el propietario revisa una muestra;
  - la regla se sella en `eval/PRERREGISTRO.md` antes de medir.
- **Batería de escritos propios** (D35). Cien escritos de prueba redactados por nosotros:
  - las siglas que usan los abogados (en el BOE, «LEC» solo aparece 12 veces y «Ley 1/2000» 517);
  - trampas: «Ley 9/2020» sin artículo, sufijos inventados, citas fuera del catálogo y designaciones ambiguas;
  - la verdad se fija al redactarlos.
- **Partición:** mitad para desarrollo y mitad ciega. El criterio del §13 se aplica a la ciega, una sola vez, con la
  configuración congelada.

## Cómo se elige la lista

Se cuentan en `source_blocks` las citas con designación oficial («Ley N/AAAA», «Real Decreto N/AAAA», «Ley Orgánica
N/AAAA» y similares) por norma citada. Se toman las más citadas, y se añaden los códigos que se citan por su nombre
(Código Civil, Código Penal, Código de Comercio, Constitución). Claude propone las siglas y el título corto de cada
una. El propietario revisa la lista antes de usarla.

## Tarjetas (sustituyen a F2-REFERENCIAS* y F2-DIMENSIONES*)

1. **F2-CATALOGO.** Script de recuento, catálogo, siglas y su revisión por el propietario.
2. **F2-GRAMATICA.** La designación de artículo y sus tests, incluida la lectura de rúbricas de la copia.
3. **F2-BATERIA.** Las dos baterías y el prerregistro. Reduce F0-BATERIAS al comprobador.
4. **F2-DETECTOR.** El detector guiado por el catálogo, que usa F2-GRAMATICA.
5. **F2-DIMENSIONES2.** Identificación y tiempo por cita, sobre F2-DETECTOR y `comparador.ts`.
6. **F2-DISPOSICIONES.** La gramática y el detector se amplían a «disposición adicional/transitoria/derogatoria/final
   + ordinal», sobre F2-DETECTOR, con sus casos en la batería.

Las dependientes (F2-LITERALIDAD, F2-REVISION, D1-PLANTILLAS, I2-WORD, I2-NUBE-ESCRITOS, F6-V12 y P6-ENSAYO) pasan
a depender de F2-DETECTOR y F2-DIMENSIONES2. Las ramas de las vueltas A-D se conservan como referencia de casos
difíciles, sin integrarse.

## Precisiones (llamadas de Claude tras la revisión del constructor; el propietario puede corregirlas)

- **Fecha del escrito.** El usuario la indica al pedir la comprobación, y por defecto es hoy. La vigencia se calcula a
  esa fecha. Cada escrito de la batería lleva la suya.
- **Qué mide el 95 %.** «Dentro de alcance» significa una cita con artículo a una norma del catálogo. Se mide la
  detección con la norma y el artículo normalizados correctos. Las dimensiones se miden aparte, con su propio
  denominador. Para que la cifra no sea circular, se publica también la **cobertura**: qué parte de todas las citas
  con artículo de la batería cae dentro del catálogo.
- **Enumeraciones e intervalos.**
  - Una enumeración da una cita por artículo, cada una con su posición, y un artículo fallido no arrastra a los demás.
  - Un intervalo da una cita de tipo `intervalo` con sus dos extremos comprobados. Los artículos intermedios, incluidos
    los bis, no se expanden en esta versión.
- **Nivel de comprobación.**
  - **Artículo:** se comprueba que exista en la copia, traduciendo el artículo normalizado a su `blockId` con la misma
    gramática aplicada a las rúbricas de la copia.
  - **Apartado y letra:** se conservan, pero salen como «no comprobado» hasta F2-LITERALIDAD.
  - **Artículos renumerados:** la vigencia y las redacciones son las de `comparador.ts` a la fecha del escrito.
- **Referencias implícitas** («dicho artículo», «el citado cuerpo legal») y **citas sin artículo** («según la LEC»).
  No se detectan y no entran en ningún denominador. La batería las incluye como trampas, para comprobar que no producen
  falsos positivos.
- **Sesgo.** El catálogo se fija y se versiona antes de sellar la batería. La cifra que decide es la de la mitad ciega
  de las dos baterías. El recuento de frecuencias no ajusta el detector.
- **Secuencia.** F2-GRAMATICA y F2-DETECTOR pueden avanzar con un catálogo provisional. La revisión del propietario
  bloquea la medición, no la construcción.
- **Escritos propios.** Los redacta Codex con datos ficticios (D35), y el propietario valida una muestra de 10.

## Lo que se deja al constructor

- El formato interno del catálogo, siempre que sea versionado, legible y generado por un script repetible.
- El tipo de las salidas, con un esquema validado en tiempo de ejecución, como el resto del comprobador.
- Cómo se reparte el trabajo de cada tarjeta. Siguen siendo obligatorios los tests primero y la puerta del 85 %.
