# P3-WEBC — Describir el alcance de la copia en el buscador público de normas

Complejidad: baja (texto de alcance y comprobación del buscador público)
Carril: A
Skills: superpowers:verification-before-completion

## Antecedentes

Avance parcial de #0084 en la superficie pública de búsqueda de normas que menciona la incidencia. Nació en `d9a3be6`. P3-WEB, `28a784a`, ya corrigió portada y metadatos. La portada dice que la copia incluye normas estatales y autonómicas y su cobertura es parcial. El buscador público aún describe la búsqueda solo como estatal. Lee el Plan 8, fase 3, y el alcance del primer corte en `docs/encargos/RECIBOS/20261214_P3-WEB/REVISION.md`. El mapa asigna la ruta web de normas al carril A. Este encargo usa solo ese punto público y su recorrido.

## Lo que hay que hacer

1. Empieza por una aserción roja en el recorrido de navegador de Normas. Entra por `/normas` y exige que el texto junto al título reconozca la cobertura parcial de normas estatales y autonómicas. Actualiza el párrafo para indicar que la búsqueda por título se hace en la copia de legislación consolidada del BOE y que incluye normas estatales y autonómicas con cobertura parcial. El texto se refiere a lo descrito por la portada para la misma copia.
2. Mantén controles, destino, campos y resultados del buscador. Usa la copia de Postgres del entorno aislado que utiliza el recorrido y comprueba que al buscar por título una norma conocida en sus datos locales se entrega el enlace a su ficha. Limita la pasada a este recorrido y coordina la reserva de navegador. El dato de prueba debe venir de la copia local de pruebas.
3. Deja abierto el resto de #0084. La redacción de la consulta del chat queda en su mesa y la de los borradores legales en P4-LEGAL. Mantén los textos de titularidad y publicación para el propietario. No introduzcas promesas de cobertura exhaustiva.

## Comprobación previa

La lectura directa de las dos rutas confirma que la portada ya ofrece el alcance parcial y que el buscador mantiene la descripción de legislación estatal consolidada. `git blame` atribuye la línea del buscador a `d9a3be6`. El alcance de los textos legales y del chat sigue pendiente en las superficies citadas por la incidencia.

## Tests

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e normas.spec.ts -g 'alcance de la copia'` con la copia de Postgres aislada y reserva de navegador
- `pnpm -C web lint`
- `git diff --check`

## Archivos que puedes tocar

- `web/app/normas/page.tsx`
- `web/recorridos/normas.spec.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

El buscador público declara el mismo alcance de la copia que la portada. El recorrido comprueba el texto y una búsqueda por título con la copia local, sin cambiar la lógica del buscador. Registra el rojo y el verde. Si la puerta vigente incluye la fuente, recalcula el archivo sin rebajar el umbral.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
