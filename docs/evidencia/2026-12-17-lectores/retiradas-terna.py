"""Tras huella-configuracion.mjs y el embudo de réplicas. Desde raíz con lote y SHA."""
import hashlib, json, runpy, sys
from pathlib import Path

carpeta=Path('docs/evidencia/2026-12-17-lectores')
for nombre,sello in (
    ('embudo-individual.py','942cb31071aadbe35a30197bbf34b06db1f14206d28930ae0b31c9ba17b052f1'),
    ('retiradas-individual.py','3608b157bd644508d2542f98ad26104fe4168ec88fa121c9b7d8a963dc28052d')):
    if hashlib.sha256((carpeta/nombre).read_bytes()).hexdigest()!=sello:
        raise ValueError('revisar versión de '+nombre)
lectura=runpy.run_path(str(carpeta/'retiradas-individual.py'))
C=lectura['C']
exigir=C['exigir']

def analizar(lote,revision):
    lectura['base']['identidad'](lote,revision)
    archivos=list(Path('eval/resultados').glob(lote+'-r*.json'))
    permitidos={lote+f'-r{i}.json' for i in (1,2,3)}
    exigir(all(p.name in permitidos and not p.is_symlink() and p.is_file() for p in archivos),'archivos')
    datos,hashes=C['leer'](lote,revision)
    exigir(len(datos)==len(archivos),'archivos cambiados')
    filas=[]
    for r in datos:
        exigir(all(type(r[k]) is int for k in ('replica','replicas','concurrencia')),'enteros')
        exigir(r['verificador'] is True and r['implicacion'] is False,'configuración')
        exigir(C['indexar'](r['veredictos']).keys() <= C['indexar'](r['respuestas']).keys(),
               'veredicto sin respuesta')
        filas.append(C['contar'](r))
    salida=C['balance'](filas)
    salida.update(lote=lote,revision=revision,sha256=hashes)
    salida['replicas']=[dict(replica=f['replica'],valida=f['valida'],**lectura['resumen'](r))
                        for f,r in zip(filas,datos)]
    return salida

if __name__=='__main__':
    exigir(len(sys.argv)==3,'Uso con lote y revisión')
    print(json.dumps(analizar(*sys.argv[1:]),indent=2,ensure_ascii=False))
