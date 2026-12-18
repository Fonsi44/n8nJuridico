"""Pruebas de embudo-replicas-v2.py frente al embudo congelado v1. Solo lectura, sin API ni red.

Desde la raíz del repo: python3 -IB <ruta>/prueba_embudo_v2.py
Ejecuta v1 y v2 como procesos y compara sus salidas. Lee eval/resultados de lotes ya guardados.
"""
import hashlib
import json
import runpy
import subprocess
import sys
from pathlib import Path

V1 = Path('docs/evidencia/2026-12-16-embudo-replicas.py')
V2 = Path(__file__).resolve().with_name('embudo-replicas-v2.py')
assert Path('eval/cases/v1.1.jsonl').is_file(), 'ejecutar desde la raíz del repo'
assert hashlib.sha256(V1.read_bytes()).hexdigest() == 'acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d', 'v1 cambiado'

# Los 10 lotes completos a concurrencia 1 (9 de antes del 18/12 noche y 66b31d05) y su revisión (de eval/resultados, campo revisionGit)
A1 = {
    '2026-12-17T06-55-28.431Z-75c99080-d6e1-497c-9d69-be940db1cdc0': 'd0e7d28a59b2c55ea568c238d75c9dc7761be1e1',
    '2026-12-17T08-17-32.948Z-ea1bea78-a7ba-44c2-8c5b-322f49643ccd': '305d1f25908d93805c1f7ff5eaa08a4d06848e19',
    '2026-12-17T09-53-03.054Z-16f93923-cf9d-4c39-84f2-5b15c365bfd8': '53c77c7ee5c7fb338af9efaffab666d9777b3f63',
    '2026-12-18T08-37-16.596Z-b64091cb-c236-4ac9-a769-278568ba6dd8': '5a370b26efb06295b3ace84f03fd11b2fa20f08f',
    '2026-12-18T09-44-02.518Z-05cb1c0f-c5d7-441b-97e9-7940815ccf2d': '59b66df985e6f5ef473a1e71d7a742a18cca6645',
    '2026-12-18T11-03-45.743Z-e975eb40-ab2e-4a12-ad70-feaff201c9fc': 'cd2ff63a1a9b2d1ba09ef7fb8a04597e131692a1',
    '2026-12-18T16-26-10.572Z-eb1d8e3f-44f1-4bb6-a4cf-d7a54348fe23': '86802f59a84f44fdb15edd038d49d152e4504d2c',
    '2026-12-18T17-09-59.840Z-07cd1ca1-8ec2-490c-86c9-8675f46d0569': '0aed238df4016c6591a8336c60254801270a9a22',
    '2026-12-18T19-58-57.297Z-9822d9af-0c5a-42f9-a0ce-030645bce013': 'c1e7718233c77453bf8a42e334012bbc6d464a0b',
    '2026-12-18T22-25-03.845Z-66b31d05-01c8-4186-bf54-b9eb7f80d4ab': 'f4f768ccb9f59b6b84ceed98e3167b793c9b16a8',
}
# Lote a concurrencia 10 (12/12), revisión 604ce065
L10 = ('2026-12-12T22-43-56.643Z-68040639-093a-4294-96c0-dab639bb6b91', '604ce0657dbc9d101911ebd6b3c7a227292d2dba')
HIST = '--historico'


def correr(script, *args):
    p = subprocess.run([sys.executable, '-IB', str(script), *args], capture_output=True, check=False)
    return p.returncode, p.stdout, p.stderr


def causa(stderr):
    """Última línea del error: «ValueError: <causa>» o «SystemExit»."""
    lineas = stderr.decode().strip().splitlines()
    return lineas[-1] if lineas else ''


def _quitar_detalle(filas):
    return [{k: v for k, v in f.items() if k != 'bloques_y_fechas'} for f in filas]


hechas = []


def prueba(nombre):
    def deco(f):
        f()
        hechas.append(nombre)
        print('ok:', nombre)
        return f
    return deco


@prueba('1. salida idéntica byte a byte a v1 en los 10 lotes a concurrencia 1 (con y sin --concurrencia 1)')
def _():
    for lote, rev in A1.items():
        c1, o1, e1 = correr(V1, lote, rev)
        assert c1 == 0 and e1 == b'' and o1, (lote, c1, causa(e1))
        for extra in ((), ('--concurrencia', '1')):
            c2, o2, e2 = correr(V2, lote, rev, *extra)
            assert (c2, e2) == (0, b''), (lote, extra, causa(e2))
            assert o2 == o1, ('JSON distinto', lote, extra)
            assert json.loads(o2)['concurrencia'] == 1
        # el flag puede ir delante
        c3, o3, e3 = correr(V2, '--concurrencia', '1', lote, rev)
        assert (c3, e3, o3) == (0, b'', o1), (lote, 'flag delante')


@prueba('1b. --historico: idéntico a v1 byte a byte (3195 B, sin articulo_en_ambas)')
def _():
    c1, o1, e1 = correr(V1, HIST)
    c2, o2, e2 = correr(V2, HIST)
    assert (c1, c2, e1, e2) == (0, 0, b'', b''), (c1, c2, causa(e1), causa(e2))
    assert o2 == o1 and len(o1) == 3195 and b'articulo_en_ambas' not in o1


@prueba('2. 68040639 (concurrencia 10): v1 y v2 sin flag abortan por «configuración»; v2 con --concurrencia 10 lo lee')
def _():
    lote, rev = L10
    for script in (V1, V2):
        c, o, e = correr(script, lote, rev)
        assert c != 0 and o == b'' and causa(e) == 'ValueError: configuración', (script.name, c, causa(e))
    c, o, e = correr(V2, lote, rev, '--concurrencia', '10')
    assert (c, e) == (0, b''), causa(e)
    s = json.loads(o)
    assert s['concurrencia'] == 10 and s['lote'] == lote and s['revision'] == rev
    assert len(s['replicas']) == 3 and len(s['sha256']) == 3
    assert s['lote_valido'] in (True, False)
    # el mismo contenido que lee el v1 con n=10 cambiado a mano (contraprueba de nj-auditoria): se compara contra las filas de contar
    E = runpy.run_path(str(V1), run_name='v1')
    datos, _ = E['leer'](lote, rev, 10)
    assert [E['contar'](r) for r in datos] == _quitar_detalle(s['replicas'])


@prueba('3. se pide 10 y el lote va a 1, y al revés: aborta por «configuración»')
def _():
    lote, rev = next(iter(A1.items()))
    c, o, e = correr(V2, lote, rev, '--concurrencia', '10')
    assert c != 0 and o == b'' and causa(e) == 'ValueError: configuración', causa(e)
    l10, r10 = L10
    c, o, e = correr(V2, l10, r10, '--concurrencia', '1')
    assert c != 0 and o == b'' and causa(e) == 'ValueError: configuración', causa(e)
    # una concurrencia que no es ni la del lote ni 1 ni 10
    c, o, e = correr(V2, lote, rev, '--concurrencia', '2')
    assert c != 0 and causa(e) == 'ValueError: configuración', causa(e)


@prueba('3b. argumentos inválidos abortan sin leer nada')
def _():
    lote, rev = next(iter(A1.items()))
    casos = [
        ((lote, rev, '--concurrencia'), 'sin valor'),
        ((lote, rev, '--concurrencia', '0'), 'cero'),
        ((lote, rev, '--concurrencia', '-1'), 'negativa'),
        ((lote, rev, '--concurrencia', '01'), 'cero a la izquierda'),
        ((lote, rev, '--concurrencia', '1.0'), 'decimal'),
        ((lote, rev, '--concurrencia', 'diez'), 'texto'),
        ((lote, rev, '--concurrencia', ' 1'), 'espacio'),
        ((lote, rev, '--concurrencia', '1', '--concurrencia', '1'), 'repetida'),
        ((lote, '--concurrencia', '1'), 'falta la revisión'),
        ((lote, rev, 'sobra', '--concurrencia', '1'), 'argumento de más'),
        ((lote, rev, '--concurrencia=1'), 'forma con igual no admitida'),
        ((HIST, '--concurrencia', '10'), '--historico no admite concurrencia'),
        ((), 'sin argumentos'),
    ]
    for args, que in casos:
        c, o, e = correr(V2, *args)
        assert c != 0 and o == b'', (que, c)
        assert causa(e).startswith('ValueError: '), (que, causa(e))


E2 = runpy.run_path(str(V2), run_name='v2')


@prueba('4. contraste idéntico al de v1: articulo_en_ambas solo con las dos réplicas a concurrencia 1')
def _():
    lote10, rev10 = L10
    E1 = runpy.run_path(str(V1), run_name='v1')
    d10, _h = E2['leer'](lote10, rev10, 10)
    l1, r1 = list(A1.items())[-1]
    d1, _h = E2['leer'](l1, r1, 1)
    assert E2['contraste'](d1[0], d1[1]) == E1['contraste'](d1[0], d1[1])
    assert type(E2['contraste'](d1[0], d1[1])['articulo_en_ambas']) is int
    # 10 y 10, 1 y 10, 10 y 1: sin clave, y exactamente lo que da v1 (sin ninguna clave nueva)
    for a, b in ((d10[0], d10[1]), (d1[0], d10[0]), (d10[0], d1[0])):
        c = E2['contraste'](a, b)
        assert c == E1['contraste'](a, b), c
        assert set(c) == {'ganadas', 'perdidas', 'netas', 'comunes'}, c


print('prueba_embudo_v2: ok (%d pruebas)' % len(hechas))
