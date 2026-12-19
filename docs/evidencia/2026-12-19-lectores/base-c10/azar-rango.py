"""Azar de los umbrales de las reglas de la base a concurrencia 10 y de Sonnet (laboratorio, 19/12). Solo lectura, sin API.

Desde la raíz: python3 -IB <este archivo> [--lotes]    (sin argumentos usa los aciertos de los 9 lotes a concurrencia 1 de abajo)

Modelo (el mismo supuesto en las dos reglas, dicho en ellas): los aciertos de una réplica son una normal de desviación típica
sigma alrededor de la media del código, redondeada a entero; las réplicas son independientes. sigma sale de la varianza DENTRO
de cada lote (mismo código), agrupada, sin mirar entre lotes. Dos sigmas, a propósito: la de los 9 lotes (la prudente, incluye
código inestable) y la de los 4 últimos (el código actual). El azar se simula con semilla fija (7), 200 000 veces por celda.

1. Base a 10: probabilidad de que seis réplicas del MISMO instrumento (3 + 3, sin efecto de la concurrencia) no sean `usable`:
   rango de aciertos mayor que 13, o |media a 10 - media a 1| mayor que 6 (cada criterio por separado y los dos juntos), y de que
   no lo sean si la concurrencia desplaza la media delta aciertos (potencia del umbral).
2. Sonnet: probabilidad de que, sin efecto del modelo, el peor de 3 de una terna supere en D o más al peor de 3 de su base
   (aciertos: gana con +8, no concluyente con +4, veto con -6) y, con `--embudo <ruta del embudo v2>`, lo mismo para A = auditoría +
   rechazadas por `emitida` (lo que pierde solo la redacción) con una rebaja de 2 y de 3 en la peor réplica, y la potencia si el modelo
   baja A en k. Se informa también el máximo de A por lote (el techo de lo que un redactor puede ganar).
"""
import glob
import importlib.util
import json
import random
import statistics as st
import sys

LOTES = ('75c99080', 'ea1bea78', '16f93923', 'b64091cb', '05cb1c0f', 'e975eb40', 'eb1d8e3f', '07cd1ca1', '9822d9af')
N = 200_000


def aciertos_de_los_lotes():
    por_lote = {}
    for lote in LOTES:
        filas = []
        for ruta in sorted(glob.glob(f'eval/resultados/*-{lote}-*-r[123].json')):
            r = json.load(open(ruta))
            if r.get('juez') == 'juez-v3' and r.get('concurrencia') == 1 and r.get('bateria') == 'v1.1' and not r.get('etapaParcial'):
                filas.append((r['replica'], r['resumen']['aprobados']))
        assert [k for k, _ in sorted(filas)] == [1, 2, 3], lote
        por_lote[lote] = [a for _, a in sorted(filas)]
    return por_lote


def sigma(lotes):
    return (sum(st.variance(a) for a in lotes) / len(lotes)) ** 0.5


def criterios(rng, sig, delta):
    """(rango > 13, |media a 10 - media a 1| > 6) de una simulación de 3 réplicas a 1 y 3 a 10 desplazadas delta."""
    a = [round(rng.gauss(0, sig)) for _ in range(3)]
    b = [round(rng.gauss(delta, sig)) for _ in range(3)]
    v = a + b
    return max(v) - min(v) > 13, abs(sum(b) - sum(a)) > 18


def a_de_los_lotes(ruta_embudo):
    """A por réplica de los 9 lotes, con el embudo v2 (`causas.auditoria + rechazadas_por.emitida`)."""
    spec = importlib.util.spec_from_file_location('embudo', ruta_embudo)
    emb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(emb)
    por_lote = {}
    for lote in LOTES:
        rep = json.load(open(sorted(glob.glob(f'eval/resultados/*-{lote}-*-r1.json'))[0]))
        datos, _ = emb.leer(rep['lote'], rep['revisionGit'], 1)
        filas = [emb.contar(r) for r in datos]
        por_lote[lote] = [f['causas']['auditoria'] + f['rechazadas_por']['emitida'] for f in filas]
    return por_lote


def rebaja_a(rng, sig, k):
    return max(round(rng.gauss(0, sig)) for _ in range(3)) - max(round(rng.gauss(-k, sig)) for _ in range(3))


def main_a(ruta_embudo):
    por_lote = a_de_los_lotes(ruta_embudo)
    lotes = [por_lote[k] for k in LOTES]
    print('\nA por réplica y lote:', por_lote)
    print('A peor (máximo) por lote:', {k: max(v) for k, v in por_lote.items()})
    for nombre, sub in (('9 lotes', lotes), ('4 últimos', lotes[-4:])):
        sig = sigma(sub)
        print(f'sigma de A ({nombre}) = {sig:.2f}')
        for umbral in (2, 3):
            print(f'  P(la peor réplica de A baja {umbral} o más), según cuánto baje A el modelo:')
            for k in (0, 1, 2, 3, 4):
                rng = random.Random(5)
                p = sum(rebaja_a(rng, sig, k) >= umbral for _ in range(N)) / N
                print(f'    baja {k}: {p:.3f}   [0 = falsa alarma]')


def main():
    por_lote = aciertos_de_los_lotes()
    lotes = [por_lote[k] for k in LOTES]
    print('aciertos por lote:', {k: por_lote[k] for k in LOTES})
    print('rango por lote:', {k: max(a) - min(a) for k, a in por_lote.items()}, ' máximo', max(max(a) - min(a) for a in lotes))
    for nombre, sub in (('9 lotes', lotes), ('4 últimos', lotes[-4:])):
        sig = sigma(sub)
        rng = random.Random(7)
        print(f'\nsigma ({nombre}) = {sig:.2f}')
        print('  base a 10: P(no usable) por rango > 13 | por medias > 6 | por cualquiera, con desplazamiento delta  [delta 0 = falsa alarma; el resto, potencia]')
        for delta in (0, 5, 6, 8, 10, 13, 20):
            xs = [criterios(rng, sig, delta) for _ in range(N)]
            print(f'    delta {delta:>2}: {sum(x[0] for x in xs) / N:.3f} | {sum(x[1] for x in xs) / N:.3f} | {sum(x[0] or x[1] for x in xs) / N:.3f}')
        rng = random.Random(7)
        print('  Sonnet: P(peor de 3 de la terna - peor de 3 de la base >= D | sin efecto)')
        for d in (4, 6, 8, 10, 12):
            c = sum(min(round(rng.gauss(0, sig)) for _ in range(3)) - min(round(rng.gauss(0, sig)) for _ in range(3)) >= d
                    for _ in range(N))
            print(f'    D {d:>2}: {c / N:.3f}')


if __name__ == '__main__':
    main()
    if len(sys.argv) == 3 and sys.argv[1] == '--embudo':
        main_a(sys.argv[2])
