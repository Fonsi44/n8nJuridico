"""Desde raíz, python3 -IB comparar-ternas.py loteBase SHA40base loteVariante SHA40variante.
Solo lectura. Diferencias descriptivas por caso, sin emparejar números de réplica.
Código 2 sin contraste ante lotes incompletos, deriva, errores o cambio de instrumento.
"""
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import sys

lectores = Path('docs/evidencia/2026-12-17-lectores')
huellas = lectores / 'huella-configuracion.mjs'
retiradas = lectores / 'retiradas-terna.py'
sha = lambda b: hashlib.sha256(b).hexdigest()


def exigir(ok, motivo):
    if not ok:
        raise ValueError(motivo)


def instrumento(revision):
    # Dependencias de ejecución de judge.ts en la base. Excluye import type.
    rutas = ['eval/judge.ts', 'eval/cases/v1.1.jsonl'] + [
        'src/core/' + x + '.ts' for x in ('audit', 'citas', 'normalize', 'quotes', 'vigencia')]
    def contenido(ruta):
        return subprocess.check_output(['git', '--no-replace-objects', 'cat-file', 'blob',
                                        revision + ':' + ruta], stderr=subprocess.DEVNULL)
    sellos = {ruta: sha(contenido(ruta)) for ruta in rutas}
    exigir(sellos['eval/cases/v1.1.jsonl'] == C['sha'], 'batería de la revisión')
    return sellos


def verificar(fila):
    exigir(type(fila['aprobado']) is bool and type(fila['p0']) is list, 'veredicto')
    exigir(all(isinstance(x, str) and x for x in fila['p0']), 'motivos P0')
    buenas, total = fila['citasCorrectas'], fila['citasEmitidas']
    exigir(type(buenas) is type(total) is int and 0 <= buenas <= total, 'citas')


def leer(lote, revision):
    T['lectura']['base']['identidad'](lote, revision)
    rutas = [Path('eval/resultados', f'{lote}-r{k}.json') for k in (1, 2, 3)]
    exigir(all(p.is_file() and not p.is_symlink() for p in rutas), 'terna incompleta')
    inicial = [sha(p.read_bytes()) for p in rutas]
    subprocess.run(['node', huellas, *rutas], check=True, stdout=subprocess.DEVNULL)
    datos, hashes = C['leer'](lote, revision)
    exigir(inicial == hashes, 'cambio durante la lectura')
    balance = C['balance']([C['contar'](r) for r in datos])
    otro = T['analizar'](lote, revision)
    exigir(otro['sha256'] == hashes and all(otro[k] == balance[k] for k in
           ('peor', 'lote_valido', 'ausentes')), 'discrepancia de lectores')
    exigir(balance['lote_valido'], 'terna inválida')
    indices = []
    for r in datos:
        vs = C['indexar'](r['veredictos'])
        xs = C['indexar'](r['respuestas'])
        exigir(vs.keys() == xs.keys() == C['casos'].keys() and not r.get('deriva'),
               'deriva o caso sin pareja')
        exigir(type(r['resumen']['codigoSalida']) is int and r['resumen']['codigoSalida'] in (0, 1),
               'código de salida')
        for v in vs.values():
            verificar(v)
        indices.append(vs)
    resumen = dict(lote=lote, revision=revision, sha256=hashes, huella=datos[0]['huellaConfiguracion'],
                   peor=balance['peor'], replicas=balance['replicas'])
    campos = ('bateria', 'sha256Bateria', 'fuente', 'juez', 'modelo', 'modeloRedactor',
              'esfuerzoRedactor', 'umbral', 'verificador', 'implicacion', 'precios', 'concurrencia')
    config = {k: datos[0][k] for k in campos if k in datos[0]}
    return resumen, indices, config


def comparar(a, b):
    base, antes, config = a
    variante, despues, otra = b
    exigir(config == otra, 'configuración distinta')
    exigir(base['lote'] != variante['lote'], 'mismo lote')
    sellos = instrumento(base['revision'])
    actual = instrumento(variante['revision'])
    exigir(actual == sellos, 'cambio de juez o batería en ' +
           ', '.join(k for k in actual if actual[k] != sellos[k]))
    casos, p0 = {}, {}
    for i in sorted(C['ordinarios']):
        def incidencias(grupo):
            return {str(k): v[i]['p0'] for k, v in enumerate(grupo, 1) if v[i]['p0']}
        x, y = incidencias(antes), incidencias(despues)
        if x or y:
            p0[i] = dict(base=x, variante=y, diferencia=len(y)-len(x))
        if i in C['responden']:
            u, v = [sum(r[i]['aprobado'] for r in grupo) for grupo in (antes, despues)]
            casos[i] = dict(base=u, variante=v, diferencia=v-u)
    for nombre, lote in [('base', base), ('variante', variante)]:
        for clave, total in [('aciertos', sum(x[nombre] for x in casos.values())),
                             ('p0', sum(len(x[nombre]) for x in p0.values()))]:
            exigir(total == sum(r[clave] for r in lote['replicas']), 'descuadre de ' + clave)
    def minimo(lote):
        return min(r['aciertos'] for r in lote['replicas'])
    delta = minimo(variante) - minimo(base)
    return dict(base=base, variante=variante, configuracion_comun=config, instrumento=sellos,
                peor=dict(base=minimo(base), variante=minimo(variante), diferencia=delta,
                          puntos_porcentuales=100*delta/75),
                aprobaciones_de_tres=casos,
                ganados=[i for i in casos if casos[i]['diferencia'] > 0],
                perdidos=[i for i in casos if casos[i]['diferencia'] < 0],
                p0_por_caso_en_100=p0, p0_nuevos=[i for i in p0 if not p0[i]['base']],
                criterio='Ganado si aumentan las aprobaciones de tres. Perdido si disminuyen. '
                         'Los P0 se desglosan por réplica y motivo. Los casos omitidos de P0 tienen cero. '
                         'Efecto conjunto descriptivo. La fuente viva no garantiza identidad del contenido.')


def ejecutar(args):
    global C, T
    exigir(len(args) == 4, 'se requieren dos pares de lote y revisión completa')
    exigir(sha(huellas.read_bytes()) == 'c9a4fed0f954223caeb7d8298f2ebe96dcb36e3040178ab5feb58d789cee917a'
           and sha(retiradas.read_bytes()) == '36ca84b5483dec39be0e37fb97b5200c155680c7e6521b73d730f8e9dc3a8cf5',
           'versión de lectores')
    T = runpy.run_path(str(retiradas))
    C = T['C']
    return comparar(leer(*args[:2]), leer(*args[2:]))


if __name__ == '__main__':
    try:
        print(json.dumps(ejecutar(sys.argv[1:]), ensure_ascii=False, indent=2, allow_nan=False))
    except (ValueError, KeyError, TypeError, IndexError, OSError, subprocess.SubprocessError) as e:
        print('Sin comparación válida', str(e) if type(e) is ValueError else type(e).__name__, file=sys.stderr)
        sys.exit(2)
