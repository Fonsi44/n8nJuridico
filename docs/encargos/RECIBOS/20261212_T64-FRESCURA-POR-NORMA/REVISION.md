# Revisión de T64-FRESCURA-POR-NORMA

integrar la rama: SÍ
verificado: SÍ (rama `codex/frescura-norma`, base `2a9e301`; reanudado con verificación aislada)

Auditado por Claude el 2026-12-12.

- Solo cambian los seis archivos permitidos. `search` exige por frase el par `(norma, copy_updated_at)` de la copia
  actual, así que una sincronización sin cambios no apaga la búsqueda y una norma reformada tras la carga solo deja de
  casar por frase. Las lecturas salen de la copia sin depender del índice. Sin `boe_trozos_marca` (índice nunca
  cargado), `search` lanza 503.
- La 005 está congelada (sha256 `1986840024c525de…`): la aplicó en la base del proyecto la primera ejecución, al
  verificar sin aislar (pjm #0012). El archivo no ha cambiado.
- Codex, en la reanudación: 37/37 en los tests del índice y del conector (también sin `.git`); 1.019/1.019 en
  `verificar --sin-mutantes` contra `t64_tmp` (borrada al terminar); Stryker `local.ts` 100 % y `cargar.ts` 91,67 %.
- P2 (para el coordinador al integrar): en la base del proyecto los 528.303 trozos tienen la columna a NULL. Con el
  conector nuevo ninguna búsqueda por frase casaría, y sin error. Hay que ejecutar `indice:cargar` justo después de
  integrar y comprobar que no queda ningún NULL.
- P3: no se midió el rendimiento con la copia completa (el filtro pasa de `ANY(ARRAY(DISTINCT …))` a `IN` por pares).
  Se mide con la sonda tras recargar.

Aprendido: nada nuevo

## Commit

T64-FRESCURA-POR-NORMA: la búsqueda local comprueba la frescura por norma, no con la marca global

Por qué: P2 de la REVISION de T61. Cada sincronización movía la marca de la copia y el chat se abstenía en todo
hasta recargar el índice (112 s), o indefinidamente si la carga fallaba.
Qué: migración aditiva 005 (norma_copy_updated_at en boe_trozos); indice:cargar guarda la versión de cada norma; search
exige el par norma y versión por frase; las lecturas salen de la copia; sin índice cargado, 503.
Prueba: 37/37 en tests del índice y del conector (también sin .git); verificar --sin-mutantes 1.019/1.019 en una base
temporal; Stryker local.ts 100 % y cargar.ts 91,67 %.
