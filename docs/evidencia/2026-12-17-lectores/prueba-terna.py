"""Prueba sin red desde raíz. Nunca escribe en eval/resultados del proyecto."""
import json, tempfile, subprocess, sys
from pathlib import Path
raiz=Path.cwd()
lectores=raiz/'docs/evidencia/2026-12-17-lectores'
lector=Path(__file__).resolve().with_name('retiradas-terna.py')
embudo=raiz/'docs/evidencia/2026-12-16-embudo-replicas.py'
lote='2026-12-17T06-16-58.430Z-a77caa3b-42a4-4642-91b9-0662eca04d4c'
sha='72e990ccac2ddda2f497c71362b7edf8f1c8d4d9'
informe=json.loads((raiz/'eval/resultados'/f'{lote}-r1.json').read_bytes())
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    (d/'docs').symlink_to(raiz/'docs')
    out=d/'eval/resultados'
    out.mkdir(parents=True)
    (d/'eval/cases').symlink_to(raiz/'eval/cases')
    def lanzar(script,falla=False):
        p=subprocess.run([sys.executable,'-IB',script,lote,sha],cwd=d,capture_output=True)
        if falla:
            assert p.returncode and b'ValueError' in p.stderr,p.stderr[-300:]
        else:
            assert not p.returncode,p.stderr[-300:]
            return json.loads(p.stdout)
    def poner(i,**cambios):
        f=out/f'{lote}-r{i}.json'
        x=dict(informe,replica=i,replicas=3,archivo=f.name)
        x.update(cambios)
        f.write_text(json.dumps(x))
        return f
    archivos=[poner(i) for i in range(1,4)]
    subprocess.run(['node',lectores/'huella-configuracion.mjs',*archivos],cwd=d,check=True)
    a=lanzar(embudo)
    b=lanzar(lector)
    assert a['sha256']==b['sha256'] and a['peor']==b['peor']==[1,2,3]
    assert a['lote_valido'] and b['lote_valido']
    assert len(a["replicas"])==len(b["replicas"])==3
    for x,y in zip(a['replicas'],b['replicas']):
        assert x['replica']==y['replica'] and x['causas']['auditoria']==y['atribuidas']==8
        assert y['motivos_observados']['cifra_sin_respaldo']==11
    archivos[2].unlink()
    parcial=lanzar(lector)
    assert parcial['ausentes']==[3] and parcial['peor'] is None and not parcial['lote_valido']
    poner(3,replicas=1)
    lanzar(lector,True)
    poner(3,veredictos=[*informe['veredictos'],dict(caseId='ajeno')])
    lanzar(lector,True)
    poner(3,huellaConfiguracion='0'*64)
    lanzar(lector,True)
    poner(3)
    poner(4)
    lanzar(lector,True)
    print('OK terna, empate, corte, declaración, veredicto, huella y réplica extra')
