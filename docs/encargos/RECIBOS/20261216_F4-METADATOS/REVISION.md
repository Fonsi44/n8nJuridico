# F4-METADATOS

integrar la rama: SÍ
verificado: SÍ (1409 focales, 3601 generales y una omitida, mutación neta mínima del 89,19 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: [[plataforma-claude]]

## Alcance y dictamen

D32 y coordinación coinciden. Sin P1 ni P2. Seis rutas permitidas en índice y parche, altas justificadas, sin cambios de precio, juez, contrato público, límites ni reintentos. El SHA-256 del diff contra HEAD coincide con el recibo (3efe13bcc6cfe08bd4a3ab05094030725f5b926055dd06bb99410ae0afb5fb86). El autor llegó al límite de tiempo (143). Conservo su resultado provisional. Completé la comprobación restante sin relanzar el encargo.

El contexto por llamada conserva receptor, petición y promesa originales. Se cierra en finally. El proveedor toma los tokens del cargo principal antes de liquidar y reutiliza la lectura de parada tras obtener el texto. Una entrega y una verificación del intento escogido permiten asociar la pareja. Sin atribución inequívoca queda sin datos. El contador y la fila salen de la misma causa. Sin salida cruda. Sigue abierto #0009.

P3 de D32. Falta exigir orden en el oráculo común para dos filas del mismo motivo con pares distintos, y comprobar la pareja disponible en el pendiente además del definitivo. La sonda local con JSON roto y 37/19 confirma el orden actual. P3 de robustez adicional. En un proceso de prueba, tras definir Object.prototype.datos con una marca, cerrar sin depósito devolvió la marca heredada. Requiere alterar el prototipo global, fuera del contrato ordinario del SDK. Conviene usar una celda sin prototipo y probar ese supuesto.

## Contraste local

Repetí las sondas de gasto y aislamiento, el doble de liquidación mutable y diez llamadas concurrentes (seis paradas, null y tres valores no admitidos, incluido proxy), con rojo en la base y verde en la entrega para los nuevos datos. Sin llamadas reales. Focal de cinco archivos 1409/1409. Verificación sin mutantes rc 0, 3601 verdes y una omitida sobre 3602 (autor 3598 y cuatro omitidas). sin-usar rc 1, salida idéntica por cmp a la de base. Sin nuevos avisos.

Cotejé los inventarios con los informes del autor y ejecuté el último tramo de eval/run.ts (651–901, 352 mutantes). Sin ausencias ni duplicados. Excluyo CompileError, no premio Timeout ni muertes por tiempo agotado. Observación 35/35. Anthropic 192/205 (195 muertos menos 3, 9 vivos y un Timeout). Run 668/749 (673 menos 5, 45 vivos, 27 Timeout y 4 sin cobertura). Netos 100 %, 93,66 % y 89,19 %.

Trato todos los vivos como pruebas pendientes, sin alegar equivalencia. En anthropic faltan límites de espera y mensajes de error (39,115,163,171,197), construcción y suma de desglose (218,231), llamada en 304 y límite de tokens en 370. En run faltan controles de configuración, validación de tokens, mensajes y selección de etapa (78,136,140,153,163,165), formatos y huellas (261,268,270,279,287,306), clasificación y valores por defecto (370,377,384,394,406,448,495,538,581), guarda de causa y rechazo de archivo sin campo propio (687,705), saldo, coste, batería, literales y modos de lote (751,759,763,774,822,855,869). Ningún vivo en la hoja nueva.

## Evidencia complementaria de coordinación (#0285)

El 89,19 % neto de eval/run.ts depende del tramo 651–901 completado localmente por coordinación. El recibo por sí solo no acredita esa cifra. El resultado provisional del autor alcanza 833 de 1185 mutantes. Los 352 restantes corresponden al informe local `tmp_codex/salidas/mesa16/met16.reportes/r651-901.json`, SHA-256 `9c40e468c06053deba39cb00904a3ab65897d04634083954792cec03b771b0d5`. El informe queda fuera del repositorio. La comprobación de integración posterior en 869257b9 dio 92,12 % bruto en esa fuente con otra ejecución.

## Commit
feat(eval): F4-METADATOS, registrar parada y tokens del verificador

Para distinguir una posible truncación de un fallo de formato, vincular solo
escalares del proveedor a la verificación del intento seleccionado y conservar
la ausencia de datos si no hay atribución segura. Probar concurrencia, cobro,
orden y cierre. Verificación general verde y mutación neta mínima del 89,19 %.
