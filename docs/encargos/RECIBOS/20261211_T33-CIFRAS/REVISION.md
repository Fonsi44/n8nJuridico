# Revisión de T33-CIFRAS

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Cuatro ejecuciones.

- Misma clase de cifras que el auditor anterior (dígitos o la lista de palabras + días, meses, años, euros, por ciento
  o %), comparada como número completo con la cita de su marcador. Corrige los dos defectos de A01 (sufijo y bloque).
- Coste sobre 197 respuestas reales: 18 líneas más quitadas y 10 abstenciones; el remedio va al redactor (T37).
- Para A02: en `main` hay dos commits con el mismo asunto. `6f86116` es la primera entrega, cuyo mensaje dice que las
  cifras con letras quedan para la implicación y que cuesta un 0,5 %; ambas cosas las corrige `345b03d`. No se
  reescribe la historia.
- Verificación como el pre-push: 0; `audit.ts` 88,4 % y total 86,23 % en Stryker.

Aprendido: [[trampas-encargos]]
