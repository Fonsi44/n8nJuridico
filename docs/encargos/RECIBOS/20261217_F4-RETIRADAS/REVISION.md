# F4-RETIRADAS

integrar la rama: NO
verificado: SÍ (164 focales, 3622 generales y una omitida, dos contraejemplos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

El ejecutor agotó el plazo con resultado provisional. Repetí las pruebas sin red y completé el tramo 291–413 en la cola compartida. Cotejé fuente, posición, operador, reemplazo y multiplicidad de los 465 mutantes de run y los 47 de retiradas con los inventarios. Netos 254/270 y 17/17 respectivamente. Dos agotados en run sin crédito. Informes locales en tmp_codex/salidas/mesa16/ret17rep.

Confirmo el NO independiente. Con acceso al módulo interno, la toma exportada permite asociar una retirada sintética a una abstención anterior y leerla de nuevo después del cierre (P2). La toma retenida sigue accediendo a kind tras cerrar (P3). Reproducción en sondaRet17.cjs con resultados 1, 1 y un acceso. No he observado esa mezcla en el recorrido ordinario.

Devuelto para RETIRADASB. Aislar la instancia real, reservar la lectura al cierre y revocar las capturas pendientes al cerrar o invalidar. Sin cambios en la respuesta pública ni ensayos reales.
