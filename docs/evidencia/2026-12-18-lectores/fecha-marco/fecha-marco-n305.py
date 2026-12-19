"""Segunda terna de fecha-marco (la rama de N305): lector de la decisión. Desde la raíz del repo:
python3 -IB <este archivo> --decidir <base 8 hex> <nueva 8 hex> <informes de los dos lotes>

Solo lectura (laboratorio, 19/12). No usa API. Reutiliza `fecha-marco.py` con su hash fijado (367270d7…), es decir, la misma lectura de cada
informe (F, fuera, vigencia, refDate, objetivos, estables) y las mismas guardas que su `decidir`, con UNA diferencia, escrita en
REGLA-terna-fecha-marco.md antes de los datos: `decidir` de `fecha-marco.py` devuelve `no_lanzar` si la base ya no abstiene por
`fecha_por_precisar` (F de la base = 0), porque es la precondición de la terna 3; la segunda terna tiene como base el lote de la terna 3, cuyo F
puede ser 0, y lo que mide no es F sino que el arreglo de la fecha futura única (N305) no mueva nada de la batería. Aquí F no es precondición:
la peor réplica de la nueva tiene que ser 0 (los dos objetivos no vuelven a abstenerse por fecha) y el resto de motivos son los de siempre.
No lee el diff, el SHA, el P0 nuevo fuera de los dos (p0-historial.py) ni la comprobación previa sintética: se leen aparte y también deciden.
"""
import hashlib
import json
import runpy
import sys
from pathlib import Path

HASH_FECHA_MARCO = '367270d70e896228209bd05470df75a6e47a262560da10b59b3e67534309a0a1'
RUTA_FECHA_MARCO = Path('docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco.py')
if hashlib.sha256(RUTA_FECHA_MARCO.read_bytes()).hexdigest() != HASH_FECHA_MARCO:
    raise SystemExit('revisar versión de fecha-marco.py')
_argumentos = sys.argv
try:
    sys.argv = [str(RUTA_FECHA_MARCO)]
    FM = runpy.run_path(str(RUTA_FECHA_MARCO))
finally:
    sys.argv = _argumentos
exigir = FM['exigir']
OBJETIVOS = FM['OBJETIVOS']
REF_OBJETIVOS = FM['REF_OBJETIVOS']
SUELO = FM['SUELO']
P0_MINIMO = FM['P0_MINIMO']


def decidir(base, nueva):
    """Como `decidir` de fecha-marco.py, sin la precondición de F de la base (que puede ser 0)."""
    exigir(all(f['valida'] for f in base), 'la base no es válida')
    res = {'F_base_peor': max(len(f['F']) for f in base), 'F_por_replica': [len(f['F']) for f in nueva],
           'F_peor': max(len(f['F']) for f in nueva)}
    if not all(f['valida'] for f in nueva):
        return dict(res, veredicto='invalida', motivos=['validez: una réplica no es válida'])
    distintas = FM['ref_distintas'](base, nueva)
    b = FM['refs_base'](base)
    nuevas_sin_base = sorted({i for f in nueva for i in f['ref'] if i not in b})
    ya = set(FM['perdidos'](base))
    p = FM['perdidos'](nueva)
    atribuibles = sorted(i for i in p if i not in ya and (i in distintas or i in OBJETIVOS))
    p0 = {i: sum(1 for f in nueva if f['objetivos'][i]['p0']) for i in OBJETIVOS}
    motivos = []
    if res['F_peor'] != 0:
        motivos.append('F: la peor réplica vuelve a tener %d objetivos en fecha_por_precisar, y debe ser 0' % res['F_peor'])
    mal_ref = {i: [f['replica'] for f in nueva if f['objetivos'][i]['ref_ok'] is False] for i in OBJETIVOS}
    sin_ref = {i: [f['replica'] for f in nueva if f['objetivos'][i]['ref_ok'] is None] for i in OBJETIVOS}
    if any(mal_ref.values()):
        motivos.append('refDate_objetivos: distinta de la fecha_referencia %s en las réplicas %s' % (REF_OBJETIVOS, {i: r for i, r in mal_ref.items() if r}))
    if any(sin_ref.values()):
        motivos.append('refDate_objetivos: no observable (sin refDate ni fechaReferencia) en las réplicas %s' % {i: r for i, r in sin_ref.items() if r})
    if any(f['fuera'] for f in nueva):
        motivos.append('fuera: fecha_por_precisar fuera de los dos en %s' % sorted({i for f in nueva for i in f['fuera']}))
    if any(f['vigencia'] for f in nueva):
        motivos.append('vigencia: vigencia_falsa en %s' % sorted({i for f in nueva for i in f['vigencia']}))
    if distintas:
        motivos.append('refDate: distinta de la base en %s' % distintas)
    if any(n >= P0_MINIMO for n in p0.values()):
        motivos.append('P0: un objetivo da P0 en %s' % {i: n for i, n in p0.items() if n >= P0_MINIMO})
    if len(atribuibles) >= 2:
        motivos.append('estables: %s atribuibles, y debe haber menos de 2' % atribuibles)
    if all(f['aciertos'] < SUELO for f in nueva):
        motivos.append('suelo: las tres réplicas están por debajo de %d' % SUELO)
    return dict(res, veredicto='no_integrar' if motivos else 'integrar', motivos=motivos, ref_distintas=distintas,
                ref_nuevas_sin_base=nuevas_sin_base, estables_perdidos=p, estables_atribuibles=atribuibles,
                P0_objetivos_por_replicas=p0)


if __name__ == '__main__':
    exigir(len(sys.argv) >= 5 and sys.argv[1] == '--decidir', 'Uso: --decidir <base 8 hex> <nueva 8 hex> <informes...>')
    lotes = FM['leer'](sys.argv[4:])
    elegir = lambda p: [v for k, v in lotes.items() if '-%s-' % p in k]
    b, n = elegir(sys.argv[2]), elegir(sys.argv[3])
    exigir(len(b) == 1 and len(n) == 1, 'un lote por prefijo')
    print(json.dumps(decidir(b[0]['replicas'], n[0]['replicas']), ensure_ascii=False, indent=1))
