# Auditoría del procedimiento, 2026-12-12

Pedida por el propietario: «una auditoría de todo el procedimiento actual… optimizar los procesos, para que no sean
repetitivos o redundantes, y nos permitan avanzar más rápidos sin perder calidad». Hecha por Claude con el advisor.
**No se ha cambiado nada todavía**: son propuestas, ordenadas por el tiempo que se pierde hoy.

## Datos (de los recibos, el registro de la sesión y `git log`)

- 59 encargos; 31 integraciones con `Autor-codigo: codex` desde el 11; 9 encargos reabiertos, 19 reaperturas.
- Cada integración verifica la punta con `pnpm verificar`: **865 s, de ellos 14 min de Stryker global**. El pre-push
  vuelve a verificar la punta (`herramientas/verificar.mjs`, `verificarPush`), que suele ser otra porque entre medias se
  comitean recibos y documentos: **otra vez 14 min** para un cambio que solo toca `docs/`.
- Los encargos de Codex cuyo encargo pedía `pnpm verificar` ejecutaban el Stryker global en su worktree; nunca acaba en sus 285 s y
  después el coordinador repite Stryker a mano (21 veces esta sesión).
- 95 consultas al advisor y 11 órdenes denegadas por consulta caducada (D32): 4 justo después de consultar (la
  respuesta aún no cuenta), 3 caducadas por la salida de mis propias herramientas (un commit protegido, el arranque de
  la evaluación), 4 por mensajes del propietario o avisos de trabajos (la regla «tras cada resultado» del propietario).
- Reaperturas por causa: 5 por defectos de mi encargo o de un consejo (contradicciones, suposiciones sin comprobar,
  topes mal redactados); 5 por fallos lógicos de Codex que cazaron mis sondas; 5 por el entorno de verificación (tests
  que dependen del `.git`, una herramienta que importa TypeScript, un choque al integrar); 2 por cobertura o mutantes;
  2 de la auditoría A03, que se paró a los 120 s.
- Mediciones de pago: el brazo base (3 réplicas en vivo) inválido por un guarda del evaluador; la réplica de prueba,
  también inválida, con causa sin determinar (anterior a T43). La sonda que «descartó» la causa no pasó
  por ese guarda: falló el diagnóstico, no la prueba de humo.

## Propuestas (orden: tiempo ganado)

1. **Verificar una vez por árbol, no por commit.** La verificación guarda la huella del árbol de `src/`, `eval/`,
   `tests/`, `herramientas/` y la configuración; si el pre-push encuentra la misma huella ya verificada (solo cambió
   `docs/`), no repite. Ahorra ~14 min por push. No pierde nada: el árbol verificado es el mismo.
2. **Stryker: global una vez por lote, no por encargo.** Codex muta solo sus archivos (ya en T47); el coordinador
   integra 2-3 encargos disjuntos y verifica la punta una sola vez. Stryker **incremental**, decidido **no** por ahora (el propietario
   lo delegó en Claude y el advisor): integración con Stryker incremental y el global en la CI semanal y antes de toda afirmación medida. La documentación oficial
   (stryker-mutator.io, «Incremental») dice que el modo incremental vuelve a ejecutar los mutantes del código cambiado y
   los cubiertos por tests cambiados, pero no detecta cambios del entorno (dependencias, configuración) ni de ficheros
   auxiliares de test: **una debilitación de tests compartidos podría pasar hasta la CI semanal**. Esa es la pérdida; se revisa con
   los minutos de Stryker global al día una vez integrados T47 y T49.
3. **Plantilla de encargo con las normas fijas**, que `preparar` escribe sola: tests sin `.git`, herramientas sin
   TypeScript del producto, Postgres solo el del proyecto (docker, 5433), Stryker focal con su umbral, sin red, sin
   `pnpm verificar` global. Habría evitado 4 reaperturas y el uso del Postgres de Homebrew (T46).
4. **Comprobación previa del encargo** por el coordinador: el test en rojo se ejecuta contra el código actual y debe
   fallar; toda cifra del encargo lleva fuente; contradicciones buscadas. Vale también para los consejos del advisor
   (el tope de 5 candidatas, el tope de 2+3 pasos, el signo del sesgo y la premisa de T43 salieron de consejos).
   Habría evitado 3-5 reaperturas.
5. **`codex.mjs integrar`**: absorbe `integrar.sh` y `validez.py` (hoy en el borrador temporal), escribe el esqueleto
   de `REVISION.md` desde `META.json` y `RESULTADO.md`, comitea con el trailer, rebasa, verifica y cierra. Al cortar por
   tiempo, `lanzar` mata todo el grupo de procesos (esta noche quedaron un bróker y su Stryker huérfanos).
6. **Mediciones**: cada abstención técnica lleva su causa (T48 lo hace); el ejecutor para el lote tras una réplica
   inválida, como ya hace con el corte del BOE; ningún arreglo ni brazo de pago sobre una causa no reproducida por el
   mismo camino. Decidido **sí** (delegado): los cambios de búsqueda se miden primero con una etapa barata (solo planificador y
   búsqueda, céntimos) y el brazo completo solo si pasa; puede parar un cambio, nunca adoptarlo (regla nueva en el prerregistro, auditada
   antes de usarla).
7. **Plantilla del prerregistro** con lo que hizo falta enmendar dos veces: alcance de la congelación, D3 por brazo,
   denominador fijo, «peor de 3» por guarda, alcance de 403/429. Y la auditoría de Codex de la regla **antes** de lanzar.
8. **Gancho D32, solo defectos** (sin tocar la regla del propietario): que la respuesta del advisor cuente en la llamada
   siguiente y que la salida de un commit protegido o del arranque de una evaluación no caduque la consulta. Quitaría 7
   de las 11 denegaciones.
9. **D33**: separar «auditado hasta» de «hallazgos abiertos». Hoy A03 auditó todo el rango y el gancho sigue contando
   153 commits; el siguiente `auditar` los volvería a listar todos.
10. **`DECISIONES.md` está lleno** (30/30): la decisión de recursos solo está en projectmem. Decidido (delegado):
    subir el tope, porque no hay filas sustituidas que archivar y fusionar filas rompería referencias.

## Recursos del Mac (regla del propietario)

«Paralelizar siempre que se pueda dejando un 15% de margen de cpu y memoria, no de uno en uno, y luego todo lo que
requiera de cpu y memoria que se lance siempre al máximo de potencia»: la cola admite con un 15 % libre, cada trabajo
usa los núcleos libres menos el margen descontando lo ya asignado, y no hay tope fijo de encargos (T50).

## Lo que no se toca (cada uno cazó un error real esta sesión)

La auditoría cruzada (A03 encontró el denominador del alcance), los tests en rojo, los ganchos por commit, el límite del
2 % de abstenciones técnicas y el control del registro de gasto (D3 exacto en todos los brazos).

## Estado al cerrar esta auditoría

- Nada en marcha (sin encargos ni procesos huérfanos). Sin integrar: T42, T44 (reapertura sin verificar), T45, T46, T47
  y T48.
- La repetición del brazo base está bloqueada por: la fuente del límite de tamaño (sonda escrita, sin ejecutar), el
  escalón de precio de Haiku por encima de 100.000 tokens (no modelado) y la reapertura de T48.
