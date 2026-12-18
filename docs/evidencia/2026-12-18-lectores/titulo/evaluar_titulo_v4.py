"""Regla v4 de validación fuera de muestra de F4-NORMATITULO con artículos (coordinadora y revisora, 18/12/2026).

Uso desde la raíz del repo: python3 -I <este archivo> <base1.json> <variante1.json> [<base2.json> <variante2.json> …]
Cada par es una terna (lote). La decisión se toma sobre la unión de todas, con la clave (lote, caso, réplica).
- base: busqueda_v2.ts en un árbol SIN el cambio (el código de la terna); su control reproduce el informe.
- variante: busqueda_v2.ts en el árbol CON el cambio; su «ocho» es la búsqueda con el cupo de 8 de hoy.

v2: decide con oro_llega_a_las_8 (no con norma_del_oro_entra), añade «pendiente» e informa de las consultas.
v3: acepta varias ternas y acumula sobre su unión (P2-1 de la revisora); la reproducción también se mide sobre la unión.
v4 (P2-1 de la revisora, segunda terna): como máximo 2 ternas. Con 2, lo que no sea «adoptar» es «ninguna», salvo una
medición inválida («no concluyente»). Con más de 2, falla cerrado.

Definiciones, solo en pares con oro cuya base reproduce candidatasPipeline y bloquesPrevios:
- La norma del oro entra: no estaba en candidatasPipeline y está en las candidatas de la variante (solo se informa).
- El oro llega a las 8: no había oro en bloquesPrevios y lo hay en los bloques de la variante.
- Saca (conservador): en un par aprobado, la variante pierde CUALQUIER oro que estaba en bloquesPrevios.

Decisión:
1. Si los pares que reproducen / pares con plan < 0,90 (o no hay pares): «no concluyente».
2. Si saca algún oro: «ninguna».
3. «adoptar» si el oro llega a las 8 en al menos 2 pares de al menos 2 casos distintos.
4. Si no, «pendiente»: no saca nada, pero no llega al umbral.

Consultas (en todos los pares, se informa y no decide): eventos «searching» de base y variante comparados por par como
multiconjuntos. «dejadas» las hace la base y no la variante; «nuevas», al revés. «por título»: las dejadas cuyos términos
son exactamente las tituloWords de una búsqueda del plan.
"""
import hashlib
import json
import runpy
import sys
from collections import Counter
from pathlib import Path

MINIMO_REPRODUCIDO = 0.90
MAXIMO_TERNAS = 2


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


def clave(f):
    return (f['lote'], f['caseId'], f['replica'])


def consultas(base, por_clave):
    total_b = total_v = dejadas = nuevas = por_titulo = 0
    pares_titulo = []
    for f in base:
        v = por_clave[clave(f)]
        cb, cv = Counter(f['ocho']['consultas']), Counter(v['ocho']['consultas'])
        total_b, total_v = total_b + sum(cb.values()), total_v + sum(cv.values())
        menos, mas = cb - cv, cv - cb
        dejadas, nuevas = dejadas + sum(menos.values()), nuevas + sum(mas.values())
        titulos = {' '.join(s['tituloWords']) for s in f['searches'] if s['tituloWords']}
        n = sum(k for t, k in menos.items() if t in titulos)
        if n:
            por_titulo += n
            pares_titulo.append(clave(f))
    return dict(base=total_b, variante=total_v, dejadas=dejadas, nuevas=nuevas, por_titulo_dejadas=por_titulo,
                pares_con_consultas_por_titulo_dejadas=pares_titulo)


def unir(ternas):
    """ternas: [{lote, base: filas, variante: filas}]. Devuelve las filas de base y variante con su lote."""
    exigir(ternas, 'ninguna terna')
    exigir(len(ternas) <= MAXIMO_TERNAS, f'más de {MAXIMO_TERNAS} ternas')
    lotes = [t['lote'] for t in ternas]
    exigir(len(set(lotes)) == len(lotes), 'lote repetido')
    base, variante = [], []
    for t in ternas:
        b = [{**f, 'lote': t['lote']} for f in t['base']]
        v = [{**f, 'lote': t['lote']} for f in t['variante']]
        claves_v = [clave(f) for f in v]
        exigir(len(set(claves_v)) == len(claves_v) and set(claves_v) == {clave(f) for f in b},
               f'base y variante de {t["lote"]} no cubren los mismos pares')
        base, variante = base + b, variante + v
    return base, variante


def evaluar(ternas, oro):
    base, variante = unir(ternas)
    por_clave = {clave(f): f for f in variante}
    reproducen = [f for f in base if f['control']['candidatas'] and f['control']['bloques']]
    fraccion = len(reproducen) / len(base) if base else 0.0
    entra, llega, sacados = [], [], []
    for f in reproducen:
        o = oro[f['caseId']]
        if not o:
            continue
        v, par = por_clave[clave(f)]['ocho'], clave(f)
        normas_oro, previos, nuevos = {b.split('#')[0] for b in o}, set(f['bloquesPrevios']), set(v['bloques'])
        if not normas_oro & set(f['candidatasPipeline']) and normas_oro & set(v['candidatas']):
            entra.append(par)
        if not o & previos and o & nuevos:
            llega.append(par)
        if f['aprobado'] and not (o & previos) <= nuevos:
            sacados.append(par)
    if fraccion < MINIMO_REPRODUCIDO:
        decision = 'no concluyente'
    elif sacados:
        decision = 'ninguna'
    elif len(llega) >= 2 and len({c for _, c, _ in llega}) >= 2:
        decision = 'adoptar'
    else:
        decision = 'pendiente' if len(ternas) < MAXIMO_TERNAS else 'ninguna'
    por_lote = {t['lote']: dict(pares=len(t['base']), reproducen=sum(f['control']['candidatas'] and f['control']['bloques']
                                                                     for f in t['base'])) for t in ternas}
    return dict(pares=len(base), reproducen=len(reproducen), fraccion_reproduce=fraccion, decision=decision, por_lote=por_lote,
                norma_del_oro_entra=entra, oro_llega_a_las_8=llega, oros_sacados_de_aprobados=sacados,
                consultas=consultas(base, por_clave))


def leer_ternas(rutas):
    exigir(rutas and len(rutas) % 2 == 0, 'Uso: <base1.json> <variante1.json> [<base2.json> <variante2.json> …]')
    ternas = []
    for ruta_b, ruta_v in zip(rutas[::2], rutas[1::2]):
        b, v = json.loads(Path(ruta_b).read_text()), json.loads(Path(ruta_v).read_text())
        exigir(b['lote'] == v['lote'], f'base y variante de lotes distintos: {b["lote"]} y {v["lote"]}')
        ternas.append(dict(lote=b['lote'], base=b['filas'], variante=v['filas']))
    return ternas


if __name__ == '__main__':
    print(json.dumps(evaluar(leer_ternas(sys.argv[1:]), cargar_oro()), ensure_ascii=False, indent=1))
