# G-CLAVES-LLAVERO

## Skills usadas

- superpowers:test-driven-development para el rojo inicial y el rechazo de rutas de tipo incorrecto.
- superpowers:verification-before-completion para contrastar salidas, alcance y omisiones antes de entregar.

## Bloqueado

El ciclo real queda sin acreditar. En este macOS, security -i devolvió 50 al crear el llavero temporal. Un diagnóstico aislado reprodujo SecKeychainCreate, «The specified keychain could not be found» (-25294). La prueba se omite explícitamente y limpia el directorio en finally. No se pudo confirmar la causa exacta en el sandbox. La consulta del servicio sin contraseña en la ruta personal explícita devolvió 44 (ausente) antes y después del intento. No hubo escritura personal.

## Cambiado

- src/expediente/adaptadores/llavero.ts — llavero(ruta) expone guardar, leer y borrar para Maestra.
- tests/expediente/adaptadores/llavero.test.ts — diez casos portables y un ciclo temporal macOS con limpieza y control del servicio personal.
- tmp_codex/RESULTADO.md — recibo local.

## Encontrado

- Servicio n8njuridico-maestra y cuenta igual al id. Alta sin actualización. Solo la búsqueda con rc 44 devuelve null. Lectura en base64 canónico de 32 bytes. Errores sin diagnósticos del proceso.
- La ayuda de security advierte del riesgo de -w con contraseña en argv. Para alta, creación y desbloqueo se entrega la orden completa a /usr/bin/security -i por stdin, sin shell. Los secretos aleatorios nunca se comparan directamente en aserciones que puedan imprimirlos. El doble emplea bytes sintéticos constantes.
- Decisión conservadora para el intérprete de órdenes de security. Ruta absoluta ASCII de 2 a 200 caracteres sin espacios, con letras, dígitos, barra, punto, guion y subrayado. Cuenta de 1 a 64 caracteres del mismo conjunto sin barra y sin punto ni guion iniciales. El llamante elige el llavero. La prueba real queda desactivada durante las mutaciones.
- La consulta pjm no aportó un contrato adicional para esta maestra. Sin dependencias nuevas, commit ni llamadas a APIs del producto. Faltaba node_modules. Tras dos intentos offline y copia local con lockfile idéntico, pnpm resincronizó las dependencias y descargó paquetes al ejecutar el primer test.
- El verificador local usa entornoPostgres y base verif_* propia en 127.0.0.1:5433. Duplicados detectó un clon ajeno entre cache/migrate.ts e indice/cargar.ts.

## Órdenes ejecutadas

TMPDIR=$PWD/tmp_codex. Salidas largas en tmp_codex/salidas/. Tandas de pruebas con timeout 270. Resumen por orden y repeticiones.

- rc 0 — mkdir -p, pwd, uname, git status --short, command -v pnpm, command -v security, pnpm --version, command -v timeout, lectura local de reglas, skills, spec, configuración y fuentes con cat, rg, grep, head, tail y sed. Desde el principal, pjm brief y pjm search "llavero".
- rc 1/2 — las primeras consultas de node_modules y tests/expediente/adaptadores con glob, find y ls fallaron por directorios ausentes. rc 0 — cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml y consulta de la guía server-and-client-components.md del principal.
- rc 0 — security help add-generic-password y ayuda de create-keychain vía security -i. rc 1 esperado — orden inexistente por stdin para comprobar propagación de error.
- rc 1 cada una — pnpm install --offline --frozen-lockfile --ignore-scripts y repetición con --store-dir=/Users/fonsi/Library/pnpm/store --package-import-method=copy. ERR_PNPM_NO_OFFLINE_TARBALL.
- rc 0 — cp -R ../n8nJuridico/node_modules/. node_modules/, mkdir -p tests/expediente/adaptadores, escrituras con cat y ajustes con python3, node herramientas/pesado.mjs estado.
- rc 1 — pnpm test -- tests/expediente/adaptadores/llavero.test.ts en rojo. Cannot find module '../../../src/expediente/adaptadores/llavero'.
- rc 0 — node_modules/.bin/vitest run tests/expediente/adaptadores/llavero.test.ts --reporter=verbose (9 pasaron, 1 omitida), pnpm typecheck y node_modules/.bin/eslint tests/expediente/adaptadores/llavero.test.ts src/expediente/adaptadores/llavero.ts.
- rc 0 — dos sondas Node locales de creación temporal y consulta sin contraseña (rc internos 50 y 44).
- rc 0 — primera pnpm mutar --mutate src/expediente/adaptadores/llavero.ts, 96,92 %. Se reforzaron el anclaje de ruta y la comparación estricta de opciones.
- rc 1 — node_modules/.bin/vitest run tests/expediente/adaptadores/llavero.test.ts. Una lista con una ruta se convertía implícitamente a cadena. Corregido con validación de tipo.
- rc 0 en dos tandas — GIT_DIR=/nonexistent node_modules/.bin/vitest run tests/expediente/adaptadores/llavero.test.ts --reporter=verbose. 10 passed | 1 skipped (security create-keychain no disponible, rc 50).
- rc 0 en las dos tandas verdes — pnpm test -- tests/expediente/adaptadores/llavero.test.ts. Test Files 51 passed | 7 skipped. Tests 1047 passed | 37 skipped. El script con -- ejecutó la suite ordinaria.
- rc 0 en ambas tandas — pnpm verificar --sin-mutantes. Test Files 58 passed (58). Tests 1083 passed | 1 skipped (1084). Cobertura final 99,71 % de sentencias y 98,27 % de ramas. Tipos, lint y duplicados a 0.
- rc 0 final — pnpm mutar --mutate src/expediente/adaptadores/llavero.ts. llavero.ts | 100.00 | 100.00 | 68 killed | 0 timeout | 0 survived | 0 no cov | 14 CompileError. Umbral 85 % superado.
- rc 0 — consulta del JSON de Stryker con node, git diff --check, git status --short --untracked-files=all y find tmp_codex -maxdepth 1 -name 'llavero-*'. Solo aparecen los dos archivos TS nuevos en Git. No quedan directorios de prueba del llavero.

Siguiente paso: repetir el ciclo real en un macOS que permita crear el llavero temporal antes de dar por acreditada la integración.
