"""Ruido histórico de la guarda de estables, por lote y con la atribución de la regla. Desde raíz:
python3 -IB <este archivo> <informe.json>...   (informes de varias ternas; cada lote con sus tres réplicas)

Solo lectura (laboratorio, 18/12). Reutiliza articulo-casos.py (hash fijado en la regla) y, por tanto, el embudo congelado.
Por lote da los estables con 2 o más réplicas no aprobadas (aprobados en 1 o menos de 3) y su etapa en cada réplica no
aprobada, y cuáles de ellos se atribuirían a A2d con la regla de REGLA-terna-a2d-hechopregunta.md: alguna réplica no
aprobada del caso se pierde en la etapa `articulo`. Una pérdida solo en `fecha` o `norma` es anterior a selectBlocks, y el
resto de las etapas no se atribuye a ninguno de los dos cambios. No lee disparos de HECHOPREGUNTA: en lotes anteriores a
HECHOPREGUNTA no los hay, y en su terna se leen con disparos-hecho.ts.
"""
import collections
import json
import runpy
import sys
from pathlib import Path

ART = runpy.run_path(str(Path(__file__).with_name('articulo-casos.py')))
exigir = ART['exigir']


def perdidos(filas):
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3] and all(f['valida'] for f in filas), 'terna incompleta o inválida')
    por_caso = collections.defaultdict(list)
    for f in filas:
        for i, e in f['estables_no_aprobados'].items():
            por_caso[i].append(e)
    return {i: sorted(es) for i, es in sorted(por_caso.items()) if len(es) >= 2}


def atribuibles_a_a2d(perdidos_lote):
    return sorted(i for i, es in perdidos_lote.items() if 'articulo' in es)


def resumen(lotes):
    salida = {}
    for lote, filas in lotes.items():
        p = perdidos(filas)
        a = atribuibles_a_a2d(p)
        salida[lote[-36:-28]] = {'estables_perdidos': p, 'n_perdidos': len(p), 'atribuibles_a_A2d': a,
                                 'falla_con_la_regla_antigua': len(p) >= 2, 'falla_con_la_atribucion_nueva': len(a) >= 2}
    return salida


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con los informes de uno o más lotes')
    lotes = collections.defaultdict(list)
    for ruta in sys.argv[1:]:
        r = json.loads(Path(ruta).read_bytes())
        lotes[r['lote']].append(ART['fila'](r))
    res = resumen(lotes)
    print(json.dumps({'por_lote': res, 'n_lotes': len(res),
                      'lotes_que_fallan_sin_atribuir': sum(v['falla_con_la_regla_antigua'] for v in res.values()),
                      'lotes_que_fallan_con_la_atribucion_nueva': sum(v['falla_con_la_atribucion_nueva'] for v in res.values())},
                     ensure_ascii=False, indent=1))
