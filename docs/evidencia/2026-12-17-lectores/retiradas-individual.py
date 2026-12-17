"""Tras comprobar la huella de configuración. Pasar lote y revisión desde raíz."""
from collections import Counter
import json, runpy, sys
from pathlib import Path

base=runpy.run_path(str(Path(__file__).with_name('embudo-individual.py')))
exigir=base['exigir']
C=base['canon']
MOTIVOS=('sin_marcador','ref_inexistente','no_vigente','sin_cita','cita_no_literal','cita_corta','cifra_sin_respaldo','implicacion')
PARADAS=('end_turn','max_tokens','stop_sequence','tool_use','pause_turn','model_context_window_exceeded')

def diagnostico(d):
    if d is None:
        return dict(grupo='ausente',parada='ausente',frases=None,retiradas=None,aprobadas=None,motivos=None)
    exigir(type(d) is dict and type(d.get('redactor')) is dict,'diagnóstico')
    red=d['redactor']
    estado=red.get('estado')
    exigir(estado in ('disponible','indeterminado','no_disponible'),'estado')
    if estado=='disponible':
        exigir('stop_reason' in red,'sin parada')
        valor=red['stop_reason']
        exigir(valor is None or valor in PARADAS,'parada')
        parada='nula' if valor is None else valor
    else:
        exigir('stop_reason' not in red,'parada sin estado')
        parada=estado
    o,n,k,m=(d[c] for c in ('origen','frases','retiradas','motivos'))
    if o=='indeterminado' or (o=='rechazo' and n is k is m is None):
        exigir(n is k is m is None and (o!='indeterminado' or estado==o),'sin recuento')
        return dict(grupo=o,parada=parada,frases=None,retiradas=None,aprobadas=None,motivos=None)
    exigir(o in ('auditoria','rechazo') and type(m) is dict and set(m)==set(MOTIVOS),'origen o motivos')
    exigir(all(type(v) is int and v>=0 for v in (n,k,*m.values())),'contadores')
    exigir(sum(m.values())==k<=n,'recuento')
    # La configuración sellada desactiva implicación en embudo-individual.py.
    exigir(m['implicacion']==0,'implicación desactivada')
    if o=='rechazo':
        return dict(grupo=o,parada=parada,frases=n,retiradas=k,aprobadas=n-k,motivos=m.copy())
    exigir(k==n or 10*k>3*n,'umbral')
    grupo='sin_lineas' if not n else 'ninguna_aprobada' if k==n else 'supera_umbral'
    return dict(grupo=grupo,parada=parada,frases=n,retiradas=k,aprobadas=n-k,motivos=m)

def resumen(r):
    exigir(r['umbral']==0.3,'umbral distinto')
    filas={}
    for i,x in C['indexar'](r['respuestas']).items():
        if x.get('reason')!='auditoria': continue
        etapa=C['paso'](x)[0] if i in C['responden'] else 'canario' if i in C['canarios'] else 'esperada'
        filas[i]=dict(etapa=etapa,**diagnostico(x.get('diagnosticoAuditoria')))
    a=[f for f in filas.values() if f['etapa']=='auditoria']
    exigir(len(a)==C['contar'](r)['causas']['auditoria'],'embudo')
    return dict(total=len(filas),atribuidas=len(a),grupos=Counter(f['grupo'] for f in a),
                paradas=Counter(f['parada'] for f in a),
                motivos_observados=sum((Counter(f['motivos']) for f in a if f['motivos'] is not None and f['grupo']!='rechazo'),Counter()),
                casos=filas)

if __name__=='__main__':
    exigir(len(sys.argv)==3,'Uso con lote y revisión')
    lote,revision=sys.argv[1:]
    entrada=base['leer'](lote,revision)
    b=Path('eval/resultados',lote+'-r1.json').read_bytes()
    exigir(base['huella'](b)==entrada['sha256'],'cambio de informe')
    print(json.dumps(dict(lote=lote,sha256=entrada['sha256'],**resumen(json.loads(b))),indent=2,ensure_ascii=False))
