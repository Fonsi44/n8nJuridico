# Inventario previo a revisión del segundo recuento procesal

Revisión `9d547063707642397941ebea3327180f338236f0` con la
[regla de lectura](2026-12-15-lotes-procesal.md) de 9d54706. Ambas consultas dieron estado 0.
Los recuentos y huellas SHA-256 de identidad antes del piloto y después del censo coinciden.

```
12505|b321bf7f86675260efd06f3d702c6e6ef3be2efea91ad0920386eaf76a2d3e0e
90693|956f3942c69e29cd233b383dc9f84ec421eb49be52d815317a5d7e7c7099b9ac
```

[Salida de los 32 lotes](2026-12-15-recuento-corregido.jsonl) con 18/18 controles por lote.
SHA-256 `3a842225142db30444e1528574ccda4edef2d5fccbc91ce8733f6bcc71626db4`. Dos documentos con alguna coincidencia
de cuerpo completa. De los tres bloques con coincidencia completa, dos tienen una sola redacción
y uno admite contraste temporal. Otros cinco solo tienen señal parcial. De las redacciones
elegibles, 1695 no cumplen el patrón y 1695 tienen cuerpo vacío, incluidas las anteriores.
La alerta de rúbrica repetida carece de valor en estos ocho bloques. Sus títulos, como
«Artículo 43», no llevan punto ni paréntesis. El filtro conserva el título entero como
rúbrica y no detecta una posible repetición de la cabecera interna. El cero observado
no acredita la ausencia de repeticiones. La revisión de los cuerpos sigue siendo necesaria.

| Documento | Bloque | Redacciones | Coincidencia completa | Parcial | Vector |
| --- | --- | ---: | --- | --- | --- |
| BOE-A-2003-15800 | a43 | 1 | — | resoluciones | [] |
| BOE-A-1995-8758 | a191 | 1 | recursos | — | [4] |
| BOE-A-1995-8758 | a192 | 2 | recursos | — | [4] |
| BOE-A-1995-8758 | a93 | 2 | — | actuaciones | [4] |
| BOE-A-2003-21104 | a4 | 1 | — | actuaciones | [] |
| BOE-A-2003-21104 | a50 | 1 | — | recursos | [] |
| BOE-A-2003-21104 | a75 | 1 | — | resoluciones | [] |
| BOE-A-2020-17267 | a2 | 1 | resoluciones | — | [] |

## Piloto histórico por posición

SHA-256 de la salida `0469360ee6324a4fffe949bbd479f0477ed92c7d3c362011026cf2aa939fbc77`.
Los índices se numeran desde cero. El título incluye la cabecera incrustada.
La coincidencia de cuerpo exige todas las redacciones.

| Índices | Redacciones por bloque | Título | Cuerpo |
| --- | ---: | --- | --- |
| 0, 1 | 1 | f | t |
| 2, 3, 4, 5 | 1 | t | f |
| 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51 | 1 | f | f |

Inventario previo a revisión individual. No acredita materia, capacidad ni aplicabilidad.
