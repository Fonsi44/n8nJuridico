# #0239 P2. LECTORC eval/referencias.ts:344 Una instancia sin prototipo de URLSearchParams, WeakRef, Intl.Collator o iterador de array pasa como hechos vacíos. Rechazar antes de comparar con la regla.

- 2026-12-15T06:06:00Z `issue`: P2. LECTORC eval/referencias.ts:344 Una instancia sin prototipo de URLSearchParams, WeakRef, Intl.Collator o iterador de array pasa como hechos vacíos. Rechazar antes de comparar con la regla.
- 2026-12-16T14:19:30Z `fix`: F0-LECTORE 5a4957fe, rechazo de nativos con estado sin prototipo.
