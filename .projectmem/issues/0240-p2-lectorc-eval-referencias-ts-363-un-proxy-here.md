# #0240 P2. LECTORC eval/referencias.ts:363 Un Proxy heredado devuelve un prototipo Proxy nuevo en cada consulta y evade visitados indefinidamente. Rechazar antes de consultar trampas.

- 2026-12-15T06:06:01Z `issue`: P2. LECTORC eval/referencias.ts:363 Un Proxy heredado devuelve un prototipo Proxy nuevo en cada consulta y evade visitados indefinidamente. Rechazar antes de consultar trampas.
- 2026-12-16T14:19:30Z `fix`: F0-LECTORE 5a4957fe, rechazo de proxy heredado antes de recorrer la cadena.
