# Revisión de T16-AUDITORIA

integrar la rama: NO (auditoría de solo lectura; no hay código que integrar)

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `xhigh` durante 647 s.

- He reproducido los hallazgos con `juez-repro.ts`, `pipeline-repro.ts` y `pipeline-repro-cache.ts`; todas las salidas
  coinciden con RESULTADO.md. Los scripts siguen en `../n8nJuridico-wt-auditoria/tmp_codex/`, y el worktree no se cierra hasta que pasen a tests reales en los encargos de corrección.
- P1 confirmados (8): la puerta de publicación aprueba con 1/75; una cita literal puede ir con la conclusión contraria
  (10/10); las comillas interiores certifican una cita alterada; el auditor es más laxo que el juez por marcador y por
  versión; la fecha del planificador sustituye a la preguntada; una derogación sin fecha se sirve como vigente; la
  caché sirve una ficha anterior a la derogación; el tope de 5 € se comprueba después del cargo.
- Decisiones que corresponden al propietario: el alcance de P1-2, el cambio del instrumento de medida antes de sellar
  la v1.2 y la aplicación de D3.
- Por D33, mis documentos con afirmaciones falsas los corrijo yo y Codex los verifica en la próxima auditoría.

Aprendido: D33
