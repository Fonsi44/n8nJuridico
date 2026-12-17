---
titulo: Trampas comprobadas al integrar encargos de Codex
fuentes: [herramientas/verificar.mjs, docs/encargos/RECIBOS/20261211_T29-REVISION/ENCARGO.md, docs/encargos/RECIBOS/20261211_T27-ADVISOR/ENCARGO.md, docs/encargos/RECIBOS/20261214_P1-INVITACION-UI/REVISION.md, herramientas/gancho.mjs, herramientas/lib/advisor.test.mjs, package.json, herramientas/lib/postgres.mjs, docs/encargos/RECIBOS/20261214_P1-INVITACION-UIB/REVISION.md, docs/encargos/RECIBOS/20261214_G-MFA-REINSCRIPCION/REVISION.md, docs/encargos/RECIBOS/20261214_D4-FIRMA/REVISION.md, docs/encargos/RECIBOS/20261214_D3-HORAS-UI/REVISION.md, docs/encargos/RECIBOS/20261214_F2-DIMENSIONESB/REVISION.md, docs/encargos/RECIBOS/20261214_F2-REFERENCIASB/REVISION.md, docs/encargos/RECIBOS/20261214_D4-FIRMAB/REVISION.md, docs/encargos/RECIBOS/20261214_F4-LIMITE/REVISION.md, docs/encargos/RECIBOS/20261214_G-BARRIDO/REVISION.md, docs/encargos/RECIBOS/20261214_D4-FIRMAC/REVISION.md, docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACION/REVISION.md, docs/encargos/RECIBOS/20261214_F4-PALANCAS/REVISION.md, docs/encargos/RECIBOS/20261214_G-MFA-MULTI/REVISION.md, docs/encargos/RECIBOS/20261214_P1-SSOB/REVISION.md, docs/encargos/RECIBOS/20261214_F2-CATALOGOB/REVISION.md, docs/encargos/RECIBOS/20261217_F4-PALANCASUB/REVISION.md]
actualizado: 2026-12-17
---

## Los tests no dependen del `.git` del repositorio

El pre-commit y el pre-push verifican una **copia del commit sin `.git`**. Un test que llama a git en el directorio del
repo pasa en el worktree y falla al comitear o subir (T29, T27). Si un test necesita git, crea su propio repositorio
temporal o recibe la salida inyectada. Prueba con `GIT_DIR=/nonexistent pnpm test <ruta>`. Con Postgres usa
`node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test <ruta>`. El verificador retira las variables Git antes de lanzar el hijo (líneas 30–32 y 318–322). La integración verifica con `verificar.mjs push`.

## La lista de archivos incluye los tests que el cambio rompe

Incluye las pruebas que el cambio obligará a actualizar. T20 añadió una migración y dejó fuera `tests/cache/migrate.test.ts`.

## El código de base de datos se prueba contra Postgres real

Sin `DATABASE_URL` se omiten los tests de BD. `pnpm verificar` levanta el contenedor `db` (D27).
Los roles son del clúster. G-BARRIDO protege la enumeración y los borrados en la misma sesión de
`postgres`. Siembra roles caducados y observa dos arranques esperando el candado antes de liberarlo.
En P1-SSOB, editar el despacho y operar con SSO invirtieron el orden de bloqueo. Incluye las claves ajenas, fuerza ambos órdenes y comprueba la espera por PID, la resolución y el estado final.

## La alerta de un formulario se busca dentro del formulario

En P1-INVITACION-UI, `alert` encontró el anunciador de Next y detuvo Playwright (5/6 y 145/146).
Busca por nombre de formulario y mensaje completo. Comprueba la pérdida de acceso tras la retirada.

## Pruebas de herramientas con las notas locales

En `ea1f9dc`, tres pruebas de `advisor.test.mjs` recibieron contexto de las lecciones de projectmem en el
principal donde esperaban una respuesta vacía. `gancho.mjs` lee los eventos del directorio de la herramienta.
En una copia íntegra del índice con las dependencias disponibles, `node --test herramientas/lib/*.test.mjs`
dio 301/301 antes de `1f276de`. Anota ambos resultados. Conserva los eventos y los ganchos intactos.

## La cola y la base temporal son pasos diferentes

En el núcleo, `pnpm mutar` encola Stryker. Para que la mutación focal use una base temporal, ejecuta
`node herramientas/verificar.mjs producto pnpm mutar --mutate <fuente>` y comprueba la limpieza de
`verif_*`. En `pnpm test <ruta>` la ruta va después del nombre del script sin un separador `--` intermedio.

## Repetición de pruebas

En G-MFA-REINSCRIPCION, cinco agotados sobrevivieron al repetir. Coteja identificadores, líneas y código. Excluye del cálculo las esperas
agotadas. Compara los nombres de los esquemas antes y después. En G-MFA-MULTI, 22 agotados dejaron 22 esquemas. Para repetir, usa un Postgres de pruebas desechable y coteja los mutantes por ubicación y sustitución.
En F4-PALANCAS, Stryker omitió un contrato de tipos. Antes de aprobar, comprueba que cada fuente exigida aparece con mutantes puntuables y bytes actuales. Un informe vacío bloquea la integración aunque pase la comprobación de tipos.
En P1-INVITACION-UIB, localizar el aviso en su formulario permitió probar hasta la retirada (6/6).

En D4-FIRMA, Chrome quitó `open` y entregó `close` tras reabrir. Prueba con `fetch` y `blob()` pendientes.
La clave de React reinició el nombre de copia en Word. Repite con `PRUEBA_CONEXIONES=1`.
En MFA un 503 puede llegar tras confirmar. Comprueba el DOM al continuar y al reabrir antes de `close`.

D3-HORAS-UI perdió el foco en Chrome al guardar. Comprueba el foco antes, durante y después del refresco y contrasta la misma minuta en vista previa y exportación. En F2 un entero
puede ser el prefijo de un sufijo, un intervalo o el número de una ley. Cambia espacios, ordinales,
acentos y guiones. Intenta elegir el artículo erróneo incluso si la aplicación no lo elige sola. En F2-CATALOGO contrasta cada prefijo con títulos completos incluso sin punto y con las fichas que lo omiten. Comprueba qué ambigüedades se pierden al recortar la lista y qué opciones hereda pg al construir el cliente.
La copia del BOE incluye ids autonómicos como `BOA-d-2006-90022`. Prueba sus bloques y homónimos aunque solo se elijan destinos estatales.
D4-FIRMAB perdió una revisión al permutar claves. Coteja constructor y analizador. En F4-LIMITE, `structuredClone` convirtió Buffer en Uint8Array. Coteja bytes. En F4-PALANCASUB ejecutó un getter en un valor de un Map con Object.prototype. Copia datos por descriptores propios.
[[encargos-codex]] A22-01. Conserva rama y worktree devueltos aunque coincida el diff. El índice puede perder CRLF. Socket Unix en macOS (#0263). Usa el primer directorio donde la ruta quepa en 103 bytes o falla con `listen EINVAL`.
