# Cotejo

Aplicación autónoma en `web/`, sobre Next.js 16.5.1, React 19.3.1 y TypeScript 6.0.3. Utiliza Node 24 y pnpm 12.8.1. Desde el worktree, instale con `pnpm -C web install --frozen-lockfile`. Para desarrollo use `pnpm -C web dev`. Para servir la compilación, `pnpm -C web start`. El puerto es el 3100.

## Rutas y diseño

La portada está en `/`, el método en `/metodo` y la mesa en `/mesa`. El marco reparte el trabajo entre el carril de expedientes, el centro y los folios. En móvil los laterales pasan a diálogos. Abra las órdenes con Cmd o Ctrl y K, y cierre con Esc.

`app/tokens.css` centraliza colores, tipos locales y dimensiones. La cookie de preferencia se valida en el servidor. El modo del sistema sigue el dispositivo mediante CSS. El proxy de Next crea un nonce por solicitud. Las fuentes se empaquetan con la aplicación.

## Comprobaciones

Deje libre el puerto 3100 para Playwright. Se utiliza Chrome local en modo sin interfaz. Las capturas se regeneran en `web/test-results/vistas/`.

```sh
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web test
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
```
