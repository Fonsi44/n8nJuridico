"""Pruebas de base-c10.py. Desde la raíz del repo: python3 -IB <este archivo>. Sin API ni red.

Dos niveles: (1) la decisión con un embudo y una guarda falsos (todas las ramas y el umbral exacto); (2) la cadena real
(embudo v2 + guarda de concurrencia + huella) sobre lotes SINTÉTICOS hechos copiando un lote guardado (semilla 9822d9af) con
otra concurrencia, que es lo que pide el ensayo en seco: no son una medición. Sin la semilla, el nivel 2 se omite y lo dice.
"""
import glob
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPO = Path.cwd()
SEMILLA = sorted(glob.glob(str(REPO / 'eval/resultados/*-9822d9af-*-r[123].json')))
EMBUDO_V2 = REPO / 'docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py'   # comiteado en 31a736a5
REV = 'c1e7718233c77453bf8a42e334012bbc6d464a0b'


def cargar(nombre, ruta):
    spec = importlib.util.spec_from_file_location(nombre, ruta)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


B = cargar('base_c10', AQUI / 'base-c10.py')
LS = cargar('lote_sintetico', AQUI / 'lote_sintetico.py')


def lanza(f, *args, esperado=SystemExit):
    try:
        f(*args)
    except esperado as e:
        return str(e)
    raise AssertionError('debía fallar con ' + esperado.__name__)


# ---- Nivel 1: decisión con dobles ----------------------------------------------------------------------------------
def fila(k, aciertos, valida=True, errores=0):
    return dict(replica=k, valida=valida, aciertos=aciertos, cobertura=aciertos / 75, indebidas=10, citas=1.0, correctas=100,
                emitidas=100, p0=0, errores=errores, canario=False, sin_veredicto=0, rechazadas=5,
                rechazadas_por={}, causas={})


def informe(lote, k, concurrencia, **extra):
    base = {'lote': lote, 'replica': k, 'concurrencia': concurrencia, 'modelo': 'claude-haiku-5-5', 'juez': 'juez-v3',
            'bateria': 'v1.1', 'sha256Bateria': 'x', 'fuente': 'boe-vivo', 'umbral': 0.3, 'esfuerzoRedactor': 'medium',
            'verificador': True, 'implicacion': False, 'precios': {'entrada': 0.1}}
    base.update(extra)
    return base


class EmbudoFalso:
    def __init__(self, lotes):
        self.lotes = lotes   # lote -> (concurrencia, aciertos, validas, extra)

    def leer(self, lote, revision, n):
        if lote not in self.lotes:
            raise ValueError('lote')
        c, aciertos, validas, extra = self.lotes[lote]
        if c != n:
            raise ValueError('configuración')
        return [informe(lote, k, c, **extra) | {'_a': a, '_v': v} for k, (a, v) in enumerate(zip(aciertos, validas), 1)], []

    def contar(self, r):
        return fila(r['replica'], r['_a'], r['_v'], 0 if r['_v'] else 1)

    def balance(self, filas):
        ok = len(filas) == 3 and all(f['valida'] for f in filas)
        return dict(replicas=filas, peor=None if not ok else [min(filas, key=lambda f: f['aciertos'])['replica']], lote_valido=ok)

    def contraste(self, a, b):
        return {'ganadas': 0, 'perdidas': 0}


class GuardaFalsa:
    def __init__(self, motivos=(), errores=(0, 0, 0), falla=None):
        self.motivos = list(motivos)
        self.errores = list(errores)          # errores técnicos por réplica
        self.falla = falla

    def leer(self, rutas):
        if self.falla:
            raise SystemExit(self.falla)
        lote = Path(rutas[0]).name.rsplit('-r', 1)[0]
        return {lote: {'aplica': True, 'invalida_concurrencia': bool(self.motivos), 'motivos': self.motivos, 'n429': [0, 0, 0],
                       'replicas_con_error_tecnico': [k for k, n in enumerate(self.errores, 1) if n], 'replicas': [
                           {'replica': k, 'errores_tecnicos': n, 'duracion_estimada_s': 9470, 'p95_por_caso_ms': 5000}
                           for k, n in enumerate(self.errores, 1)]}}


LB, LC = 'lote-base', 'lote-c10'


def correr(base=(1, [59, 60, 57], [True] * 3, {}), c10=(10, [58, 59, 60], [True] * 3, {}), guarda=(), codigo=True, errores=(0, 0, 0), falla=None):
    emb = EmbudoFalso({LB: base, LC: c10})
    return B.decidir(emb, GuardaFalsa(guarda, errores, falla), (LB, 'a' * 40), (LC, 'b' * 40), lambda a, b: codigo,
                     lambda lote: [f'eval/resultados/{lote}-r{k}.json' for k in (1, 2, 3)])


def nivel1():
    r = correr()
    assert r['veredicto'] == 'usable' and r['rango_conjunto'] == 3 and r['motivos'] == [], r
    assert r['aciertos_base'] == [59, 60, 57] and r['terna_peor'] == [1] and r['base_peor'] == [3]
    # el umbral exacto: 13 pasa, 14 no (el rango es de las seis réplicas juntas, no de cada lote)
    assert correr(c10=(10, [50, 55, 63], [True] * 3, {}), base=(1, [50, 52, 51], [True] * 3, {}))['veredicto'] == 'usable'
    r = correr(c10=(10, [50, 55, 64], [True] * 3, {}), base=(1, [50, 52, 51], [True] * 3, {}))
    assert r['veredicto'] == 'no_usable' and r['rango_conjunto'] == 14, r
    # el criterio de las medias: |media a 10 - media a 1| > 6 no es usable aunque el rango conjunto (≤ 13) pase
    r = correr(base=(1, [50, 51, 52], [True] * 3, {}), c10=(10, [56, 57, 58], [True] * 3, {}))       # +6 exactos
    assert r['veredicto'] == 'usable' and r['diferencia_medias'] == 6.0, r
    r = correr(base=(1, [50, 51, 52], [True] * 3, {}), c10=(10, [56, 57, 59], [True] * 3, {}))       # +6,33
    assert r['veredicto'] == 'no_usable' and r['rango_conjunto'] == 9 and r['diferencia_medias'] == 6.33, r
    assert any('medias' in m for m in r['motivos']) and not any('rango' in m for m in r['motivos']), r
    r = correr(base=(1, [56, 57, 59], [True] * 3, {}), c10=(10, [50, 51, 52], [True] * 3, {}))       # -6,33: también hacia abajo
    assert r['veredicto'] == 'no_usable' and r['diferencia_medias'] == -6.33, r
    assert correr(base=(1, [56, 57, 58], [True] * 3, {}), c10=(10, [50, 51, 52], [True] * 3, {}))['veredicto'] == 'usable'
    # los dos criterios a la vez dan los dos motivos
    r = correr(base=(1, [60, 61, 60], [True] * 3, {}), c10=(10, [46, 47, 46], [True] * 3, {}))
    assert r['veredicto'] == 'no_usable' and len(r['motivos']) == 2, r
    # rangos pequeños en cada lote pero desplazados entre sí: el conjunto los ve
    r = correr(base=(1, [60, 61, 60], [True] * 3, {}), c10=(10, [46, 47, 46], [True] * 3, {}))
    assert r['veredicto'] == 'no_usable' and r['rango_conjunto'] == 15, r
    # desplazamiento hacia arriba también cuenta (es un instrumento distinto, no una mejora)
    assert correr(base=(1, [46, 47, 46], [True] * 3, {}), c10=(10, [60, 61, 60], [True] * 3, {}))['veredicto'] == 'no_usable'
    # la guarda de concurrencia invalida aunque los aciertos cuadren
    r = correr(guarda=['429 no recuperado en la réplica 2 (1 causas)'])
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'guarda' and 'guarda de concurrencia: 429 no recuperado en la réplica 2 (1 causas)' in r['motivos'], r
    # precedencia fija: la guarda manda aunque el embudo no sepa leer el lote (y aunque además haya otra causa)
    r = correr(guarda=['429 no recuperado en la réplica 1 (1 causas)'], c10=(1, [58, 59, 60], [True] * 3, {}), codigo=False)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'guarda', r
    r = correr(guarda=['429 no recuperado en la réplica 1 (1 causas)'], errores=(0, 1, 0), c10=(10, [58, 59, 60], [True, False, True], {}))
    assert r['causa_invalidez'] == 'guarda', r
    # un error técnico sin que salte la guarda: `un_error` (una repetición a 10), aunque el embudo también lo vea
    r = correr(errores=(0, 1, 0), c10=(10, [58, 59, 60], [True, False, True], {}))
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'un_error' and r['errores_tecnicos_en_total'] == 1, r
    assert r['motivos'] == ['un solo error técnico en total en la terna, sin 429, en la réplica 2'], r
    r = correr(errores=(0, 1, 0), codigo=False)
    assert r['causa_invalidez'] == 'un_error', r
    # «exactamente 1» es en TOTAL: 2 errores repartidos (1 + 1, ninguna réplica pasa del 1 %) ya son `guarda` y la concurrencia se descarta
    r = correr(errores=(1, 0, 1), c10=(10, [58, 59, 60], [False, True, False], {}))
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'guarda' and r['errores_tecnicos_en_total'] == 2, r
    assert any('más de un error técnico en total en la terna (2)' in m for m in r['motivos']), r
    r = correr(errores=(0, 0, 0), c10=(10, [58, 59, 60], [True, True, True], {}))
    assert r['errores_tecnicos_en_total'] == 0 and r['veredicto'] == 'usable', r
    # si la guarda no puede leer el lote (falla cerrado), el lote no es usable aunque el embudo lo lea bien
    r = correr(falla='guarda-concurrencia: faltan réplicas o hay repetidas')
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'otra' and r['motivos'] == [
        'guarda de concurrencia: guarda-concurrencia: faltan réplicas o hay repetidas'], r
    # cualquier otra invalidez
    r = correr(c10=(10, [58, 59, 60], [True, False, True], {}))
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'otra', r
    # una réplica inválida de la terna (p. ej. 1 error técnico) invalida
    r = correr(c10=(10, [58, 59, 60], [True, False, True], {}))
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'otra' and any(m.startswith('embudo: la réplica 2') for m in r['motivos']), r
    # réplicas que faltan en la terna
    r = correr(c10=(10, [58, 59], [True, True], {}))
    assert r['veredicto'] == 'invalida' and any('ausentes' in m for m in r['motivos']), r
    # código distinto
    r = correr(codigo=False)
    assert r['veredicto'] == 'invalida' and r['motivos'][0].startswith('código'), r
    # configuración distinta (precios, o un modelo del redactor presente en una sola)
    r = correr(c10=(10, [58, 59, 60], [True] * 3, {'precios': {'entrada': 2}}))
    assert r['veredicto'] == 'invalida' and 'configuración: precios difiere entre la base y la terna' in r['motivos'], r
    r = correr(c10=(10, [58, 59, 60], [True] * 3, {'modeloRedactor': 'claude-haiku-5-5'}))
    assert r['veredicto'] == 'invalida' and 'configuración: modeloRedactor difiere entre la base y la terna' in r['motivos'], r
    # la terna a otra concurrencia no se lee como terna a 10
    r = correr(c10=(1, [58, 59, 60], [True] * 3, {}))
    assert r['veredicto'] == 'invalida' and 'configuración' in r['motivos'][0], r
    # base inexistente, inválida o igual a la terna: no se puede decidir
    for base in ((1, [59, 60, 57], [True, True, False], {}), (1, [59, 60], [True, True], {})):
        r = correr(base=base)
        assert r['veredicto'] == 'no_lanzar' and r['motivos'][0].startswith('base'), r
    assert B.decidir(EmbudoFalso({LB: (1, [1, 2, 3], [True] * 3, {})}), GuardaFalsa(), (LB, 'a' * 40), (LB, 'b' * 40),
                     lambda a, b: True)['veredicto'] == 'no_lanzar'
    assert B.decidir(EmbudoFalso({}), GuardaFalsa(), (LB, 'a' * 40), (LC, 'b' * 40), lambda a, b: True)['veredicto'] == 'no_lanzar'
    # `antes`
    emb = EmbudoFalso({LB: (1, [59, 60, 57], [True] * 3, {})})
    a = B.antes(emb, (LB, 'a' * 40), 'b' * 40, lambda a, b: True)
    assert a['veredicto'] == 'lanzable' and a['base_aciertos'] == [59, 60, 57] and a['base_peor'] == [3], a
    a = B.antes(emb, (LB, 'a' * 40), 'b' * 40, lambda a, b: False)
    assert a['veredicto'] == 'no_lanzar' and a['motivos'][0].startswith('código'), a
    a = B.antes(EmbudoFalso({LB: (1, [59, 60, 57], [True, False, True], {})}), (LB, 'a' * 40), 'b' * 40, lambda a, b: True)
    assert a['veredicto'] == 'no_lanzar' and a['motivos'][0].startswith('base: el lote no es válido'), a
    assert B.antes(EmbudoFalso({}), (LB, 'a' * 40), 'b' * 40, lambda a, b: True)['veredicto'] == 'no_lanzar'


def nivel1_utilidades():
    # argumentos
    h1, h2 = 'a' * 40, 'b' * 40
    assert B.argumentos(['--antes', 'l', h1, h2]) == ('--antes', ['l', h1, h2], B.RUTA_EMBUDO_V2)
    assert B.argumentos(['--decidir', 'a', h1, 'c', h2, '--embudo-v2', 'x'])[2] == 'x'
    # los SHA deben ser de 40 hex, en las dos órdenes y en las dos posiciones
    for malo in (['--antes', 'l', 'abc123', h2], ['--antes', 'l', h1, 'abc123'], ['--antes', 'l', h1, h2.upper()],
                 ['--antes', 'l', h1, h2 + '0'], ['--decidir', 'a', 'abc123', 'c', h2], ['--decidir', 'a', h1, 'c', 'abc123'],
                 ['--decidir', 'a', '--output=x' + 'a' * 30, 'c', h2]):
        assert 'SHA de 40 hex' in lanza(B.argumentos, malo), malo
    for malo in ([], ['--antes', 'l', h1], ['--decidir', 'a', h1, 'c'], ['--otra', 'a'], ['--antes', 'l', h1, h2, 'd'],
                 ['--antes', 'l', h1, h2, '--embudo-v2']):
        lanza(B.argumentos, malo)
    # mismo_codigo con el git real: dos revisiones de mismo código y dos con código distinto (comprobadas el 19/12)
    completo = lambda rev: subprocess.run(['git', 'rev-parse', rev], capture_output=True, text=True, check=True).stdout.strip()
    assert B.mismo_codigo(completo('f4f768cc'), completo('0b70e596')) is True
    assert B.mismo_codigo(completo('0aed238d'), completo('c1e77182')) is False
    lanza(B.mismo_codigo, 'f4f768cc', completo('0b70e596'))                    # SHA corto: se rechaza
    lanza(B.mismo_codigo, completo('0b70e596'), 'f4f768cc')                    # también el segundo
    lanza(B.mismo_codigo, '--output=/tmp/x', completo('0b70e596'))               # una opción de git: se rechaza
    lanza(B.mismo_codigo, 'f' * 40, completo('0b70e596'))                        # SHA de 40 hex que no existe: git falla cerrado
    # la orden de git: fin de opciones, rutas desde la raíz, y el código de ejecución completo (también package.json y el lock)
    llamadas = []
    original = B.subprocess.run
    B.subprocess.run = lambda orden, **kw: (llamadas.append(orden), original(['true']))[1]
    try:
        assert B.mismo_codigo('a' * 40, 'b' * 40) is True
    finally:
        B.subprocess.run = original
    assert llamadas == [['git', 'diff', '--quiet', '--end-of-options', 'a' * 40, 'b' * 40, '--', ':(top)src', ':(top)tests', ':(top)eval',
                         ':(top,exclude)eval/resultados', ':(top)package.json', ':(top)pnpm-lock.yaml']], llamadas
    # `:(top)` hace que valga desde cualquier directorio del repositorio
    cwd = os.getcwd()
    os.chdir(REPO / 'docs')
    try:
        assert B.mismo_codigo(completo('f4f768cc'), completo('0b70e596')) is True
        assert B.mismo_codigo(completo('0aed238d'), completo('c1e77182')) is False
    finally:
        os.chdir(cwd)
    # hashes fijados
    with tempfile.TemporaryDirectory() as t:
        f = Path(t, 'm.py')
        f.write_text('X = 1\n')
        assert 'hash distinto' in lanza(B.cargar, 'm', str(f), '0' * 64)
        os.symlink(f, Path(t, 'e.py'))
        assert 'archivo regular' in lanza(B.cargar, 'm', str(Path(t, 'e.py')), B.sha(f))
        assert B.cargar('m', str(f), B.sha(f)).X == 1
    assert B.sha(REPO / B.RUTA_GUARDA) == B.SHA_GUARDA
    assert B.sha(EMBUDO_V2) == B.SHA_EMBUDO_V2, 'el embudo v2 cambió: hay que volver a fijar SHA_EMBUDO_V2 (y la regla)'
    assert subprocess.run(['git', 'ls-files', '--error-unmatch', str(EMBUDO_V2.relative_to(REPO))], capture_output=True).returncode == 0   # está comiteado


# ---- Nivel 2: cadena real sobre lotes sintéticos --------------------------------------------------------------------
LOTE_B = '2099-01-01T00-00-00.000Z-bbbbbbbb-0000-4000-8000-0000000000b1'
LOTE_C = '2099-01-01T00-00-00.000Z-cccccccc-0000-4000-8000-0000000000c1'


def leer_json(r, f):
    return json.loads(f)


def nivel2():
    if len(SEMILLA) != 3:
        print('nivel 2 omitido: no hay semilla 9822d9af en eval/resultados')
        return
    emb_ruta = str(EMBUDO_V2)
    guarda = B.cargar('guarda_concurrencia', str(REPO / B.RUTA_GUARDA), B.SHA_GUARDA)
    antes_dir = os.getcwd()

    def lote_c10(t, **kw):
        LS.construir(t, REPO, SEMILLA, LOTE_C, concurrencia=kw.pop('concurrencia', 10), **kw)

    def decidir_en(t, codigo=lambda a, b: True):
        os.chdir(t)
        try:
            emb = B.cargar('embudo_v2_' + os.path.basename(t), emb_ruta, B.SHA_EMBUDO_V2)
            return B.decidir(emb, guarda, (LOTE_B, REV), (LOTE_C, REV), codigo)
        finally:
            os.chdir(antes_dir)

    def raiz():
        t = tempfile.mkdtemp(prefix='base-c10-')
        LS.construir(t, REPO, SEMILLA, LOTE_B)            # la base: la semilla tal cual, a concurrencia 1
        return t

    # (a) un lote a 10 idéntico a la base en lo medido: usable; la guarda lo lee y aplica
    t = raiz()
    lote_c10(t)
    r = decidir_en(t)
    assert r['veredicto'] == 'usable' and r['guarda']['aplica'] and r['guarda']['n429'] == [0, 0, 0], r
    assert r['aciertos_base'] == r['aciertos_terna'] and r['rango_conjunto'] == max(r['aciertos_base']) - min(r['aciertos_base'])
    # el v2 de 19/12 00:32 no da `articulo_en_ambas` entre concurrencias distintas (ni clave de omisión)
    assert all(set(c) == {'ganadas', 'perdidas', 'netas', 'comunes'} for c in r['contrastes_descriptivos'].values()), r['contrastes_descriptivos']
    # el CLI, en un proceso aparte
    os.chdir(t)
    try:
        p = subprocess.run([sys.executable, '-I', '-B', str(AQUI / 'base-c10.py'), '--decidir', LOTE_B, REV, LOTE_C, REV,
                            '--embudo-v2', emb_ruta], capture_output=True, text=True)
    finally:
        os.chdir(antes_dir)
    # en la raíz de ensayo no hay git: el CLI debe fallar cerrado (git diff falla), no decidir
    assert p.returncode != 0 and 'git diff falló' in p.stderr, (p.returncode, p.stderr[-300:])
    # (b) un lote a concurrencia 1 presentado como terna a 10: no es legible a 10
    t = raiz()
    lote_c10(t, concurrencia=1)
    r = decidir_en(t)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'otra' and 'configuración' in r['motivos'][0], r
    # (c) un 429 no recuperado inyectado en una réplica: invalida por la guarda
    def con429(r):
        if r['replica'] == 2:
            r['erroresPipeline'] = [{'sitio': 'planificador', 'estadoHttp': 429}]
    t = raiz()
    lote_c10(t, ajuste=con429)
    r = decidir_en(t)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'guarda' and any('429 no recuperado en la réplica 2' in m for m in r['motivos']), r
    # (d) dos errores técnicos anotados en el resumen de una réplica (2 %): el embudo no cuadra la partición («validez») y no
    #     lee el lote, pero la guarda sí lo lee y manda: causa `guarda`
    def dos_errores(r):
        if r['replica'] == 3:
            r['resumen']['erroresTecnicos'] = 2
    t = raiz()
    lote_c10(t, ajuste=dos_errores)
    r = decidir_en(t)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'guarda', r
    assert 'guarda de concurrencia: más de un 1 % de errores técnicos en la réplica 3 (2 de 100)' in r['motivos'], r
    assert 'c10: no se puede leer (validez)' in r['motivos'], r
    # (d3) dos errores técnicos repartidos (1 + 1; ninguna réplica pasa del 1 %): `guarda`, porque «exactamente 1» es en total
    def repartidos(r):
        if r['replica'] in (1, 3):
            r['resumen']['erroresTecnicos'] = 1
    t = raiz()
    lote_c10(t, ajuste=repartidos)
    r = decidir_en(t)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'guarda' and r['errores_tecnicos_en_total'] == 2 and not r['guarda']['invalida_concurrencia'], r
    # (d2) un solo error técnico (1 %): no salta la guarda, el embudo no lo lee: `un_error`
    def un_error(r):
        if r['replica'] == 2:
            r['resumen']['erroresTecnicos'] = 1
    t = raiz()
    lote_c10(t, ajuste=un_error)
    r = decidir_en(t)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'un_error', r
    assert r['guarda']['replicas_con_error_tecnico'] == [2] and not r['guarda']['invalida_concurrencia'] and r['errores_tecnicos_en_total'] == 1, r
    # (e) un modelo del redactor distinto (Sonnet) en la terna: ni es la misma configuración ni lo lee el embudo
    t = raiz()
    lote_c10(t, modelo_redactor='claude-sonnet-5-5', precios_redactor={'entrada': 2, 'cacheRead': 0.1, 'cacheWrite': 2.5, 'salida': 10})
    r = decidir_en(t)
    assert r['veredicto'] == 'invalida' and r['causa_invalidez'] == 'otra' and 'modelo' in r['motivos'][0], r
    # (f) código distinto
    t = raiz()
    lote_c10(t)
    r = decidir_en(t, codigo=lambda a, b: False)
    assert r['veredicto'] == 'invalida' and r['motivos'][0].startswith('código'), r
    # (g) `antes` sobre la base sintética
    os.chdir(t)
    try:
        emb = B.cargar('embudo_v2_antes', emb_ruta, B.SHA_EMBUDO_V2)
        a = B.antes(emb, (LOTE_B, REV), 'b' * 40, lambda a, b: True)
    finally:
        os.chdir(antes_dir)
    assert a['veredicto'] == 'lanzable' and len(a['base_aciertos']) == 3, a


if __name__ == '__main__':
    nivel1()
    nivel1_utilidades()
    nivel2()
    print('prueba_base_c10: ok')
