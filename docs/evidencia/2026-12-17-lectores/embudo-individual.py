"""Lectura individual de v1.1 desde raíz. python3 -IB con lote y revisión."""
import hashlib
import json
import re
import runpy
import sys
from pathlib import Path

ruta = Path('docs/evidencia/2026-12-16-embudo-replicas.py')
huella = lambda b: hashlib.sha256(b).hexdigest()
if huella(ruta.read_bytes()) != 'acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d':
    raise ValueError('revisar versión del embudo')
canon = runpy.run_path(str(ruta))
exigir = canon['exigir']

def identidad(lote, revision):
    exigir(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-[0-9a-f-]{36}', lote), 'lote')
    exigir(re.fullmatch('[a-f0-9]{40}', revision), 'revisión')

def analizar(r, lote, revision):
    identidad(lote, revision)
    for k in ('replica', 'replicas', 'concurrencia'):
        exigir(type(r[k]) is int and r[k] == 1, k)
    exigir((r['lote'], r['archivo']) == (lote, lote+'-r1.json'), 'identidad')
    exigir(r['revisionGit'] == revision and r['sha256CambiosGit'] == huella(b''), 'revisión')
    exigir(r['bateria'] == 'v1.1' and r['sha256Bateria'] == canon['sha'], 'batería')
    exigir(r['juez'] == 'juez-v3' and not r.get('etapaParcial'), 'instrumento')
    exigir(r['fuente'] == 'boe-vivo', 'fuente')
    exigir(r.get('modeloRedactor', r['modelo']) == 'claude-haiku-5-5' and r['esfuerzoRedactor'] == 'medium', 'modelo')
    exigir(r['verificador'] is True and r['implicacion'] is False, 'configuración')
    exigir(re.fullmatch('[a-f0-9]{64}', r['huellaConfiguracion']), 'huella')
    exigir(canon['indexar'](r['veredictos']).keys() <= canon['indexar'](r['respuestas']).keys(),
           'veredicto sin respuesta')
    fila = canon['contar'](r)
    fila['bloques_y_fechas'] = canon['detalle'](r)
    return fila

def leer(lote, revision):
    identidad(lote, revision)
    carpeta = Path('eval/resultados')
    p = carpeta / (lote+'-r1.json')
    exigir(list(carpeta.glob(lote+'-r*.json')) == [p] and not p.is_symlink() and p.is_file(), 'archivo único')
    datos = p.read_bytes()
    fila = analizar(json.loads(datos), lote, revision)
    return dict(lote=lote, revision=revision, sha256=huella(datos), individual=fila)

if __name__ == '__main__':
    exigir(len(sys.argv)==3, 'Uso desde raíz con lote y SHA completo')
    print(json.dumps(leer(*sys.argv[1:]), ensure_ascii=False, indent=2))
