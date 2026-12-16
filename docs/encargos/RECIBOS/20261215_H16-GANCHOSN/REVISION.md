# H16-GANCHOSN

integrar la rama: NO
verificado: SÍ (cotejo de los dos parches heredados de L, git diff --cached --check, node --check en ambos módulos, saber lint y simulación de reutilización sin señales reales)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P2. El arnés hereda NODE_OPTIONS. Una precarga ambiental puede ejecutarse antes de alta.cjs y del observador, creando descendientes sin registrar. Aislar el entorno y conservar solo las precargas del corpus.
- P2. En gancho-pretool.test.mjs:1064 se constata la desaparición del grupo. En 1073–1078, finally consulta de nuevo su número y podría matar un grupo ajeno. Ejecuté ese fragmento con un doble que simula la reutilización del 39739. Registró SIGKILL al grupo reutilizado. Cancelé la repetición de la suite en cola para evitar ese riesgo.
- P3. La marca de EOF en 1059 incluye el tiempo de esperar la baja del grupo en la rama previa al alta.

Los cambios de gancho.mjs y ganchos.md coinciden byte a byte con los parches de L. Solo cambia respecto de L el arnés. El autor tampoco completó verificar --sin-mutantes en plazo. Se requiere corregir el arnés y repetir la verificación. PENDIENTE DEL PROPIETARIO antes de integrar controles.

Aprendido: [[ganchos]]

## Commit

test(herramientas): H16-GANCHOSN, comprobar el rescate antes y después del alta

Propuesta devuelta por dos defectos en el arnés.
