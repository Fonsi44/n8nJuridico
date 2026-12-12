# Revisión de T50-PARALELO

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Cola a máxima potencia con un 15 % de margen (regla del propietario): nada exclusivo por defecto, admisión con un
  15 % libre, cupo = mínimo de lo libre menos el margen y de `floor(0,85 × núcleos)` menos lo asignado; los tickets
  muertos liberan su cupo; el hijo hereda el cupo del padre.
- 194 tests de herramientas, con y sin `.git` (repetidos por el coordinador).

Aprendido: [[encargos-codex]]

## Commit
feat(herramientas): la cola paraleliza al máximo dejando un 15 % de CPU y memoria (T50-PARALELO)

Por qué: regla del propietario: «paralelizar siempre que se pueda dejando un 15% de margen de cpu y memoria, no de uno
en uno… y todo lo que requiera de cpu y memoria que se lance siempre al máximo de potencia»; T47 serializaba.
Qué: sin exclusividad por defecto; admisión con 15 % libre; cupo sobre lo libre descontando lo asignado a los tickets en
curso; el hijo reutiliza el cupo del padre.
Prueba: 194 tests de herramientas, con y sin .git.
