"""Pérdidas por norma por caso. Desde raíz: python3 -IB norma-casos.py <informe.json>...

Solo lectura. Una pérdida por norma es un caso respondible no aprobado (abstención indebida o respuesta
rechazada) cuya traza no tiene ninguna norma esperada entre las candidatas, con el criterio `paso` del
embudo congelado (2026-12-16-embudo-replicas.py, acf17b76). Por informe exige que el total coincida con
causas["norma"] + rechazadas["norma"] de `contar` y que sean tres réplicas válidas de v1.1.
"""
import collections
import hashlib
import json
import runpy
import sys
from pathlib import Path

RUTA = Path('docs/evidencia/2026-12-16-embudo-replicas.py')
if hashlib.sha256(RUTA.read_bytes()).hexdigest() != 'acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d':
    raise SystemExit('revisar versión del embudo')
EMB = runpy.run_path(str(RUTA))
exigir = EMB['exigir']

NOMBRADOS = frozenset(('lit-lsc-deposito', 'lit-lsc-formulacion', 'pre-lsc-capital', 'pre-lrjsp-amistad'))


def perdidas(r):
    xs = {x['caseId']: x for x in r['respuestas']}
    vs = {v['caseId']: v for v in r['veredictos']}
    abst, rech = set(), set()
    for i in sorted(EMB['responden'] & vs.keys()):
        v = vs[i]
        if v.get('abstencion') in EMB['tecnicas'] or v['aprobado'] or i not in xs:
            continue
        if EMB['paso'](xs[i])[0] == 'norma':
            (abst if v.get('abstencion') is not None else rech).add(i)
    return abst, rech


def leer(rutas):
    filas, revisiones = [], set()
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        exigir(r['bateria'] == 'v1.1' and r['sha256Bateria'] == EMB['sha'], 'batería')
        c = EMB['contar'](r)
        abst, rech = perdidas(r)
        exigir((len(abst), len(rech)) == (c['causas']['norma'], c['rechazadas_por']['norma']), 'cuadre con contar')
        revisiones.add(r['revisionGit'])
        todas = abst | rech
        filas.append({'archivo': Path(ruta).name, 'valida': c['valida'], 'aciertos': c['aciertos'],
                      'norma_abstencion': len(abst), 'norma_rechazada': len(rech),
                      'nombrados': sorted(todas & NOMBRADOS), 'nombrados_abstencion': sorted(abst & NOMBRADOS),
                      'articulo': c['causas']['articulo'] + c['rechazadas_por']['articulo'],
                      'casos_norma': sorted(todas)})
    exigir(len(revisiones) == 1, 'una sola revisión')
    return {'revision': revisiones.pop(), 'replicas': filas,
            'nombrados_en_terna': sum(len(f['nombrados']) for f in filas),
            'por_caso': dict(collections.Counter(i for f in filas for i in f['casos_norma']).most_common())}


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con uno o más informes de un mismo lote')
    print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=2))
