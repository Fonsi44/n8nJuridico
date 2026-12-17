# F4-PERCENTILES

integrar la rama: SÍ
verificado: SÍ (164 focales, 3610 generales y una omitida, 678/763 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

Sin P1 ni P2. El acumulador pertenece a la réplica. Cada intento deja de capturar en finally y el resumen se calcula tras el drenaje por rango superior. Se distinguen ausencia y cero. No se publica texto ni muestras. Comprobada también la correspondencia ordenada de Pregunta 0 y Pregunta 1 con el cliente simulado (#0287). P3 independiente reproducido por redacción, el cero negativo en memoria se serializa como cero. No altera el cálculo y queda en SITIOS.

El ejecutor agotó el plazo con resultado provisional. Comparé el parche con el árbol y repetí focal y general sin red. Completé la mutación desde 423 con la cola compartida. En tmp_codex/salidas/mesa16/npall.py cotejé los informes contra fuente e inventario por posición completa, operador, reemplazo y multiplicidad. Los dos informes b aportan únicamente las seis mutaciones que cruzan 632 y las dos que cruzan 800. Coinciden las 1207 entradas, sin extras ni ausencias. De 683 Killed descuento cinco por tiempo de prueba. Además 444 CompileError, 59 Survived, 17 Timeout y 4 NoCoverage. Neto 678/763, 88,86 %. No certifica mejora de cobertura jurídica.

SHA-256 de eval/run.ts fac12f01ffb254bd202a37634f1e7bad39b0f5e0f3ebd96f5d41dc4e69ce862b
SHA-256 del inventario cb966db4f4756485abea79413c8fa7d10e3bd68d12dffbc14ef3281e8198efdd

Informes locales en tmp_codex/salidas/mesa16/p17rep, SHA-256 por archivo.

    5f6a94b6fdc3eca656879b56d954577b4456ef2307d81646ba82c4ecc3fa0d55  b614-667.json
    1835b137016787f781b923ac4d6cf8798f9dc1d4181841e1fbf8f75a6e6dd60c  b796-807.json
    1f3781fdf40e0d8d0ec79f87b5565fde5600a9d64fe2d89925bfaad126619724  m1-122.json
    90d40311e527572a40f9f42e0e4ab42d3bec86fd2cc1da64670ac7c9a222aafe  m123-186.json
    c1bf7f1185e02f953530d894e80f069dc7660f055e35c4e05f2cf62358b7c4a7  m187-245.json
    7da522b923142a3ec20739cabd2f178079ceea940983b2bebf11cbe9dff5a720  m246-273.json
    2bb4c2db8539d125ecb060007b3e27028e88223fec977fb77fea1d3d40a379d7  m274-304.json
    c3ef34d25a8743eb1c0ba7af6b5a1907bc2ce4b09de6cea2514247952fef6d21  m305-381.json
    e45f684721dbce329443c2737abaa8f3549212f9a0af5ba73f8802ac11d468a7  m382-422.json
    fc19ef1de249b4b8e5c8b7555b4aaf82dba4c32ff45ed5880329acadbc73470b  m423-532.json
    938034420ce8659d1061415bb553780198d4dfe47d8828fe56f5ecad75e082a9  m533-632.json
    29224812dd418c9e68587ca1b7dec4e6e0bb1e28b499fb14e6d08dde75ee7ac7  m633-713.json
    30336afcdbe5d555e8290cf7e5a3f09c4432ccc1b198eed54028b3c8ff27cfd4  m714-800.json
    9d8b93bcc841d4b7e2abd4e5be226e23137f14ed9089d8e4c9161925b4523229  m801-931.json

## Contraste con Sonnet del 17 de diciembre

El informe [de Sonnet](../../../evidencia/auditorias-claude/20261217-90dfa80-sonnet.md) señala que el resultado provisional llega solo a la línea 422. La revisión de coordinación en 23abcb5a ya incluía el resto. Al volver a comprobar el P2, las 14 huellas de los informes coincidieron con las de esta revisión y las 14 copias de la fuente coincidieron byte por byte con `git show 90dfa805:eval/run.ts`. El recuento vuelve a dar 1207 mutantes y 678 de 763 computables. El umbral del 85 % se aplica a la fuente completa.

El P3 trata del contador privado tras cerrar el intento. Su última lectura ocurre antes del cierre en `eval/run.ts:644-649`. La prueba de `tests/eval/run.test.ts:1427-1450` deja terminar dos llamadas tardías y comprueba que la muestra de la réplica sigue siendo única. No observa directamente el contador una vez cerrado.

## Commit

feat(eval): F4-PERCENTILES, resumir tokens de salida del verificador por réplica

Contar las salidas comprobadas incluso en intentos repetidos y separar
las observaciones ausentes. Publicar máximos y percentiles sin muestras.
Pasan 164 pruebas focales y la suite general. Mutación neta del 88,86 %.
