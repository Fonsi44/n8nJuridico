# P1-INVITACION-RECORRIDOS · #0051 · 13/12/2026

## Skills usadas

- superpowers:systematic-debugging para contrastar el fallo histórico con la emisión en despacho.ts y la inserción al canjear.
- superpowers:test-driven-development para llamar primero al ayudante ausente desde los seis casos y comprobar el rojo antes de implementarlo.
- superpowers:verification-before-completion para revisar el diff, los resultados y el descubrimiento. Consulté encargo-codex para delimitar el papel del coordinador.

## Bloqueado

Falta la ejecución en navegador reservada al coordinador por los puertos compartidos. Los seis casos están descubiertos y pendientes de ejecución. El listado y las pruebas sintéticas no acreditan el 6/6.

No puedo acreditar aislamiento de red. Faltaba web/node_modules y el primer typecheck activó la instalación automática de pnpm. Su registro indica 599 paquetes descargados y cero reutilizados. Para las órdenes posteriores de pnpm y la cola fijé npm_config_offline=true, pnpm_config_offline=true y NEXT_TELEMETRY_DISABLED=1.

## Cambiado

- web/recorridos/utiles.ts — Emisión por PATCH o respuesta del formulario, validación de estado y formato, canje único desde la cuenta invitada y comprobación de 200.
- web/recorridos/clientes.spec.ts — Canje antes de comprobar los permisos de las fichas.
- web/recorridos/correos.spec.ts — Canje antes de las pruebas de asignación y retirada.
- web/recorridos/documentos.spec.ts — Canje en el punto de incorporación del miembro.
- web/recorridos/expedientes.spec.ts — Espera del PATCH de incorporación antes del clic, canje y recarga para comprobar correo y rol. El segundo caso canjea tras el primer 404.
- web/recorridos/redaccion.spec.ts — Canje en la preparación del caso de privacidad y citas.

## Encontrado

Base local f05b9ef. El recibo G-MFA, líneas 13–16, documenta los seis fallos previos. El evento #0035 y web/lib/cuenta/despacho.ts, líneas 89–97 y 146–151, distinguen emisión y alta. Repetir el PATCH invalidaría la invitación. El formulario aprovecha su propia respuesta y la recarga consulta los miembros tras el canje. Si el JSON falla se emite el mismo diagnóstico de código inválido para evitar revelar el cuerpo. Se conservan las altas, contextos y aserciones de negocio. Sin cambios de producto, configuración ni controles. Sin mutación por tratarse exclusivamente de recorridos.

## Órdenes ejecutadas

TMPDIR="$PWD/tmp_codex". Salidas extensas en tmp_codex/salidas/. Las órdenes de verificación con pnpm y pesado usaron timeout 280. Códigos de salida entre paréntesis.

- mkdir -p "$TMPDIR/salidas", pwd, git status --short, git rev-parse --short HEAD (0). rg de invitaciones en MEMORY.md sin coincidencias (tubería con head 0).
- cat, head, tail, grep, wc y sed de AGENTS.md, docs/README.md, trampas-encargos, encargos-codex, plan 8, revisión G-MFA y skills (0). rg de encabezados D7/D22/D33 (1), rg de filas de la tabla (0). rg -ni 'P1-INVITACION-UI|#0051' docs/ (0).
- Desde /Users/fonsi/Documents/n8nJuridico, pjm brief (0), pjm search invitaciones (0), pjm precheck web/recorridos/utiles.ts (0).
- which pnpm node pjm timeout, which pnpm, pnpm --version y ls del ejecutable (0). which tsc (1). ls de dependencias locales antes de instalar (2), find local inicial con head (0 sin resultados). ls y find de guía Playwright y binarios del principal (0). rg de ruta supuesta de guía local (2, tubería 0), find de guía instalada y ls web/node_modules (0).
- rg, head, tail y sed de rutas, despacho, Equipo, recorridos, package.json y tsconfig (0). Python por entrada estándar para modificar los cinco specs (0).
- pnpm -C web typecheck (2, rojo.txt). Cinco TS2305 por la exportación ausente de invitarYAceptar, uno por fichero. Revisión de registro con head, tail y rg (0). apply_patch de utiles.ts (0).
- pnpm -C web typecheck (0, verde.txt) y pnpm -C web lint (0, lint.txt).
- GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test (0, test.txt). 291/291 en 44/44 archivos.
- node herramientas/pesado.mjs ejecutar -- pnpm -C web build (0, build.txt).
- pnpm -C web exec playwright test --list -g 'las fichas siguen los permisos|la asignación al expediente rige el correo|el acceso al contenido depende del expediente|el titular puede incorporar una cuenta|se comprueba el permiso al compartir|el borrador sigue privado al compartir' (0, lista.txt). Seis en cinco ficheros.
- cd web && GIT_DIR=/nonexistent node con entrada estándar (0). Ocho pruebas sintéticas del ayudante transpilado en memoria con contextos simulados. Cubren ambas ramas, estados de emisión y canje fallidos, tipo, longitud, alfabeto y JSON ilegible. Se verificaron los recuentos de llamadas y los diagnósticos.
- git diff --check, git diff --stat, git diff -U0 -- web/recorridos, grep de retiradas y git status --short (0). Solo seis ficheros versionados modificados.

| Caso descubierto | Navegador |
| --- | --- |
| clientes.spec.ts 125 · fichas | Pendiente |
| correos.spec.ts 105 · correo y adjunto | Pendiente |
| documentos.spec.ts 63 · contenido | Pendiente |
| expedientes.spec.ts 48 · formulario y retirada | Pendiente |
| expedientes.spec.ts 80 · compartir y anotaciones | Pendiente |
| redaccion.spec.ts 97 · privacidad y citas | Pendiente |

Siguiente paso: El coordinador reserva los puertos y ejecuta la orden de Playwright anterior sin --list con el build actual, registrando cada resultado.
