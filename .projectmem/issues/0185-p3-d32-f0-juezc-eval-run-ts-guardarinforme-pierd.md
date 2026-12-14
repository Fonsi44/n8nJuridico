# #0185 P3 D32 F0-JUEZC. eval/run.ts guardarInforme pierde la causa ENOSPC si tras fallar writeFile también falla close con EIO. Se propaga fallo sin publicar el archivo. Recoger ambos errores para diagnóstico.

- 2026-12-14T23:04:40Z `issue`: P3 D32 F0-JUEZC. eval/run.ts guardarInforme pierde la causa ENOSPC si tras fallar writeFile también falla close con EIO. Se propaga fallo sin publicar el archivo. Recoger ambos errores para diagnóstico.
