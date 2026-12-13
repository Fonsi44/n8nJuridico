# D1-ASUNTOS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-asuntos` sobre `main` en `85b3aa5`)

## Pruebas repetidas por el coordinador

- Diff: los nueve archivos permitidos (ficha, contrato, lectura, ruta `[id]/ficha`, página del expediente, componente
  FichaAsunto, migración y dos suites).
- Ruta: `conCuenta`, identificador validado con zod, cuerpo limitado a 256 KiB, 409 con versión desfasada; sin acceso
  responde 404 en GET y PUT (prueba «sin acceso, acceso cambiado y enlaces ajenos no alteran la ficha»).
- Ficha cifrada entera (AES-256-GCM) con clave derivada de la del expediente por dominio propio y versión en los datos
  asociados; el enlace con un cliente exige id y nombre del mismo asunto.
- Mutación del RESULTADO: ficha.ts 93,33 %, contrato.ts 100 %, lectura.ts 100 %, ruta 100 %, FichaAsunto.tsx 88,89 %;
  la integración repite el corte del 85 % por archivo (H13, con el escape de corchetes que H18 confirmó).

## Cambios del coordinador

- La migración pasa de `022_c_ficha_asunto.sql` a `023_c_ficha_asunto.sql`: P1-CUENTA-VERIFICACION ya ocupa la 022.

## Hallazgos

- Ninguno P1 ni P2. P3: la interfaz se comprobó en jsdom; el recorrido con navegador llega con P6-ENSAYO.

Aprendido: nada nuevo

## Commit

feat(expedientes): D1-ASUNTOS, ficha del asunto cifrada con partes, órgano, cuantía y cronología

Por qué: Plan 6, tanda 2; el asunto necesita sus datos procesales en una tabla propia y cifrada.
Qué: tabla fichas_asunto (migración 023) con un sobre AES-256-GCM por ficha; GET y PUT en
/api/expedientes/[id]/ficha con versión y 409; partes enlazadas a clientes del mismo asunto; cronología por cuestión
en Europe/Madrid; componente FichaAsunto en la página del expediente.
Prueba: mutación ficha 93,33 %, contrato, lectura y ruta 100 %, FichaAsunto 88,89 %; pruebas de acceso ajeno con 404.
