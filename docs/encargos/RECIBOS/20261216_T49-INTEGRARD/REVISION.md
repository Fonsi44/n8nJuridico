# T49-INTEGRARD

integrar la rama: NO
verificado: SÍ (diff y huella de C cotejados, GIT_DIR=/nonexistent 116/116 en codex y 430/430 en herramientas, saber lint 29 páginas y pnpm verificar --sin-mutantes rc 0 fuera del aislamiento del ejecutor. Dos pruebas sintéticas adicionales reproducen los P2)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. Dos P2 de D32 confirmados por coordinación con copias del fixture de D, sin publicar en el repositorio real.
- P2 en herramientas/codex.mjs 476–496. Con commit válido y src/f1.ts marcado assume-unchanged, escribir bytes locales distintos deja vacío el diff. El reintento devuelve 0, avanza main sintética y retira el árbol con el cambio local. Exigir limpieza real incluso con marcas, sin tocar el índice original.
- P2 en herramientas/codex.mjs 446–457 y 516–518. En el caso de configuración preparada, incluir hooks en extras y aportar informeDe() en informe.json permite publicar .codex/hooks.json preparada. Devuelve 0 y retira el árbol. Hay que vetar ambas configuraciones operativas aun si están listadas, antes de normalizar el índice.

Sin P3 adicionales. Se preserva el árbol de D. Borrador E solicitado y cotejado.

Aprendido: nada nuevo

## Commit

fix(herramientas): T49-INTEGRARD, preservar la preparación oculta en reintentos

Por qué: un reintento con preparación parcial podía perderla.
Qué: separar índice original y cambios locales y conservar errores al recuperar.
Prueba: 116 focales y 430 generales verdes. Dos contraejemplos impiden integrar.
