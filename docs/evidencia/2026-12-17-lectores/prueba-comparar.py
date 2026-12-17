"""Prueba offline desde raíz. Escribe copias sintéticas solo en un directorio temporal."""
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile

raiz = Path.cwd()
script = Path(__file__).with_name('comparar-ternas.py').resolve()
lote = '2026-12-17T06-16-58.430Z-a77caa3b-42a4-4642-91b9-0662eca04d4c'
variante = lote.replace('a77caa3b', 'ffffffff')
base = '72e990ccac2ddda2f497c71362b7edf8f1c8d4d9'
otra = 'd0e7d28a59b2c55ea568c238d75c9dc7761be1e1'
informe = (raiz/'eval/resultados'/f'{lote}-r1.json').read_bytes()
C = runpy.run_path('docs/evidencia/2026-12-16-embudo-replicas.py')
env = dict(os.environ, GIT_DIR=str(raiz/'.git'))
refirmar = """
const fs=require('node:fs'), crypto=require('node:crypto');
for(const p of process.argv.slice(1)){
 const r=JSON.parse(fs.readFileSync(p)), c={};
 for(const k of ['juez','bateria','sha256Bateria','fuente','revisionGit','umbral','modelo',
                 'sha256CambiosGit','esfuerzoRedactor','verificador','implicacion','precios'])c[k]=r[k];
 r.huellaConfiguracion=crypto.createHash('sha256').update(JSON.stringify(c)).digest('hex');
 fs.writeFileSync(p,JSON.stringify(r))
}
"""

with tempfile.TemporaryDirectory() as tmp:
    d = Path(tmp)
    (d/'docs').symlink_to(raiz/'docs')
    out = d/'eval/resultados'
    out.mkdir(parents=True)
    (d/'eval/cases').symlink_to(raiz/'eval/cases')

    def ejecutar(error=False, revision=otra, segundo=variante):
        p = subprocess.run([sys.executable, '-IB', script, lote, base, segundo, revision],
                           cwd=d, capture_output=True, env=env)
        if error:
            assert p.returncode == 2 and not p.stdout, p.stderr[-300:]
        else:
            assert p.returncode == 0, p.stderr[-300:]
            return json.loads(p.stdout)

    def poner(nombre, revision, **kw):
        rutas = []
        for k in (1, 2, 3):
            f = out/f'{nombre}-r{k}.json'
            x = json.loads(informe)
            x.update(replica=k, replicas=3, archivo=f.name, lote=nombre, revisionGit=revision)
            x.update(kw)
            f.write_text(json.dumps(x))
            rutas.append(f)
        subprocess.run(['node', '-e', refirmar, *rutas], check=True)
        return rutas

    poner(lote, base)
    caminos = poner(variante, otra)
    igual = ejecutar()
    assert len(igual['aprobaciones_de_tres']) == 75
    assert igual['ganados'] == igual['perdidos'] == igual['p0_nuevos'] == []
    assert igual['peor']['diferencia'] == 0 and igual['base']['peor'] == [1,2,3]
    assert len(igual['p0_por_caso_en_100']) == 2
    f = caminos[0]
    original = f.read_bytes()
    r = json.loads(original)
    vs = C['indexar'](r['veredictos'])
    ok, mal = [[i for i in sorted(C['responden']) if vs[i]['aprobado'] == a and
                not vs[i].get('abstencion')] for a in (True, False)]
    for i in ok[:2] + mal[:1]:
        vs[i]['aprobado'] = not vs[i]['aprobado']
    r['resumen']['aprobados'] -= 1
    r['resumen']['cobertura'] = r['resumen']['aprobados']/75
    vs[ok[0]]['p0'] = ['afirmo_sin_fundamento']
    r['resumen']['p0'] += 1
    r['veredictos'].reverse()
    f.write_text(json.dumps(r))
    cambio = ejecutar()
    assert cambio['ganados'] == mal[:1] and cambio['perdidos'] == ok[:2]
    assert cambio['p0_nuevos'] == ok[:1] and cambio['variante']['peor'] == [1]
    assert cambio['peor']['diferencia'] == -1
    assert cambio['aprobaciones_de_tres'][mal[0]] == dict(base=0,variante=1,diferencia=1)
    f.unlink()
    ejecutar(True)
    for k, valor in [('huellaConfiguracion','a'*64), ('revisionGit', base),
                     ('juez','otro'), ('sha256Bateria','b'*64), ('erroresPipeline',['x'])]:
        x = json.loads(original)
        x[k] = valor
        f.write_text(json.dumps(x))
        ejecutar(True)
    f.write_bytes(original)
    ejecutar(True, base)
    ejecutar(True, base, lote)
    poner(variante, otra, modelo='otro')
    ejecutar(True)
    poner(variante, otra, juez='otro')
    ejecutar(True)
    anterior = '6f86116de1494cabd408fa7210944a2c07f4bd7f'
    poner(variante, anterior)
    ejecutar(True, anterior)
    print('13 pruebas correctas')
