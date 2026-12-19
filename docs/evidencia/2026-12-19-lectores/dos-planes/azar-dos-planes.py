"""Azar de los umbrales de la regla de DOS_PLANES (laboratorio, 19/12). Solo lectura, sin API. Desde la raíz: python3 -IB <este archivo>

Modelo: remuestreo de los residuos por réplica (aciertos, fallos de recuperación R, abstenciones indebidas) DENTRO de cada lote
guardado (mismo código, restada la media del lote y escalada por sqrt(3/2) para corregir la varianza que pierde centrar 3 réplicas),
de los 11 lotes con juez v3 (10 a concurrencia 1 y 7ec9b0c7 a 10). Se conserva la correlación entre las tres cifras de una réplica.
Cada terna simulada toma 3 residuos de la base y 3 de la terna, con un desplazamiento de la terna (`efecto`) que sube los aciertos y baja R
en la misma cifra. Semilla fija (3), 100 000 simulaciones por celda. Es un modelo, no una medición: sirve para fijar umbrales con una
probabilidad de falsa alarma dicha, no para predecir el resultado de la terna.

Imprime: (1) P(integrar), P(repetir), P(no) por efecto, con la regla elegida y con alternativas; (2) la probabilidad de integrar tras
repetir (lote 1 en zona de repetición y lote 2 en integrar); (3) las falsas alarmas de los vetos de suelo e indebidas.
"""
import glob
import importlib.util
import json
import random
import statistics as st
import sys

LOTES = ('75c99080', 'ea1bea78', '16f93923', 'b64091cb', '05cb1c0f', 'e975eb40', 'eb1d8e3f', '07cd1ca1', '9822d9af', '66b31d05', '7ec9b0c7')
N = 100_000
ESCALA = 1.5 ** 0.5


def cargar_embudo(ruta='docs/evidencia/2026-12-19-lectores/dos-planes/embudo-replicas-v3.py'):
    argumentos = sys.argv
    sys.argv = ['x']
    try:
        spec = importlib.util.spec_from_file_location('embudo_v3', ruta)
        emb = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(emb)
    finally:
        sys.argv = argumentos
    return emb


def recuperacion(f):
    return f['causas']['norma'] + f['causas']['articulo'] + f['rechazadas_por']['norma'] + f['rechazadas_por']['articulo']


def puntos(emb):
    por_lote = {}
    for lote in LOTES:
        r0 = json.load(open(sorted(glob.glob(f'eval/resultados/*-{lote}-*-r1.json'))[0]))
        datos, _ = emb.leer(r0['lote'], r0['revisionGit'], r0['concurrencia'])
        filas = [emb.contar(r) for r in datos]
        por_lote[lote] = [(f['aciertos'], recuperacion(f), f['indebidas']) for f in filas]
    return por_lote


def residuos(por_lote, lotes):
    salida = []
    for lote in lotes:
        v = por_lote[lote]
        medias = [sum(x[i] for x in v) / 3 for i in range(3)]
        salida += [tuple((x[i] - medias[i]) * ESCALA for i in range(3)) for x in v]
    return salida


def clases(da, dr, d_integrar, d_repetir):
    if da >= d_integrar[0] and dr >= d_integrar[1]:
        return 'integrar'
    if da >= d_repetir[0] and dr >= d_repetir[1]:
        return 'repetir'
    return 'no'


def terna(rng, res, efecto):
    base = [rng.choice(res) for _ in range(3)]
    cand = [rng.choice(res) for _ in range(3)]
    da = min(round(x[0] + efecto) for x in cand) - min(round(x[0]) for x in base)
    dr = max(round(x[1]) for x in base) - max(round(x[1] - efecto) for x in cand)
    ind = max(round(x[2]) for x in cand) - max(round(x[2]) for x in base)
    return da, dr, ind


def main():
    por_lote = puntos(cargar_embudo())
    print('por lote (aciertos, R, indebidas) por réplica:', json.dumps(por_lote))
    for nombre, lotes in (('11 lotes (la que decide)', LOTES), ('4 últimos (solo informa: 12 residuos subestiman las colas)', LOTES[-4:])):
        res = residuos(por_lote, lotes)
        print(f'\n== {nombre}: sigma aciertos {st.pstdev([x[0] for x in res]):.2f}, R {st.pstdev([x[1] for x in res]):.2f}, '
              f'indebidas {st.pstdev([x[2] for x in res]):.2f}; correlación aciertos-R {st.correlation([x[0] for x in res], [x[1] for x in res]):.2f}')
        for etiqueta, integrar, repetir in (('regla elegida: integrar (6,4), repetir (3,3)', (6, 4), (3, 3)),
                                            ('alternativa descartada: integrar (5,4), repetir (3,3)', (5, 4), (3, 3)),
                                            ('alternativa descartada: integrar (4,3), repetir (3,2)', (4, 3), (3, 2))):
            print(f'  {etiqueta}')
            for efecto in (0, 2, 3, 4.5, 6):
                rng = random.Random(3)
                c = {'integrar': 0, 'repetir': 0, 'no': 0}
                for _ in range(N):
                    da, dr, _ind = terna(rng, res, efecto)
                    c[clases(da, dr, integrar, repetir)] += 1
                p1, pr = c['integrar'] / N, c['repetir'] / N
                print(f'    efecto {efecto:>3}: integrar {p1:.3f}  repetir {pr:.3f}  no {c["no"] / N:.3f}  '
                      f'integra tras repetir (1.er lote repetir y 2.º integrar): {pr * p1:.3f}  total integra {p1 + pr * p1:.3f}')
        rng = random.Random(3)
        suelo = suelo7 = ind5 = ind4 = 0
        for _ in range(N):
            da, dr, ind = terna(rng, res, 0)
            suelo += da <= -5
            suelo7 += da <= -7
            ind5 += ind >= 5
            ind4 += ind >= 4
        print(f'  falsas alarmas sin efecto: suelo (peor réplica pierde >= 5 aciertos) {suelo / N:.3f}, (>= 7, el elegido) {suelo7 / N:.3f}; '
              f'indebidas peor sube >= 5 {ind5 / N:.3f} (>= 4: {ind4 / N:.3f})')


if __name__ == '__main__':
    main()
