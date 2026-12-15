# H16-GANCHOSE · Supervisor de PreToolUse · #0153

## Skills usadas

- `superpowers:test-driven-development` para reproducir los cuatro hallazgos sobre C, corregir la prueba de D32 y comprobar la reparación. Segundo ciclo para la inicialización que acaba prematuramente con 0 y el orden de los avisos grandes.
- `superpowers:verification-before-completion` para comprobar los códigos, los plazos, las suites, los dos clientes y el árbol final.

## Bloqueado

Con `GIT_DIR=/nonexistent` falla únicamente la prueba previa de `herramientas/lib/codex.test.mjs:815`. Su función g (821) hereda GIT_DIR y git init intenta escribir en /nonexistent. El control aislado sin esa variable pasa. Ya constaba en C y corresponde a H13. Este archivo queda fuera de los permitidos.

## Cambiado

- `herramientas/gancho.mjs` aísla las importaciones de evaluación, controla el plazo y la respuesta, y confirma las lecciones de la sesión al entregar stdout.
- `herramientas/lib/gancho-pretool.test.mjs` cubre procesos reales, ciclo de vida sin cierre, fallos de arranque, salidas, recuperación y concurrencia con HOME, memoria y pjm temporales.
- `tmp_codex/RESULTADO.md` recoge el cotejo, las decisiones y las verificaciones.

## Encontrado

- SHA256 de C comprobado, `9d1d6216df075b496e3656454bc97640bd9cfaf9c4e2bf23c467c216f56d3a02`. El diff aplicó limpio en E. Sin cambios en la rama ni en el worktree de C. Se mantiene la versión de D18 de la base, sin incorporar D ni tocar las bibliotecas. Claude y Codex conservan 10 s en `.claude/settings.json:40` y `.codex/hooks.json:21`.
- Rojo sobre C con el arnés de recuperación aún limitado a los PID de pjm. La primera pasada también detectó el aviso ordinario de D32 por falta de transcripción. Se proporcionó una transcripción temporal y se repitió. En rojo2 pasaron 9 y fallaron 8. La carga dio 1, faltó la respuesta sin close y al fallar el arranque, se perdió la lección tras error y tras precheck colgado, el cerrojo muerto impidió el aviso, el reparto concurrente fue 0/0/5 y faltó el PID con stdin abierto. C ya descartaba el cierre en el mismo turno del vencimiento. El doble acelera el reloj y mantiene un descriptor vivo en los casos sin cierre. Las dos esperas reales conservan 8 s, aserción inferior a 10 s y rescate a los 12 s.
- El supervisor cuenta desde el arranque de Node con performance.now(). Una sola promesa decide el resultado. Solo publica tras confirmación privada del evaluador y cierre correcto dentro del plazo. En fallo emite el diagnóstico fijo, intenta SIGKILL al grupo POSIX y reserva 50 ms para que libuv recoja un hijo aún vivo. Sale con 2 aunque nunca lleguen exit ni close. Se comprobó la desaparición de los procesos antes del finally. El arnés registra el PID real al hacer fork, incluso sin pjm.
- El precheck se ejecuta antes de reservar. La reserva de la sesión se publica mediante renombrado atómico de un directorio ya poblado. El fichero del PID del supervisor contiene el estado pendiente. Solo tras entregar stdout se renombra al archivo definitivo. Si se descarta la salida, el siguiente proceso puede quitar la marca del PID muerto. Un directorio vacío antiguo también se recupera. No hay borrado recursivo del cerrojo compartido. Se espera hasta 500 ms por un titular vivo y se omite la memoria opcional si sigue ocupado. Si la escritura en caché falla después de publicar, el aviso puede repetirse. Se conservan el máximo de cinco, el reinicio tras compactación y el orden de los avisos.
- El worktree no tenía dependencias instaladas. Tras cotejar paquete y lockfile se copiaron las dependencias ignoradas desde el principal como en C. La verificación usó la cola y la base temporal del verificador en Docker local, 127.0.0.1:5433. Sin Stryker global. El patrón de mutación de herramientas excluye el ejecutable y los tests.

## Órdenes ejecutadas

Salidas voluminosas en `tmp_codex/salidas/`, resumidas con context-mode. Códigos de salida por orden o por tanda de consulta.

| Orden | Código y resultado |
| --- | --- |
| pwd, mkdir -p tmp_codex/salidas, git status --short, node -v, which pnpm | 0, Node 24.22.2 |
| Consultas locales con wc, grep, sed, head, tail, find y ls de AGENTS.md, mapa, páginas, decisiones, skills, recibo C, revisión del principal, código, clientes y verificador | 0 en las tandas de lectura. ls y head de dependencias locales ausentes dieron 1. Se consultó la guía de runtimes en web/node_modules/next/dist/docs del principal. El gancho es Node puro |
| En el principal, pjm precheck herramientas/gancho.mjs herramientas/lib/gancho-pretool.test.mjs y pjm search 'ganchos fallan abiertos' | 0, #0153 |
| shasum -a 256, git apply --check y git apply con docs/encargos/RECIBOS/20261215_H16-GANCHOSC/codex.diff | 0 cada uno |
| Ediciones locales con python3 y cat, git check-ignore node_modules/, cmp de package.json y pnpm-lock.yaml, rsync -a --exclude=.cache de node_modules | 0 cada una |
| GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs | 1 en rojo.txt y rojo2.txt. 0 en verde1.txt (17/17), verde2.txt (19/19) y verde.txt (20/20, stdin 8066 ms y precheck 8069 ms) |
| GIT_DIR=/nonexistent node --test --test-name-pattern='inicialización\|ordinaria' herramientas/lib/gancho-pretool.test.mjs | 1, rojo3.txt. Dos fallos por salida 0 prematura y orden del precheck. Corregidos en verde2 y verde |
| GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs | 0, advisor.txt, 76/76 |
| GIT_DIR=/nonexistent timeout 240 node --test herramientas/lib/*.test.mjs | 1, todas.txt. 378/379, solo el fallo de codex.test.mjs. Plazos reales 8071 y 8066 ms |
| env -u GIT_DIR node --test --test-name-pattern='la configuración de Codex copiada' herramientas/lib/codex.test.mjs | 0, control-git.txt, 1/1 |
| node herramientas/saber.mjs lint | 0, lint.txt, 28 páginas. Avisos de tope en CLAUDE.md y docs/DECISIONES.md |
| pnpm_config_verify_deps_before_run=false pnpm_config_offline=true timeout 285 pnpm verificar --sin-mutantes | 0, verificar.txt. Tipos, lint, cobertura y duplicados. 88 archivos, 2167 pruebas aprobadas y 4 omitidas |
| node herramientas/pesado.mjs estado, date, consulta command -v timeout | 0. ps restringido en context-mode, 126. gtimeout ausente, se usó timeout |
| node --check de ambos archivos, git diff --check, git diff --stat, git diff --numstat y git status --short | 0 cada una |

Siguiente paso: auditar E y cotejar con D el orden de integración y las suites compartidas antes de cerrar #0153.
