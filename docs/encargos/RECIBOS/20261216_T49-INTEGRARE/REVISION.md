# T49-INTEGRARE

integrar la rama: NO
verificado: SÍ (parche de dos rutas cotejado, 138/138 en codex y 452/452 en herramientas con GIT_DIR=/nonexistent, saber lint y pnpm verificar --sin-mutantes rc 0 fuera del aislamiento del ejecutor. Dos sondas sintéticas adicionales)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. Dos P2 de D32 confirmados en copias del fixture de E.
- P2 en herramientas/codex.mjs 447–455 y 514–517. En reintento con core.autocrlf=input, src/f1.ts en LF y marcado assume-unchanged, pasar solo a CRLF en disco permite publicar y retirar el árbol. La comparación del índice privado normaliza los bytes. Comprobar la representación de salida, incluidas conversiones legítimas.
- P2 en 514–517 y 543–557. La primera entrega omite cambiosMarcados. Un cambio autorizado visible y una modificación oculta por assume-unchanged en otra.md dan salida cero y retirada del árbol. El caso supera el alcance explícito del reintento pero causa pérdida de trabajo. Verificar contra el índice original también en primera entrega conservando la preparación autorizada.
Ambas sondas avanzaron la main sintética y retiraron el árbol. Sin P3 adicionales. Se conserva E. La propuesta D21 pasa a F.

Aprendido: nada nuevo

## Commit

fix(herramientas): T49-INTEGRARE, cotejar marcas en reintentos y vetar copias operativas

Por qué: Git puede omitir cambios locales en rutas marcadas.
Qué: comprobar marcas en un índice privado y vetar la configuración preparada.
Prueba: 138 focales y 452 generales. Dos contraejemplos impiden integrar.
