# F4-SITIOS

integrar la rama: SÍ
verificado: SÍ (169 focales, 3615 generales y una omitida, 719/807 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

Sin P1 ni P2. El resumen por réplica distingue planificador, verificador, redactor y auditoría sin publicar texto. El cruce entre la parada por límite y los bytes visibles distingue distribuciones conjuntas con los mismos marginales. Se normaliza el cero negativo en memoria y disco (#0292). Quedan dos P3 de pruebas para UNION, con metadatos inválidos o duplicados (#0293) y con corte de búsqueda (#0294).

El autor agotó el plazo y dejó el resultado provisional. Cotejé el parche con el árbol y repetí sin red las pruebas focales y generales en tmp_codex/salidas/mesa16/sit17.check, líneas 7 y 805. Completé la mutación desde 309 en la cola compartida.

En tmp_codex/salidas/mesa16/sit17.py cotejé la fuente y el inventario por posición completa, operador, reemplazo y multiplicidad. Los diez informes suman 1282 entradas. Descarté las siete repetidas por solapamiento. De 1275 mutantes quedan 723 Killed, 468 CompileError, 57 Survived, 23 Timeout y 4 NoCoverage. Descuento cuatro muertes por tiempo de prueba. Neto 719/807, 89,10 %. No se ha medido la calidad jurídica.

Huellas SHA-256 de la fuente y los informes locales en tmp_codex/salidas/mesa16/sit17rep.

    05d0cdc148f87cd0eafe3e1d1fac40911507c14b283338f7fc8539978e1ce87c  eval/run.ts
    dee906cf60c1354f7e360f11ff235d0be7d66d09b657a2b9ce3ee530424259a7  inventario.json
    eb25ef80ac59a07f669c800c09015367cc79f6dda9f42660715f9ebb6075c983  m1-245.json
    f7fda3f3019f3b11e25a26f9992dcd1628d769fae4ce1c1895095eccef11c048  m239-308.json
    f3c38fab86a9627d6b028470d32f57afb296f97e926fa2d72502ba98bcfcfbcc  m309-375.json
    63bd5ea8c6e0b55ba0ac6032174d3267398c0ff522178b5c7c9f99a8550efad8  m376-477.json
    7d344fa9bf4ba7bf085bd4d739a9b7b2c9a00f7541c7f3b1ee23450abc53315c  m478-584.json
    3fae58ad55f5eaca0c423d766e8611caf4fa166795ec4f459ac63f1d89638a72  m585-664.json
    ceee08a6b3027408293e6e6d9d202d7537bf237769355ad4c6b712c4a0549e6d  m665-780.json
    5be99f17d32da2288cd3d0bc679bd510b0fc8e220e5a11c17029c36c75c73471  m781-861.json
    49e3ceb97acc3b1925405c6d6e3b026310d4c48d4111e0ca7a0fd056c070c993  m862-920.json
    3f9b7f57764eabf51c9b6792ed45a98ac85962b26c04e634c78228ba089d1d20  m921-998.json

## Commit

feat(eval): F4-SITIOS, resumir las salidas por sitio en cada réplica

Cruzar las paradas por límite con los bytes visibles sin publicar texto.
Normalizar el cero en memoria y disco. Pasan 169 pruebas focales y la
suite general. Mutación neta del 89,10 %.

## Comprobación conjunta posterior a la integración

El registro local `tmp_codex/salidas/mesa16/sitint17.integrar` tiene OID Git `1b6b4f4fb747aeed4a64d7d845ad48698270b302` (git hash-object). Cubre 86812a86 y 1acd4271 con 3707 pruebas aprobadas y una omitida. La línea 10754 recoge otra ejecución de mutación sobre eval/run.ts, con 733 muertos y 4 agotados explícitos. El dictamen individual mantiene el recuento conservador por tramos del anexo. Las dos ejecuciones no acreditan el mismo resultado por mutante.
