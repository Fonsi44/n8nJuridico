# F4-FECHAMARCO · Revisión de coordinación

integrar la rama: SÍ

Entrega de nj-motor (18/12): ramas `claude/fecha-marco` (P2B, `c5e3e43d`) y `claude/fecha-marco-p2c` (`84159323`: P2-C y sus
pruebas, sin N305). Integrada en main como `0b70e596`, con el diff de `main...84159323` en `src/pipeline/plan.ts`,
`tests/pipeline/plan.test.ts` y `tests/eval/bateria.test.ts` (#0316). Entró en main a las 23:07 como candidato provisional
(se revertía si no ganaba) y la terna lo confirmó: `integrar`. Antes decía «medida antes con su terna», y estaba mal (nj-auditoria, P2-1).
Base de la terna: lote `9822d9af` (código `c1e77182`); informes en `c912d866`; lectura auditada (00:40): se sostiene.

## Evidencia y límites

- Terna 3 (lote `66b31d05`, regla `3e6aded5`, ficha `FICHA-terna3.md`): F de 2, 2 y 2 a 0, 0 y 0; fuera, vigencia falsa y
  `ref_distintas` vacíos; P0 nuevo ninguno; suelo 59, 57 y 63. Resultado en `docs/evidencia/2026-12-16-medicion-diagnostica.md`.
- nj-calidad: P2-A y P2-B de la primera versión cerrados (revisión 2125 y 2245); `84159323` APTA PARA INTEGRAR (2305): 1608
  pruebas en el árbol fusionado, comprobación previa apta, fusión limpia.
- nj-auditoria: la rebaja de N305 a informativo se sostiene en su raíz (2303), con el texto corregido.
- Antes de lanzar: `pnpm verificar --sin-mutantes` sobre `0b70e596` rc 0 (4562 pruebas); mutación focal de `plan.ts` 98,53 %.
- N305 (una sola fecha futura): el propietario decidió el 19/12 (01:38) que el chat responda con la versión que estará
  vigente según lo publicado, como fija P1-5; no es un límite. Antes decía «queda fuera… lo decide el propietario»; ya está decidido.
- El total no cambia (peor réplica 57 de 75); un estable perdido no atribuible (`pre-lsc-capital`).

Aprendido: [[metodo-evaluacion]]
