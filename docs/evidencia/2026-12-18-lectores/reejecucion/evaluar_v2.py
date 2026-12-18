"""Regla v2 de la reejecución sin API de ARTICULOB (coordinadora y revisora, 18/12/2026, fijada antes de los datos).

Uso desde la raíz del repo: python3 -I <este archivo> <salida.json de reejecutar.ts>

Definiciones:
- Par: (caso, réplica) de la terna reejecutada. Con plan: la fila trae planEfectivo. Reproduce: la variante actual da
  exactamente los bloquesPrevios y sus huellas (control de reejecutar.ts).
- Mete / saca: criterio del embudo congelado, sobre los bloques oro del mapa sellado 2026-12-12-bloques.py.
  - Mete: el par no tenía ningún oro en bloquesPrevios y la variante tiene alguno.
  - Saca (conservador): en un par aprobado que reproduce, la variante pierde CUALQUIER oro que estaba en
    bloquesPrevios, aunque conserve otro.
- Nombrados: los pares de la terna reejecutada, en cualquier réplica, de los casos de NOMBRADOS.
- Pares cambiados: pares que reproducen cuyo conjunto de evidencias de la variante difiere del de bloquesPrevios.
  Un cambio solo de orden no cuenta.

Decisión:
1. Si reproducidas / con_plan < 0,90 (o no hay pares con plan), «no concluyente».
2. Cumple la variante que no saca ningún oro y mete el oro en al menos 2 pares nombrados que reproducen.
3. Entre las que cumplen: más oros nombrados; después, menos pares cambiados; después, B, A y A+B, en ese orden.
4. Si ninguna cumple, «ninguna». Los aprobados con oro que no reproducen se informan aparte y no bloquean.
"""
import hashlib
import json
import runpy
import sys
from pathlib import Path

NOMBRADOS = {'temp-lau-a38-original', 'lit-et-prueba', 'lit-lsc-deposito', 'pre-et-indefinido', 'lit-rgpd-representacion'}
ORDEN = ('B', 'A', 'AB')
MINIMO_REPRODUCIDO = 0.90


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


def medir(variante, reproducidas, oro):
    sacados, metidos, nombrados, cambiados = [], [], [], 0
    for f in reproducidas:
        o, previos, nuevos = oro[f['caseId']], set(f['bloquesPrevios']), set(f['variantes'][variante])
        par = (f['caseId'], f['replica'])
        cambiados += nuevos != previos
        if f['aprobado'] and not (o & previos) <= nuevos:
            sacados.append(par)
        if not o & previos and o & nuevos:
            metidos.append(par)
            if f['caseId'] in NOMBRADOS:
                nombrados.append(par)
    return dict(cumple=not sacados and len(nombrados) >= 2, oros_sacados_de_aprobados=sacados,
                oros_metidos=metidos, oros_metidos_nombrados=nombrados, pares_cambiados=cambiados)


def evaluar(filas, oro):
    con_plan = [f for f in filas if not f.get('sinPlan')]
    reproducidas = [f for f in con_plan if f['control']['reproduce']]
    fraccion = len(reproducidas) / len(con_plan) if con_plan else 0.0
    variantes = {v: medir(v, reproducidas, oro) for v in ORDEN}
    candidatas = sorted((v for v in ORDEN if variantes[v]['cumple']), key=lambda v: (
        -len(variantes[v]['oros_metidos_nombrados']), variantes[v]['pares_cambiados'], ORDEN.index(v)))
    concluyente = fraccion >= MINIMO_REPRODUCIDO
    decision = 'no concluyente' if not concluyente else candidatas[0] if candidatas else 'ninguna'
    aprobadas_sin_reproducir = sorted((f['caseId'], f['replica']) for f in con_plan
                                      if f['aprobado'] and not f['control']['reproduce']
                                      and oro[f['caseId']] & set(f['bloquesPrevios']))
    return dict(filas=len(filas), con_plan=len(con_plan), reproducidas=len(reproducidas),
                fraccion_reproduce=fraccion, concluyente=concluyente, decision=decision,
                aprobadas_con_oro_sin_reproducir=aprobadas_sin_reproducir, variantes=variantes)


if __name__ == '__main__':
    exigir(len(sys.argv) == 2, 'Uso: <salida.json>')
    datos = json.loads(Path(sys.argv[1]).read_text())
    print(json.dumps(dict(lote=datos['lote'], **evaluar(datos['filas'], cargar_oro())), ensure_ascii=False, indent=1))
