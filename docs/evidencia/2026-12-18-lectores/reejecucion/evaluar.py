"""Aplica la regla de la coordinadora (18/12/2026, fijada antes de los datos) a la salida de reejecutar.ts.

Uso desde la raíz del repo: python3 -I <este archivo> <salida.json>

Regla:
- una variante se adopta solo si no saca ningún oro de un par aprobado en esa terna;
- y si mete el oro en al menos 2 de los pares nombrados, contando solo los pares cuyo control reproduce bloquesPrevios;
- si varias cumplen, se elige la que mete más oros nombrados.
«Mete» y «saca» usan el criterio del embudo congelado: algún bloque oro entre las evidencias.
"""
import hashlib
import json
import runpy
import sys
from pathlib import Path

NOMBRADOS = {'temp-lau-a38-original', 'lit-et-prueba', 'lit-lsc-deposito', 'pre-et-indefinido', 'lit-rgpd-representacion'}
VARIANTES = ('A', 'B', 'AB')


def exigir(condicion, causa):
    if not condicion:
        raise ValueError(causa)


def huella(datos):
    return hashlib.sha256(datos).hexdigest()


def cargar_oro():
    bateria = Path('eval/cases/v1.1.jsonl').read_bytes()
    exigir(huella(bateria) == '7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f', 'v1.1')
    mapa = Path('docs/evidencia/2026-12-12-bloques.py')
    exigir(huella(mapa.read_bytes()) == '1cdb1a28017687b7f132e618b6068c37bd604d03c4ec2262feccceda4a89fe85', 'mapa')
    argumentos = sys.argv
    try:
        sys.argv = [str(mapa)]
        bloques = runpy.run_path(str(mapa))['BLOQUE']
    finally:
        sys.argv = argumentos
    oro = {}
    for linea in bateria.decode('utf8').splitlines():
        c = json.loads(linea)
        pares = {(e['norma_id'], e['articulo']) for e in c['citas_esperadas']}
        oro[c['id']] = {n + '#' + bloques[n + '|' + a] for n, a in pares if n + '|' + a in bloques}
    return oro


def evaluar(filas, oro):
    con_plan = [f for f in filas if not f.get('sinPlan')]
    reproducidas = [f for f in con_plan if f['control']['reproduce']]
    aprobadas_sin_control = sorted((f['caseId'], f['replica']) for f in con_plan
                                   if f['aprobado'] and not f['control']['reproduce']
                                   and oro[f['caseId']] & set(f['bloquesPrevios']))
    variantes = {}
    for v in VARIANTES:
        sacados, metidos, metidos_nombrados = [], [], []
        for f in reproducidas:
            o = oro[f['caseId']]
            antes, despues = o & set(f['bloquesPrevios']), o & set(f['variantes'][v])
            par = (f['caseId'], f['replica'])
            if f['aprobado'] and not antes <= despues:
                sacados.append(par)
            if not antes and despues:
                metidos.append(par)
                if f['caseId'] in NOMBRADOS:
                    metidos_nombrados.append(par)
        cumple = not sacados and len(metidos_nombrados) >= 2
        variantes[v] = dict(cumple=cumple, oros_sacados_de_aprobados=sacados,
                                         oros_metidos=metidos, oros_metidos_nombrados=metidos_nombrados)
    candidatas = [v for v in VARIANTES if variantes[v]['cumple']]
    mejor = max((len(variantes[v]['oros_metidos_nombrados']) for v in candidatas), default=None)
    adoptar = [v for v in candidatas if len(variantes[v]['oros_metidos_nombrados']) == mejor]
    return dict(filas=len(filas), con_plan=len(con_plan), reproducidas=len(reproducidas),
                aprobadas_con_oro_sin_reproducir=aprobadas_sin_control, variantes=variantes, adoptar=adoptar)


if __name__ == '__main__':
    exigir(len(sys.argv) == 2, 'Uso: <salida.json>')
    datos = json.loads(Path(sys.argv[1]).read_text())
    print(json.dumps(dict(lote=datos['lote'], **evaluar(datos['filas'], cargar_oro())), ensure_ascii=False, indent=1))
