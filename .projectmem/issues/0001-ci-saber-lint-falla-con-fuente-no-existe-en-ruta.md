# #0001 CI: saber lint falla con FUENTE_NO_EXISTE en rutas absolutas de otros proyectos locales (corpushonduras), que no existen en el runner

- 2026-12-11T07:48:14Z `issue`: CI: saber lint falla con FUENTE_NO_EXISTE en rutas absolutas de otros proyectos locales (corpushonduras), que no existen en el runner [herramientas/lib/saber.mjs]
- 2026-12-11T07:48:46Z `fix`: lintPagina solo exige las rutas del repo; las absolutas (otros proyectos locales) se tratan como URL. CI en verde en 2dbcf1a. [herramientas/lib/saber.mjs]
