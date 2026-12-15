# #0218 P3. tests/eval/referencias.test.ts:86 usa un buscador que nadie consume. Demostrar independencia provocando versión errónea en el cálculo real de recuperación sin mutar referencia. Dictamen 033816.

- 2026-12-15T02:48:53Z `issue`: P3. tests/eval/referencias.test.ts:86 usa un buscador que nadie consume. Demostrar independencia provocando versión errónea en el cálculo real de recuperación sin mutar referencia. Dictamen 033816.
- 2026-12-15T05:59:35Z `fix`: 9b287fe valida y calcula sobre la misma referencia intacta. La primera visita cambia nDCG10 de 1 a 1/3 aun si se corrige después.
