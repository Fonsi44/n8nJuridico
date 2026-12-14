# H16-GANCHOSB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (357/357 de herramientas con las dependencias de main, repetidas por Claude)
Revisado por Claude coordinador (D7)

## Evidencia y límites

- Solo cambian los cinco archivos permitidos más `herramientas/lib/codex.test.mjs`, que ajusta Claude (autoría
  declarada): las dos pruebas del cerrojo escribían el PID fijo 1234. Con la regla nueva un PID muerto es un huérfano,
  así que la prueba de la línea 700 fallaba y la de la 659 solo pasaba si existía por azar un proceso 1234. Ahora usan
  `process.pid`, que es lo que querían probar: un cerrojo activo.
- Diseño revisado: `estadoCerrojo` puro, `pidVivo` con ESRCH/EPERM, `integracionActiva` en Stop y `auditar`,
  `tomarCerrojoIntegracion` con anuncio por archivo único, enlace duro exclusivo y relectura; SIGINT, SIGTERM y SIGHUP
  salen con 130, 143 y 129 y liberan los dos cerrojos. Dos aspirantes simultáneos pueden desistir los dos (fallo
  cerrado); nunca retiran un cerrojo ajeno vivo.
- Límite documentado por Codex: `integrar` espera la verificación con `spawnSync`, así que la señal se atiende al volver
  el hijo; los descendientes vivos no reciben la señal reenviada. SIGKILL deja restos que retira la siguiente ejecución.
- No se ejecutó Stryker en el worktree (sin red para instalar); lo cubre la verificación de `integrar`.
- La fixture de `codex.test.mjs:821` que hereda `GIT_DIR` es previa (A18-7) y no la toca este encargo.

Aprendido: [[ganchos]]

## Commit

fix(herramientas): H16-GANCHOSB, el cerrojo de integrar solo cuenta si su PID vive y se libera con señales

Por qué: #0161, un Ctrl-C o un cierre de terminal en integrar dejaba .git/n8n-integrando y apagaba D33 hasta borrarlo.
Qué: estado del cerrojo por PID vivo en Stop y auditar; el siguiente integrar retira el huérfano con aviso; SIGINT,
SIGTERM y SIGHUP liberan los dos cerrojos; las pruebas del cerrojo usan un PID vivo.
Prueba: auditoria.test.mjs 11/11 con rojo previo; herramientas 357/357; 16 carreras con SIGKILL y SIGHUP durante spawnSync.
