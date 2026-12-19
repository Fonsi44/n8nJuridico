"""Pruebas de dos-planes.py, del embudo v3 y de la regla. Desde la raíz del repo: python3 -IB <este archivo>. Sin API ni red.

Nivel 1: la decisión sobre cifras (umbral exacto de cada criterio, todas las ramas de `combinar`, la lista de archivos del candidato y
el P0 sin enmascarar). Nivel 2: la cadena real (embudo v3 + guarda de concurrencia + p0-historial + estables) sobre lotes SINTÉTICOS
hechos copiando el lote base 7ec9b0c7 (informes reales, nada inventado salvo lo que cada prueba dice); y el embudo v3 contra el v2 sobre
los 11 lotes guardados, que debe dar lo mismo cifra a cifra; y un lote con la FORMA de DOS_PLANES (10 candidatas, 12 bloques) que el
v2 no puede leer y el v3 sí. Un lote sintético NO es una medición.
"""
import glob
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPO = Path.cwd()
LECTORES = REPO / 'docs/evidencia/2026-12-19-lectores'
BASE8 = '7ec9b0c7'
SEMILLA = sorted(glob.glob(str(REPO / f'eval/resultados/*-{BASE8}-*-r[123].json')))
LOTE_B = '2026-12-19T00-15-20.084Z-7ec9b0c7-afe1-4716-b851-a31eda6088ea'
REV_B = '2b6435945a917572361a999e47b6ed7a197de2bc'
CAND = '8bcf1c5f6fab20b470729a9b5946076697822695'
SHA_NO_APTA = '53214edb3be4da4d0ac9b8149a0557f5af70958c'
LOTE_C = '2026-12-19T03-30-00.000Z-aaaaaaaa-1111-4222-8333-444444444444'
LOTE_D = '2026-12-19T03-40-00.000Z-bbbbbbbb-1111-4222-8333-444444444444'
ARCHIVOS = ['eval/cli.ts', 'eval/run.ts', 'src/pipeline/run.ts', 'src/server/deps.ts', 'tests/eval/cli.test.ts',
            'tests/eval/run.test.ts', 'tests/pipeline/dos-planes.test.ts', 'tests/server/deps.test.ts']


def cargar(nombre, ruta):
    spec = importlib.util.spec_from_file_location(nombre, ruta)
    m = importlib.util.module_from_spec(spec)
    sys.argv, previo = ['x'], sys.argv
    try:
        spec.loader.exec_module(m)
    finally:
        sys.argv = previo
    return m


D = cargar('dos_planes', AQUI / 'dos-planes.py')
LS = cargar('lote_sintetico', LECTORES / 'base-c10/lote_sintetico.py')


def lanza(f, *args, esperado=SystemExit):
    try:
        f(*args)
    except esperado as e:
        return str(e)
    raise AssertionError('debía fallar con ' + esperado.__name__)


# ---- Nivel 1 ---------------------------------------------------------------------------------------------------------
def fila(k, ac=57, rec=12, ind=11, citas=1.0, malas=0, p0=1, fecha=0, abst=24):
    return dict(replica=k, aciertos=ac, recuperacion=rec, indebidas=ind, citas=citas, correctas=100, emitidas=100 + malas, p0=p0,
                fecha=fecha, abstenciones_correctas=abst)


def terna(**cambios):
    return [fila(k, **cambios) for k in (1, 2, 3)]


def ev(cand_kw, base_kw=None, coste=1.0):
    return D.evaluar_numeros(terna(**(base_kw or {})), cand_kw if isinstance(cand_kw, list) else terna(**cand_kw), 1.0, coste)


def nivel1():
    # umbral exacto de integrar: peor réplica +6 aciertos y -4 de recuperación (la peor es el mínimo y el máximo respectivamente)
    def peor(ac, rec):   # una réplica peor con (ac, rec) y dos mejores
        return [fila(1, ac=ac, rec=rec), fila(2, ac=70, rec=3), fila(3, ac=70, rec=3)]
    assert ev(peor(63, 8))['nivel'] == 'integrar' and ev(peor(63, 8))['vetos'] == []
    assert ev(peor(62, 8))['nivel'] == 'repetir'          # +5 aciertos: no llega a integrar, sí a la zona de repetición
    assert ev(peor(63, 9))['nivel'] == 'repetir'          # -3 de recuperación
    assert ev(peor(60, 9))['nivel'] == 'repetir' and ev(peor(59, 9))['nivel'] == 'no' and ev(peor(60, 10))['nivel'] == 'no'
    # solo cuenta la PEOR réplica: una réplica mala no se compensa con las buenas
    assert ev([fila(1, ac=57), fila(2, ac=80), fila(3, ac=80)] if False else peor(57, 12))['nivel'] == 'no'
    r = ev(peor(63, 8))
    assert r['diferencia_aciertos_peor'] == 6 and r['reduccion_recuperacion_peor'] == 4 and r['aciertos_peor'] == [57, 63]
    # suelo: -7 vetado, -6 no
    assert any(v.startswith('suelo') for v in ev(peor(50, 12))['vetos']) and not any(v.startswith('suelo') for v in ev(peor(51, 12))['vetos'])
    # indebidas: la peor réplica sube 5 o más
    assert any('indebidas' in v for v in ev(dict(ind=16))['vetos']) and not ev(dict(ind=15))['vetos']
    # citas: por réplica 0,99 y como mucho 2 incorrectas en total
    assert any(v.startswith('citas') for v in ev([fila(1, citas=0.9899), fila(2), fila(3)])['vetos'])
    assert not ev([fila(1, malas=1), fila(2, malas=1), fila(3)])['vetos']
    assert any(v.startswith('citas') for v in ev([fila(1, malas=1), fila(2, malas=1), fila(3, malas=1)])['vetos'])
    # P0 por réplica, fecha total, coste
    # P0 (a) suma > base + 6 y (b) máximo > 3; la base real es 1/1/0 (suma 2)
    base_real = [fila(1, p0=1), fila(2, p0=1), fila(3, p0=0)]
    P = lambda c, b=base_real: [v for v in D.evaluar_numeros(b, c, 1.0, 1.0)['vetos'] if v.startswith('P0')]
    assert not P([fila(1, p0=3), fila(2, p0=3), fila(3, p0=2)]) and not P(terna(p0=2))                  # suma 8 = 2 + 6: no veta; el máximo 3 tampoco
    assert P([fila(1, p0=3), fila(2, p0=3), fila(3, p0=3)])                                             # suma 9 > 8
    assert P([fila(1, p0=4), fila(2, p0=0), fila(3, p0=0)])                                             # máximo 4 > 3 con suma baja
    assert not P([fila(1, p0=3), fila(2, p0=0), fila(3, p0=0)])
    cero = [fila(k, p0=0) for k in (1, 2, 3)]
    assert P(terna(p0=3), cero) and not P(terna(p0=2), cero)                                            # base sin P0: suma 9 > 6; suma 6 no
    assert any('fecha' in v for v in ev([fila(1, fecha=2), fila(2, fecha=2), fila(3)])['vetos']) and not ev([fila(1, fecha=3), fila(2), fila(3)])['vetos']
    assert not ev(dict(), coste=1.35)['vetos'] and not ev(dict(), coste=1.35)['decide_propietario'] and not ev(dict(), coste=1.3501)['vetos'] \
        and any('coste' in v for v in ev(dict(), coste=1.3501)['decide_propietario'])
    # abstenciones correctas: ninguna réplica por debajo de 22 y la suma no baja 5 o más
    assert any('abstenciones' in v for v in ev([fila(1, abst=21), fila(2), fila(3)])['vetos'])
    assert not ev([fila(1, abst=22), fila(2, abst=23), fila(3, abst=24)])['vetos']            # suma -4 (72 frente a 72? base 72)
    assert not ev([fila(1, abst=22), fila(2, abst=22), fila(3, abst=23)])['vetos']                           # suma 67 frente a 72: -5
    assert any('abstenciones' in v for v in ev([fila(1, abst=22), fila(2, abst=22), fila(3, abst=22)])['vetos'])   # suma 66: -6
    # combinar: todas las ramas
    cara = {'estado': 'valido', 'nivel': 'integrar', 'vetos': [], 'decide_propietario': ['coste por pregunta: 1.4']}
    assert D.combinar([cara])[0] == 'decide_propietario'
    assert D.combinar([{**cara, 'nivel': 'no'}])[0] == 'no_integrar' and D.combinar([{**cara, 'vetos': ['x']}])[0] == 'no_integrar'
    v = lambda nivel='no', vetos=(): {'estado': 'valido', 'nivel': nivel, 'vetos': list(vetos)}
    inv = lambda causa='otra': {'estado': 'invalida', 'causa': causa}
    assert D.combinar([v('integrar')])[0] == 'integrar' and D.combinar([v('repetir')])[0] == 'repetir' and D.combinar([v('no')])[0] == 'no_integrar'
    assert D.combinar([v('integrar', ['P0 nuevo: x'])])[0] == 'no_integrar'                    # un veto manda sobre integrar
    assert D.combinar([inv('guarda')])[0] == 'repetir' and D.combinar([inv('un_error')])[0] == 'repetir'
    assert D.combinar([v('repetir'), v('integrar')])[0] == 'integrar'
    assert D.combinar([v('repetir'), v('repetir')])[0] == 'no_integrar' and D.combinar([v('repetir'), v('no')])[0] == 'no_integrar'
    assert D.combinar([v('repetir'), v('integrar', ['coste'])])[0] == 'no_integrar'
    assert D.combinar([v('repetir', ['coste']), v('integrar')])[0] == 'no_integrar'            # un veto del primero sigue valiendo
    assert D.combinar([inv(), v('integrar')])[0] == 'integrar'                                 # el inválido no cuenta; el segundo decide
    assert D.combinar([inv(), v('repetir')])[0] == 'no_integrar' and D.combinar([inv(), inv()])[0] == 'no_integrar'
    assert D.combinar([v('repetir'), inv()])[0] == 'no_integrar'
    assert D.combinar([v('no'), v('integrar')])[0] == 'no_integrar'                            # repetir sin zona de repetición no integra
    lanza(D.combinar, [])
    lanza(D.combinar, [v(), v(), v()])
    # estables perdidos: 2 se toleran, 3 vetan (los 38 de la base y los 50 de siempre, por separado)
    assert D.vetos_estables(['a', 'b'], ['c', 'd']) == [] and len(D.vetos_estables(['a', 'b', 'c'], [])) == 1
    assert len(D.vetos_estables([], ['a', 'b', 'c'])) == 1 and len(D.vetos_estables(['a', 'b', 'c'], ['a', 'b', 'c'])) == 2
    # planes caídos: faltan salidas del planificador respecto de las esperadas (2 por pregunta con dosPlanes, 1 sin él)
    def informe_plan(dos, n, disponibles, no_disp=0, replica=1):
        return {'replica': replica, 'respuestas': [None] * n, 'salidasPorSitio': {'planificador': {'tokens': {'disponibles': disponibles, 'noDisponibles': no_disp}}},
                **({'dosPlanes': True} if dos else {})}
    assert D.planes_caidos([informe_plan(True, 105, 210), informe_plan(True, 105, 209), informe_plan(True, 105, 205, 3)]) == [0, 1, 2]
    assert D.planes_caidos([informe_plan(False, 105, 105), informe_plan(False, 105, 106), informe_plan(False, 105, 104)]) == [0, 0, 1]
    # abstenciones por hecho, aparte de las indebidas: las de casos `sin-*` no cuentan; las de respondibles sí, y en los que la base aprueba vetan
    h = lambda caso, texto=D.HECHO_PREFIJO + ' x', kind='abstention': {'caseId': caso, 'kind': kind, 'text': texto}
    datos = [{'replica': 1, 'respuestas': [h('sin-a'), h('resp-1'), h('resp-2', 'otra'), h('resp-3', kind='answer')]},
             {'replica': 2, 'respuestas': [h('sin-a'), h('resp-1'), h('resp-4')]}]
    hh = D.abstenciones_hecho(datos, {'resp-1', 'resp-2', 'resp-3', 'resp-4'}, {'resp-1', 'resp-9'})
    assert hh['por_replica'] == [{'replica': 1, 'total': 2, 'en_respondibles': 1}, {'replica': 2, 'total': 3, 'en_respondibles': 2}], hh
    assert hh['en_respondibles_total'] == 3 and hh['en_base_aprobados'] == ['resp-1'] and len(D.vetos_hecho(hh)) == 1
    assert D.vetos_hecho({'en_base_aprobados': [], 'en_respondibles_total': 3}) == [] and len(D.vetos_hecho({'en_base_aprobados': [], 'en_respondibles_total': 4})) == 1
    # lista de archivos del candidato y prohibidos, aunque estén en la lista
    assert D.fuera_de_lista(['a', 'b'], {'a', 'b'}) == [] and D.fuera_de_lista(['a', 'c'], {'a'}) == ['c']
    assert D.fuera_de_lista(['eval/judge.ts', 'src/core/x.ts', 'eval/cases/v1.1.jsonl', 'eval/PRERREGISTRO.md'],
                            {'eval/judge.ts', 'src/core/x.ts', 'eval/cases/v1.1.jsonl', 'eval/PRERREGISTRO.md'}) == \
        ['eval/PRERREGISTRO.md', 'eval/cases/v1.1.jsonl', 'eval/judge.ts', 'src/core/x.ts']
    # argumentos
    a = D.argumentos(['--antes', LOTE_B, REV_B, 'b' * 40, '--archivos', 'src/pipeline/run.ts,x'])
    assert a[0] == '--antes' and a[2] == 'b' * 40 and a[5] == {'src/pipeline/run.ts', 'x'}
    for malo in (['--antes', LOTE_B, REV_B, 'b' * 40],                                              # sin --archivos
                 ['--antes', LOTE_B, REV_B, 'b' * 40, '--archivos', 'x'],                          # sin src/pipeline/run.ts
                 ['--antes', LOTE_B, REV_B, 'b' * 40, '--archivos', 'src/pipeline/run.ts,eval/judge.ts'],
                 ['--antes', LOTE_B, REV_B, 'abc', '--archivos', 'src/pipeline/run.ts'],
                 ['--antes', LOTE_B, REV_B, 'b' * 40, '--archivos', 'src/pipeline/run.ts', '--ensayo'],
                 ['--decidir', LOTE_B, REV_B, LOTE_C, REV_B, LOTE_D, REV_B, '--archivos', 'src/pipeline/run.ts', 'sobra'],
                 ['--decidir', 'lote', REV_B, LOTE_C, REV_B, '--archivos', 'src/pipeline/run.ts'],
                 ['--archivos', 'src/pipeline/run.ts', '--archivos', 'src/pipeline/run.ts', '--decidir']):
        lanza(D.argumentos, malo)
    # `--antes` con diff doble y lista: fuera de lista, lista con archivo que no cambia, y el archivo obligado ausente
    emb_falso = type('E', (), {})()
    emb_falso.leer = lambda *a: (_ for _ in ()).throw(ValueError('ruta'))
    r = D.antes(emb_falso, (LOTE_B, REV_B), CAND, frozenset({'src/pipeline/run.ts', 'x'}), lambda a, b: ['src/pipeline/run.ts', 'y'])
    assert r['veredicto'] == 'no_lanzar' and any('del candidato: y' in m for m in r['motivos']) and any('no cambia: x' in m for m in r['motivos'])
    r = D.antes(emb_falso, (LOTE_B, REV_B), CAND, frozenset({'src/pipeline/run.ts'}), lambda a, b: [])
    assert any('no cambia src/pipeline/run.ts' in m for m in r['motivos'])
    # P1: el candidato exacto; 53214edb (NO APTA) toca los mismos archivos y debe dar no_lanzar
    mismos = lambda a, b: list(ARCHIVOS)
    r = D.antes(emb_falso, (LOTE_B, REV_B), CAND, frozenset(ARCHIVOS), mismos)
    assert not any(m.startswith('candidato') for m in r['motivos'])
    for malo in (SHA_NO_APTA, 'b' * 40, REV_B):
        r = D.antes(emb_falso, (LOTE_B, REV_B), malo, frozenset(ARCHIVOS), mismos)
        assert r['veredicto'] == 'no_lanzar' and any(m.startswith('candidato') for m in r['motivos']), r
    # P0 sin enmascarar: el historial que se usa es el que devuelve p0-historial para los informes de TODOS los lanzamientos
    raiz = Path(tempfile.mkdtemp(prefix='p0-'))
    inf = {}
    for lote, casos in ((LOTE_C, {1: ['caso-nuevo', 'viejo'], 2: ['caso-nuevo'], 3: []}), (LOTE_D, {1: ['otro'], 2: ['otro'], 3: ['otro']})):
        inf[lote] = []
        for k, cs in casos.items():
            ruta = raiz / f'{lote}-r{k}.json'
            ruta.write_text(json.dumps({'veredictos': [{'caseId': c, 'p0': ['x']} for c in cs] + [{'caseId': 'limpio', 'p0': []}]}))
            inf[lote].append(str(ruta))
    llamadas = []

    def falso(cmd, **kw):
        llamadas.append(cmd[3:])
        return type('R', (), {'returncode': 0, 'stdout': json.dumps({'p0_historial_de_los_casos_de_la_terna': {'viejo': 5}}), 'stderr': ''})()
    r = D.p0_de_la_terna([(LOTE_C, inf[LOTE_C]), (LOTE_D, inf[LOTE_D])], ejecutar=falso)
    assert len(llamadas) == 1 and len(llamadas[0]) == 6                                  # una sola llamada con los seis informes
    assert r[LOTE_C]['p0_nuevo'] == ['caso-nuevo'] and r[LOTE_D]['p0_nuevo'] == ['otro']   # `viejo` tiene P0 en el historial: no es nuevo
    shutil.rmtree(raiz)


# ---- Nivel 2 ---------------------------------------------------------------------------------------------------------
def nivel2():
    assert len(SEMILLA) == 3, 'falta el lote base 7ec9b0c7 en eval/resultados'
    guarda = cargar('guarda', REPO / D.RUTA_GUARDA)
    assert D.sha(REPO / D.RUTA_GUARDA) == D.SHA_GUARDA
    v3 = cargar('v3', REPO / D.RUTA_EMBUDO)
    v2 = cargar('v2', LECTORES / 'embudo-v2/embudo-replicas-v2.py')
    lista50 = D.estables50()
    antes_dir = os.getcwd()
    assert D.sha(REPO / D.RUTA_EMBUDO) == D.SHA_EMBUDO
    # (0) el v3 con los topes de la base da, cifra a cifra, lo mismo que el v2 en los 11 lotes guardados
    for lote in ('75c99080', 'ea1bea78', '16f93923', 'b64091cb', '05cb1c0f', 'e975eb40', 'eb1d8e3f', '07cd1ca1', '9822d9af', '66b31d05', BASE8):
        r0 = json.load(open(sorted(glob.glob(f'eval/resultados/*-{lote}-*-r1.json'))[0]))
        d2, _ = v2.leer(r0['lote'], r0['revisionGit'], r0['concurrencia'])
        d3, _ = v3.leer(r0['lote'], r0['revisionGit'], r0['concurrencia'])
        assert [v2.contar(x) for x in d2] == [v3.contar(x) for x in d3] == [v3.contar(x, 5, 8) for x in d3], lote
        assert [v2.detalle(x) for x in d2] == [v3.detalle(x) for x in d3], lote
        # con los topes de DOS_PLANES las cifras de causas no cambian (solo la subclasificación del artículo)
        assert [v3.contar(x, 10, 12)['causas'] for x in d3] == [v2.contar(x)['causas'] for x in d2], lote

    def base_en(t):
        for ruta in SEMILLA:
            shutil.copy(ruta, Path(t) / 'eval/resultados' / Path(ruta).name)

    def raiz():
        t = tempfile.mkdtemp(prefix='dos-planes-')
        LS.preparar_raiz(t, REPO)
        os.symlink(LECTORES, Path(t) / 'docs/evidencia/2026-12-19-lectores')
        base_en(t)
        return t

    def lote(t, nuevo=LOTE_C, dos=True, ajuste=None):
        def aj(r):
            r['revisionGit'] = CAND
            if dos:
                for x in r['respuestas']:
                    x['planSecundario'] = {'plan': None, 'usado': False}
                r['dosPlanes'] = True
                # forma de un lote encendido: dos salidas del planificador por pregunta (en la base, una)
                r['salidasPorSitio']['planificador']['tokens']['disponibles'] = 2 * len(r['respuestas'])
            if ajuste:
                ajuste(r)
        LS.construir(t, REPO, SEMILLA, nuevo, ajuste=aj)

    diff_ok = lambda a, b: list(ARCHIVOS)

    def decidir_en(t, cands, ensayo=False, diferentes=diff_ok):
        os.chdir(t)
        try:
            emb = cargar('v3_' + os.path.basename(t), Path(t) / D.RUTA_EMBUDO)
            return D.decidir(emb, guarda, lista50, (LOTE_B, REV_B), cands, frozenset(ARCHIVOS), ensayo, diferentes)
        finally:
            os.chdir(antes_dir)

    # (a) un lote encendido idéntico a la base en lo medido: válido, sin vetos, nivel `no` => no_integrar
    t = raiz()
    lote(t)
    r = decidir_en(t, [(LOTE_C, CAND)])
    x = r['lanzamientos'][0]
    assert r['veredicto'] == 'no_integrar' and x['estado'] == 'valido' and x['vetos'] == [] and x['nivel'] == 'no', r
    assert x['diferencia_aciertos_peor'] == 0 and x['reduccion_recuperacion_peor'] == 0 and x['coste_ratio'] == 1.0, x
    assert x['abstenciones_hecho']['en_respondibles_total'] == 0 and [h['total'] for h in x['abstenciones_hecho']['por_replica']] == [1, 1, 1], x   # sin-lsc-firma
    assert x['planes_caidos'] == [0, 0, 0] and x['plan_secundario'][0]['con_plan'] == x['preguntas'][1] // 3, x
    assert x['estables38_perdidos'] == [] and x['p0_nuevo'] == [] and x['abstenciones_correctas'] == [[24, 24, 25], [24, 24, 25]], x
    assert decidir_en(t, [(LOTE_C, CAND), (LOTE_C, CAND)])['veredicto'] == 'no_lanzar'          # los dos lanzamientos no pueden ser el mismo lote
    # (a2) el mismo lote como base y como terna sin --ensayo: no_lanzar; con --ensayo se lee con los topes de la base y sin dosPlanes
    assert decidir_en(t, [(LOTE_B, REV_B)])['veredicto'] == 'no_lanzar'
    r = decidir_en(t, [(LOTE_B, REV_B)], ensayo=True)
    assert r['veredicto'] == 'no_integrar' and r['ensayo'] is True and r['lanzamientos'][0]['vetos'] == [], r
    # (a3) P1: el lote consta con 53214edb (mismos 8 archivos) => no_lanzar, aunque el lote sea bueno
    r = decidir_en(t, [(LOTE_C, SHA_NO_APTA)])
    assert r['veredicto'] == 'no_lanzar' and 'candidato' in r['motivos'][0], r
    # (a4) P1: lote dosPlanes con 0 respuestas con planSecundario => inválido, nunca integrar
    t4 = raiz()
    lote(t4, ajuste=lambda r: [x.pop('planSecundario') for x in r['respuestas']])
    r = decidir_en(t4, [(LOTE_C, CAND)])
    assert r['veredicto'] == 'repetir' and r['lanzamientos'][0]['estado'] == 'invalida' and 'planSecundario' in r['lanzamientos'][0]['motivos'][0], r
    # (a5) P2-2: un P0 en 2 réplicas de un caso sin historial vetan por «P0 nuevo» (mata `if p0['p0_nuevo']:` -> `if False:`)
    def p0_nuevo(r):
        if r['replica'] in (1, 2):
            next(v for v in r['veredictos'] if v['caseId'] == 'lit-lgt-cuota')['p0'] = ['afirmo_sin_fundamento']
            r['resumen']['p0'] += 1
    t5 = raiz()
    lote(t5, ajuste=p0_nuevo)
    r = decidir_en(t5, [(LOTE_C, CAND)])
    x = r['lanzamientos'][0]
    assert x['estado'] == 'valido' and x['p0_nuevo'] == ['lit-lgt-cuota'] and any(v.startswith('P0 nuevo: lit-lgt-cuota') for v in x['vetos']), r
    # (a7) contraejemplo de nj-calidad: `sin-lsc-firma` (sin P0 en la base) con P0 en 3 de 3 réplicas => veto (d); en 2 de 3, (d) no actúa
    def p0_caso(n, caso='sin-lsc-firma'):
        def aj(r):
            if r['replica'] <= n:
                next(v for v in r['veredictos'] if v['caseId'] == caso)['p0'] = ['afirmo_sin_fundamento']
                r['resumen']['p0'] += 1
        return aj
    t7 = raiz()
    lote(t7, ajuste=p0_caso(3))
    x = decidir_en(t7, [(LOTE_C, CAND)])['lanzamientos'][0]
    assert x['estado'] == 'valido' and x['p0_caso_sin_base'] == ['sin-lsc-firma'] and any(v.startswith('P0 en 3 de 3') for v in x['vetos']), x
    lote(t7, LOTE_D, ajuste=p0_caso(2))
    x = decidir_en(t7, [(LOTE_D, CAND)])['lanzamientos'][0]
    assert x['p0_caso_sin_base'] == [] and not any(v.startswith('P0 en 3 de 3') for v in x['vetos']), x
    # (a6) P3: dos errores técnicos en total (1+1) => lote inválido por el embudo (`valida = not errores`, embudo-replicas-v3.py:185), no por la guarda
    def dos_errores(r):
        r['resumen']['erroresTecnicos'] = 1 if r['replica'] in (1, 2) else 0
    t6 = raiz()
    lote(t6, ajuste=dos_errores)
    r = decidir_en(t6, [(LOTE_C, CAND)])
    assert r['lanzamientos'][0]['estado'] == 'invalida' and r['veredicto'] == 'repetir', r
    # (b) sin dosPlanes en el informe: no es la terna medida => inválida (repetir)
    t = raiz()
    lote(t, dos=False)
    r = decidir_en(t, [(LOTE_C, CAND)])
    assert r['veredicto'] == 'repetir' and r['lanzamientos'][0]['causa'] == 'otra' and 'dosPlanes' in r['lanzamientos'][0]['motivos'][0], r
    # (c) archivos fuera de la lista del candidato (o prohibidos)
    t = raiz()
    lote(t)
    r = decidir_en(t, [(LOTE_C, CAND)], diferentes=lambda a, b: ARCHIVOS + ['src/core/x.ts'])
    assert r['lanzamientos'][0]['causa'] == 'otra' and 'src/core/x.ts' in r['lanzamientos'][0]['motivos'][0], r
    # (d) 429 / errores técnicos: guarda, un_error; con dos lanzamientos inválidos, no_integrar
    def con429(r):
        if r['replica'] == 2:
            r['erroresPipeline'] = [{'sitio': 'planificador', 'estadoHttp': 429}]

    def un_error(r):
        if r['replica'] == 2:
            r['resumen']['erroresTecnicos'] = 1
    t = raiz()
    lote(t, ajuste=con429)
    r = decidir_en(t, [(LOTE_C, CAND)])
    assert r['veredicto'] == 'repetir' and r['lanzamientos'][0]['causa'] == 'guarda', r
    lote(t, LOTE_D, ajuste=un_error)
    r = decidir_en(t, [(LOTE_C, CAND), (LOTE_D, CAND)])
    assert r['veredicto'] == 'no_integrar' and r['lanzamientos'][1]['causa'] == 'un_error', r
    r = decidir_en(t, [(LOTE_D, CAND)])
    assert r['veredicto'] == 'repetir' and r['lanzamientos'][0]['causa'] == 'un_error', r
    # (d4) un plan caído por API sin rastro en el resultado: 1 => un_error; 2 => guarda
    def cae(n):
        def aj(r):
            if r['replica'] == 2:
                r['salidasPorSitio']['planificador']['tokens']['disponibles'] -= n
        return aj
    t = raiz()
    lote(t, ajuste=cae(1))
    r = decidir_en(t, [(LOTE_C, CAND)])
    assert r['veredicto'] == 'repetir' and r['lanzamientos'][0]['causa'] == 'un_error' and r['lanzamientos'][0]['planes_caidos'] == [0, 1, 0], r
    lote(t, LOTE_D, ajuste=cae(2))
    r = decidir_en(t, [(LOTE_D, CAND)])
    assert r['veredicto'] == 'repetir' and r['lanzamientos'][0]['causa'] == 'guarda', r
    r = decidir_en(t, [(LOTE_C, CAND), (LOTE_D, CAND)])
    assert r['veredicto'] == 'no_integrar', r
    # (e) un lote con la FORMA de DOS_PLANES: 10 candidatas y 12 bloques en un par no aprobado por el artículo. El v2 y el v3 con
    #     los topes de la base no lo leen; el v3 con los topes de DOS_PLANES sí, con las mismas causas que la base.
    os.chdir(REPO)
    d_base, _ = v3.leer(LOTE_B, REV_B, 10)
    elegido = None
    for x in d_base[0]['respuestas']:
        v = next(v for v in d_base[0]['veredictos'] if v['caseId'] == x['caseId'])
        if (x['caseId'] in v3.responden and not v['aprobado'] and v.get('abstencion') not in v3.tecnicas and v3.paso(x)[0] == 'articulo'
                and len(x['candidatasPipeline']) + 5 > 5 and len(x['bloquesPrevios']) + min(5, 12 - len(x['bloquesPrevios'])) >= 9):
            elegido = x['caseId']
            break
    assert elegido, 'no hay un par del artículo en la réplica 1 de la base que admita 9 a 12 bloques y más de 5 candidatas'

    def doce_bloques(r):
        if r['replica'] != 1:
            return
        x = next(x for x in r['respuestas'] if x['caseId'] == elegido)
        extra = [f'BOE-A-0000-{k:04d}' for k in range(5)]
        con_bloque = extra[:12 - len(x['bloquesPrevios'])]
        x['candidatasPipeline'] = x['candidatasPipeline'] + extra
        if x['kind'] == 'abstention':
            x['candidatas'] = list(x['candidatasPipeline'])
        x['bloquesPrevios'] = x['bloquesPrevios'] + [e + '#x1' for e in con_bloque]
        x.pop('versionesPrevias', None)
        assert 9 <= len(x['bloquesPrevios']) <= 12 and len(x['candidatasPipeline']) > 5
    t = raiz()
    lote(t, ajuste=doce_bloques)
    os.chdir(t)
    try:
        d_c, _ = v3.leer(LOTE_C, CAND, 10)
        for emb_malo, args in ((v2, ()), (v3, ()), (v3, (5, 8))):
            lanza(lambda: [emb_malo.contar(x, *args) for x in d_c], esperado=ValueError)
        filas = [v3.contar(x, 10, 12) for x in d_c]
        assert [f['causas'] for f in filas] == [v2.contar(x)['causas'] for x in d_base] and [f['aciertos'] for f in filas] == [59, 64, 57]
        assert v3.detalle(d_c[0], 12) is None or True                                         # sin `versionesPrevias`: no aborta
        r = decidir_en(t, [(LOTE_C, CAND)])
    finally:
        os.chdir(antes_dir)
    assert r['lanzamientos'][0]['estado'] == 'valido' and r['veredicto'] == 'no_integrar' and r['lanzamientos'][0]['vetos'] == [], r
    # y con los topes de la base (--ensayo) el mismo lote es inválido: el ensayo no puede leer un lote encendido
    r = decidir_en(t, [(LOTE_C, CAND)], ensayo=True)
    assert r['lanzamientos'][0]['estado'] == 'invalida' and 'no se puede leer' in r['lanzamientos'][0]['motivos'][0], r
    # (f) la CLI, en un proceso aparte, sobre una raíz sin git: falla cerrado
    t = raiz()
    lote(t)
    os.chdir(t)
    try:
        p = subprocess.run([sys.executable, '-I', '-B', str(AQUI / 'dos-planes.py'), '--antes', LOTE_B, REV_B, CAND, '--archivos', ','.join(ARCHIVOS)],
                           capture_output=True, text=True)
    finally:
        os.chdir(antes_dir)
    assert p.returncode != 0, p.stdout[-300:]


if __name__ == '__main__':
    nivel1()
    nivel2()
    print('prueba_dos_planes: ok')
