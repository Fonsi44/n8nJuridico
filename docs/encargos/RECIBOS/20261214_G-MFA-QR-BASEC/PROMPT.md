# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# G-MFA-QR-BASEC · Preservar el descarte de un reto y evitar reintentos

Complejidad: alta (ciclo de vida de secretos en React)
Carril: E
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación limitada del componente aislado. Lee en el principal docs/encargos/RECIBOS/20261214_G-MFA-QR-BASEB/ENCARGO.md y REVISION.md. Conserva el contrato de los puntos 1 a 10 de B, con el árbol y la huella de C. Sin conexión de pantalla ni altas. Solo datos sintéticos, sin red externa, secretos, registros de valores, captura ni trazas. No abras .env.local. Context-mode obligatorio para salidas de más de 20 líneas.

## Lo que hay que hacer

1. Reproduce con TDD #0125 y #0126 antes de corregir. En ClaveTotp.tsx:69-83 una entrada inválida entre dos presentaciones del mismo reto restablece el permiso tras pagehide. Impide que reaparezca al volver a los mismos datos, incluso tras intervalos inválidos y cambios de correo. Debe funcionar una semilla nueva válida. No retengas la clave descartada, URI ni matriz. Si necesitas distinguir un reto usa una identidad local no reversible sin persistencia ni correlación entre instancias.
2. En ClaveTotp.tsx:85-103 la reactivación de Activity tras excepción de encode reintenta con iguales datos. Conserva la alternativa manual sin segundo intento, incluso en StrictMode y Suspense. Prueba que otra instancia y un reto válido nuevo funcionan, y que un éxito se restaura tras pausa sin salida.
3. No cambies contratos públicos, dependencias, pantalla, tarifas, herramientas ni pruebas ajenas. Mantén las pruebas de B y sus garantías sobre texto desprendido y nodos ocultos.

## Comprobación previa

En qr-mfa-base-c sobre 11ada24 verifica git diff --quiet y git diff --cached --binary HEAD | shasum -a 256, esperado e2bd947554e7c56b26965fbadb733918b36d161b8f1c4b075567876329fd68b6.
La revisión independiente de B reprodujo con uqr real pagehide, pageshow, semilla vacía, semilla original. Vuelven clave y matriz tanto visible como tras Activity oculta durante la salida. Esperado ambos ausentes. Con doble de encode que lanza, oculta y reactiva Activity con los mismos datos. Dos llamadas frente a una. Repite con las pruebas focales de abajo y compara solo booleanos y recuentos. La sonda retirada.sh de B ya es una regresión verde. Vuelve a pasarla sin editarla.

## Archivos que puedes tocar

- `web/lib/cuenta/uri-totp.ts`
- `web/componentes/cuenta/ClaveTotp.tsx`
- `web/pruebas/cuenta-uri-totp.test.ts`
- `web/pruebas/cuenta-clave-totp.test.tsx`
- `tmp_codex/RESULTADO.md`

## Tests

- Amplía las pruebas jsdom de `web/pruebas/cuenta-clave-totp.test.tsx` en torno a las líneas 400-482 con los dos grupos de aceptación de los puntos 9 y 10 y sus respectivos controles. Conserva las de URI. Asegura que la limpieza no dependa de leer el texto del nuevo reto y que una segunda instancia no reciba los efectos del descarte local de la primera. Si ambas están montadas, pagehide sí afecta a ambas.
- La espera en cola cuenta para el límite. Ante cualquier orden costosa utiliza `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0` seguido de la orden (sin duplicar la asignación inicial). Mide el tiempo, preserva el rc y distingue espera, ejecución y limpieza. Un 124, 137 o JSON viejo no acredita la prueba. Si quedan esquemas propios informa de ellos sin borrar recursos ajenos. Registra en RESULTADO las órdenes conforme avanzas.

- `web/pruebas/cuenta-uri-totp.test.ts`. Comprueba igualdad completa con una cadena independiente construida como `exacta` en la sonda. Analiza protocolo, host, etiqueta, separador, orden, nombres, unicidad y valores de los cinco parámetros. Incluye correo con punto, suma y apóstrofo y el límite 254 frente a 255. Prueba que se conserva la identidad de entrada. Rechaza ausencia de correo, campo vacío, espacios, control o salto final, dos puntos, barra, fragmento, parámetro añadido, arroba doble y escape ya escrito. En semilla, prueba 31, 32, 33, caracteres 2 y 7 válidos, 0, 1, 8, minúscula, espacio, salto final, `=` y tipo distinto. Sin normalización ni recorte accidental. Una URI inválida no llega al codificador.
- `web/pruebas/cuenta-clave-totp.test.tsx` con `// @vitest-environment jsdom`, Testing Library y StrictMode. Usa `encode` real del paquete instalado para el control y una URI esperada independiente. Reconstruye desde el atributo `d` todo el mapa de módulos, por coordenada, con el método de la sonda. Exige coincidencia de tamaño, orientación y de cada celda. Verifica sintaxis completa, coordenadas dentro de la vista, ninguna repetida, color, fondo y borde blanco exacto respecto al control sin margen. Prueba los tres casos anteriores, y diferencia respecto al mismo dato sin opciones, L con borde 4 y una segunda semilla válida. Esta comparación protege contra transposición, doble margen o matriz fija. No sustituyas la matriz por un recuento o una instantánea del DOM.
- Comprueba roles, nombres, asociación de cada clave manual en dos instancias simultáneas, lectura en orden, estilo de selección, ausencia de foco robado y nombre sin datos sensibles. Cambia primero solo correo y después solo semilla. Cubre datos válidos, inválidos, retorno a válido y fallo del codificador con excepción marcada de prueba. Aísla ese único doble de los controles reales. Verifica la alternativa correcta y que no quede gráfico anterior ni aparezca el detalle del error. Con `renderToStaticMarkup` de `react-dom/server` comprueba que no hay datos ni trazado sensible en el HTML inicial. En el cliente contrasta la limpieza al desmontar y con `pagehide` seguido de `pageshow`, conservando solo referencias para verificar que se vacían. Comprueba eliminación de escuchas y que una nueva instancia autorizada funciona.
- Falla ante llamadas de red, escritura en almacenamiento, cambio de ubicación, copia o registros de la interfaz. Comprueba que ninguna cadena privada aparezca donde no corresponde, tampoco en rutas de error. Aserciones booleanas, mensajes neutros, ningún valor de fixture en títulos, fallos, informes ni salidas. Evita volcados automáticos de Testing Library (precedente de `docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACION/codex.diff:853-871` de A, `configure` con `getElementError` neutro). Restaura configuración, nodos y dobles. No guardes capturas ni trazas.
- Ejecuta desde la raíz del worktree, sin instalar dependencias ni iniciar servidores. Cola de pesados, cinco minutos como máximo por orden. La suite general usa los esquemas temporales propios de web. No migres, arranques servidores ni uses datos reales.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/uri-totp.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/ClaveTotp.tsx
```

- Guarda salidas voluminosas en `tmp_codex/salidas/`. Antes de sobrescribir cada `web/reports/mutation/mutation.json` coteja `source` con los bytes finales y conserva por fuente su resumen de estados y ubicaciones. Indica los siete estados de `herramientas/lib/mutacion-web.mjs:13-25` y tasa `100 × Killed / (Killed + Survived + NoCoverage)`. Informa también la tasa si los agotados y errores de ejecución solo sumaran al denominador. Si la cola impide terminar, separa tiempos de espera y ejecución y repite en exclusiva con `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate <fuente>`, sustituyendo por cada ruta relativa anterior. No mezcles pasadas de una misma fuente. Informa de los supervivientes por línea y mutador.

## Aceptación

- Se obtienen la URI exacta y el SVG legible con la clave manual seleccionable, sin emitir correo, semilla, URI ni matriz fuera de su representación prevista. Componentes independientes de las pantallas actuales, datos solo de prueba y limpieza verificada. Las cuatro rutas nuevas y RESULTADO son todo el alcance.
- Órdenes del ejecutor a cero y ≥ 85 % de mutación por fuente excluyendo agotados (D27, `web/stryker.config.json:14-28` y regla 8g en `herramientas/lib/codex.mjs:20-23`). Sin archivos omitidos ni informes vacíos. En `tmp_codex/RESULTADO.md` deja Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, versión, rojos y verdes, comprobación de matriz, limpieza, rc y límites. No presentes la comparación con el codificador como una lectura de un autenticador ni como alta ya integrada.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: cotejar `uqr` instalado y decodificar el SVG resultante por una vía independiente y local con datos ficticios. Comparar en memoria y retener solo el veredicto, sin captura, trazas ni volcado. Si se autoriza retomar la conexión tras ambas reparaciones, resolver por separado cómo entregar al cliente el correo autenticado del reto también en frío, sin inferirlo ni exponer datos de una cuenta ajena. La conexión está aparcada.
- PENDIENTE DEL COORDINADOR: en la conexión contrastar claro y oscuro, móvil, foco, ampliación, clave manual, alta en frío y diálogo, reinscripción según el contrato aprobado y verificación ordinaria sin QR. Repetir con el servidor de pruebas aislado `pnpm -C web exec playwright test cuenta.spec.ts -g 'el alta abre una sesión|en móvil el acceso desde el compositor'` y la suite vigente sin registrar credenciales. PENDIENTE DEL PROPIETARIO: marca definitiva. Por ahora «Cotejo» en la única constante.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
