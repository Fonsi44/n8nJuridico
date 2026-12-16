# D1-PLANTILLASD

## Skills usadas

- superpowers:test-driven-development para reproducir el rojo de B y probar las rutas antes de corregir las importaciones.
- superpowers:verification-before-completion para contrastar códigos, resultados de las pruebas, versiones, limpieza y alcance del diff.

## Bloqueado

Pendiente de terminar comprobaciones.

## Cambiado

- `web/lib/redaccion/escrito.ts` conserva la composición estricta por defecto y permite en el editor omitir la nota de una cita que falta.
- `web/componentes/redaccion/Redactor.tsx` cuenta las referencias originales, avisa y bloquea guardado y exportación mientras queden ausentes.
- `web/componentes/redaccion/Hoja.tsx` identifica cada cita que falta y permite quitarla en su posición.
- `web/app/api/expedientes/[id]/borrador/route.ts` cambia solo el prefijo de cinco importaciones.
- `web/app/api/expedientes/[id]/escrito/route.ts` cambia solo el prefijo de nueve importaciones.
- `web/pruebas/redactor-citas-incompletas.test.tsx` mantiene los casos de B, guarda la consulta mediante operaciones reales y prueba la recuperación, los permisos y las respuestas HTTP.

## Encontrado

- SHA256 de codex.diff de B `2acf03fc9cc7c65ad88b4a53710a7aadf8aa1b3fceb204a20ddd07d1ffa727a5`. El blob inicial de la prueba fue `10beee47dc1747fe711a427886cca4533f5f0b7b`. Solo se sustituyó el nombre en las dos cabeceras en memoria. Recibo y ruta reservada intactos.
- El tipo Cambio exige compartidoEsperado para guardar la consulta. Se pasan el estado compartido y el acceso de la carpeta real. El único INSERT directo de la prueba crea el borrador histórico. La autorización del motor usa el despacho leído por expediente en el esquema de prueba.
- Además de las rutas, Copia.tsx usa alias sin resolución en Vitest. Se aísla solo ese componente del diálogo con un doble que falla si se monta. Exportar sigue siendo real. El recorrido comprueba el rechazo de la entrega por el POST real. No se toca la configuración ni se utiliza un servicio externo.

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/`. Las comprobaciones pesadas se encolaron con TMPDIR en tmp_codex y límite de 285 s por intento. El proceso de context-mode no pudo escribir un ticket en la cola compartida. Se usó la CLI con salida redirigida y análisis por ctx_execute.

- Lecturas locales con ctx_execute, git status, rg, grep, sed, head, find, wc, pjm search CitaAusente y shasum -a 256 (0). Al inicio faltaba web/node_modules (ls 1). Se leyó la guía de Route Handlers del Next instalado en el árbol principal con pnpm-lock.yaml idéntico (cmp 0).
- pnpm -C web install --frozen-lockfile --offline (1, faltaba un paquete), pnpm -C web install --frozen-lockfile --store-dir "$TMPDIR/store" (1, DNS en context-mode), cp -a del node_modules local de web (0). pnpm completó la instalación congelada al arrancar la focal.
- sed del encargo | git apply --check - (0), sed del encargo | git apply - (0), git hash-object (0). Verificación del contenido original antes de la focal (0). Ediciones con apply_patch y Python (0), prettier sobre la prueba (0).
- psql -X -d web por socket (2, sin socket), docker exec n8njuridico-db-1 psql -U web -X -d web para cotejar pg_namespace (0).

