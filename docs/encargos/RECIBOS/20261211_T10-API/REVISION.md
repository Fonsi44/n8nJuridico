# Revisión de T10-API

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `medium` durante 323 s, en paralelo con T07, T08,
T11 y T12, contra `src/pipeline/contrato.ts`.

## Comprobado

- `pnpm verificar` → 0 tras el rebase, con `DATABASE_URL` (Postgres 17 real; `conversations.db.test.ts` incluido).
  Stryker 93,7 % en total; `chat.ts` 88 %, `conversations.ts` 93 % y `sse.ts` 80 % (un superviviente de 5).
- El stream siempre termina con `final` o `error`, y el `error` no filtra detalles internos.
- `route.ts` responde 503 hasta que exista `src/server/deps.ts`, que se cablea después de T09.
- Solo cambian los archivos permitidos.

## Hallazgos

- P3: en Postgres, un empate en `created_at` se ordena por `id` (uuid), que no sigue el orden de escritura. Cada mensaje
  va en su propia sentencia y no se espera empate.
- P3: sin señal de cancelación en `RunQuestion`, cerrar el navegador no detiene la consulta, aunque deja de emitir.

Aprendido: nada nuevo
