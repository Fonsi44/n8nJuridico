# Controles aritméticos de F0-BATERIAS

Borrador del 14/12/2026. Ejemplos sintéticos para revisar el [protocolo](2026-12-14-baterias-protocolo.md).
No son resultados del chat. Desde la raíz, ejecutar este bloque con Python 3. Lee las seis filas del
protocolo y comprueba la decisión en los límites, sin acceder a ninguna batería.

```python
from pathlib import Path
import re

texto = Path("docs/evidencia/2026-12-14-baterias-protocolo.md").read_text()
filas = re.findall(r"^\| ([A-Z_]+) \| (\d+) \| (\d+) \| (\d+) \|$", texto, re.M)
assert len(filas) == len({f[0] for f in filas}) == 6
assert all(int(a) + int(b) == int(n) > 0 for _, a, b, n in filas)
assert [6 * sum(int(f[i]) for f in filas) for i in (1, 2, 3)] == [480, 120, 600]
assert (600 + 6 * 2) * 3 == 1836

def decidir(aciertos=384, buenas=990, emitidas=1000, sin_base=3,
            inventadas=0, falsas=0, ajenas=0, errores=0, rechazados=12, boe=0):
    if errores or rechazados != 12 or boe:
        return "inválida"
    cumple = (100 * aciertos >= 80 * 480 and emitidas > 0
              and 100 * buenas >= 99 * emitidas and 200 * sin_base <= 600
              and inventadas == falsas == ajenas == 0)
    return "cumple" if cumple else "falla"

assert decidir() == "cumple"
for cambio in (dict(aciertos=383), dict(buenas=989), dict(emitidas=0, buenas=0),
               dict(sin_base=4), dict(inventadas=1), dict(falsas=1), dict(ajenas=1)):
    assert decidir(**cambio) == "falla"
for cambio in (dict(errores=1), dict(rechazados=11), dict(boe=1)):
    assert decidir(**cambio) == "inválida"
lote = [decidir(aciertos=n) for n in (480, 480, 383)]
assert lote == ["cumple", "cumple", "falla"]
print("36 cruces, 612 entradas por réplica, fronteras correctas")
```

Los 1.836 envíos de caso previstos excluyen repeticiones por invalidez. Cada envío puede requerir
varias llamadas con reserva propia. El ejemplo supone recuentos íntegros ya validados. El programa
que se selle deberá además comprobar ids, huellas, tipos, rangos, veredictos y réplicas completas.
Un canario sin veredicto y otro aprobado tienen el mismo efecto de invalidez. Una réplica válida
con 383 aciertos hace fallar el lote incluso si las otras dos alcanzan el máximo.
