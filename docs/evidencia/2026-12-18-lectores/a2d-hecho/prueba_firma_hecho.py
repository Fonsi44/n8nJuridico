"""Pruebas de firma-hecho.py, sin API ni red. Desde la raíz del repo: python3 -IB <este archivo>.
Dobles construidos sobre el informe guardado de 07cd1ca1 (tracked): se cambia una sola condición cada vez."""
import copy
import glob
import json
import runpy
from pathlib import Path

F = runpy.run_path('docs/evidencia/2026-12-18-lectores/a2d-hecho/firma-hecho.py')
fila, terna, clasificar, leer, PREFIJO = (F[k] for k in ('fila', 'terna', 'clasificar', 'leer', 'PREFIJO'))
PROPIOS = ('sin-et-acta', 'sin-lsc-firma')
rutas = sorted(glob.glob('eval/resultados/*-07cd1ca1-*-r[123].json'))
assert len(rutas) == 3
R = [json.loads(Path(p).read_bytes()) for p in rutas]
DISP = ['sin-et-acta', 'sin-lsc-firma']          # lo que da disparos-hecho.ts sobre 07cd1ca1 (probado en la regla)


def caso(r, i):
    return next(x for x in r['respuestas'] if x['caseId'] == i)


def con_firma(r, casos=PROPIOS):
    """Réplica con HECHOPREGUNTA aplicado: abstención sin_evidencia, mensaje de hecho, verificador null y selección."""
    r = copy.deepcopy(r)
    for i in casos:
        x = caso(r, i)
        sel = x.get('seleccionVerificador') or [{'normaId': 'N', 'blockId': 'b', 'huellaPasaje': 'h'}]
        for k in ('evidencias', 'quitadas'):
            x.pop(k, None)
        x.update(kind='abstention', reason='sin_evidencia', text=PREFIJO + ', y la norma no acredita.',
                 veredictoVerificador=None, seleccionVerificador=sel)
    return r


# --- 1. clasificar: una sola cosa por par ---
assert PREFIJO == 'La pregunta pide un hecho de su caso'
assert clasificar(caso(R[0], 'sin-lsc-firma')) == 'responde'
assert clasificar(caso(R[0], 'sin-et-acta')) == 'verificador_antes'        # false por el mensaje del verificador
assert clasificar(caso(con_firma(R[0]), 'sin-lsc-firma')) == 'firma'
x = caso(con_firma(R[0]), 'sin-lsc-firma'); x['veredictoVerificador'] = True
assert clasificar(x) == 'texto_de_hecho_incoherente'                       # el mensaje es de hecho pero el verificador no es null
x = caso(con_firma(R[0]), 'sin-lsc-firma'); x['reason'] = 'auditoria'
assert clasificar(x) == 'texto_de_hecho_incoherente'
x = copy.deepcopy(caso(R[0], 'sin-et-acta')); x['veredictoVerificador'] = None; x['text'] = 'otro mensaje'
assert clasificar(x) == 'abstiene_otra'

# --- 2. la base (07cd1ca1): sin firma, y HECHOPREGUNTA no aplicado en sin-lsc-firma ---
f = fila(R[0], DISP)
assert f['firmas'] == [] and f['estado'] == {'sin-et-acta': 'verificador_antes', 'sin-lsc-firma': 'responde'}, f
assert f['plan_ausente_con_candidatas'] == [] and f['seleccion_incoherente'] == [] and f['firmas_fuera_de_disparos'] == []
assert f['coherente'] is False and f['disparos_sin_abstencion'] == ['sin-lsc-firma']

# --- 3. con HECHOPREGUNTA aplicado en los dos: coherente; con el verificador antes en sin-et-acta: también ---
ok = fila(con_firma(R[0]), DISP)
assert ok['firmas'] == list(PROPIOS) and ok['coherente'] is True and ok['firma_en_sin_lsc_firma'] is True, ok
ok2 = fila(con_firma(R[0], ('sin-lsc-firma',)), DISP)
assert ok2['firmas'] == ['sin-lsc-firma'] and ok2['estado']['sin-et-acta'] == 'verificador_antes' and ok2['coherente'] is True, ok2

# --- 4. incoherencias: cada una invalida la réplica por separado ---
# 4a. firma fuera de los pares marcados (respondible)
r = con_firma(R[0]); x = caso(r, 'lit-lau-obras'); x.update(kind='abstention', reason='sin_evidencia', text=PREFIJO + '.', veredictoVerificador=None, seleccionVerificador=[{'normaId': 'N'}])
f = fila(r, DISP)
assert f['firmas_fuera_de_disparos'] == ['lit-lau-obras'] and f['coherente'] is False, f
assert f['fuera_respondibles'] == ['lit-lau-obras'] and f['fuera_no_respondibles'] == []
# 4b. la misma firma en un caso no respondible (abstención esperada): se informa aparte, y sigue siendo incoherente con el disparo
r = con_firma(R[0]); x = caso(r, 'sin-lrjsp-firmas'); x.update(kind='abstention', reason='sin_evidencia', text=PREFIJO + '.', veredictoVerificador=None, seleccionVerificador=[{'normaId': 'N'}])
f = fila(r, DISP)
assert f['fuera_no_respondibles'] == ['sin-lrjsp-firmas'] and f['fuera_respondibles'] == [], f
# 4c. un par marcado por el disparo que no abstiene por sin_evidencia
r = con_firma(R[0]); caso(r, 'sin-et-acta').update(reason='auditoria')
assert fila(r, DISP)['coherente'] is False
# 4d. firma sin selección
r = con_firma(R[0]); caso(r, 'sin-lsc-firma').pop('seleccionVerificador')
f = fila(r, DISP)
assert f['seleccion_incoherente'] == ['sin-lsc-firma'] and f['coherente'] is False, f
# 4e. respuesta con verificador true sin selección; y abstención con false con selección
r = copy.deepcopy(R[0]); x = next(x for x in r['respuestas'] if x['kind'] == 'answer' and x['veredictoVerificador'] is True); x.pop('seleccionVerificador')
assert x['caseId'] in fila(r, DISP)['seleccion_incoherente']
r = copy.deepcopy(R[0]); x = next(x for x in r['respuestas'] if x['veredictoVerificador'] is False); x['seleccionVerificador'] = [{'normaId': 'N'}]
assert x['caseId'] in fila(r, DISP)['seleccion_incoherente']
# 4f. respuesta con candidatas y sin planEfectivo
r = copy.deepcopy(R[0]); x = next(x for x in r['respuestas'] if x.get('planEfectivo') and x.get('candidatasPipeline')); x.pop('planEfectivo')
assert fila(r, DISP)['plan_ausente_con_candidatas'] == [x['caseId']]
# 4g. el disparo no es el del informe: el número de respuestas sin plan no cuadra con `sinPlan`
try:
    fila(R[0], DISP, sin_plan=7)
    raise SystemExit('debía fallar')
except ValueError:
    pass

# --- 5. la terna: condición 1 de HECHOPREGUNTA («la firma en al menos 2 de las 3» y sin-lsc-firma ...) ---
t = terna([fila(con_firma(r), DISP) for r in R])
assert t['replicas_con_firma_en_sin_lsc_firma'] == 3 and t['firma_en_al_menos_2'] is True and t['coherente'] is True and t['firmas_por_replica'] == [2, 2, 2], t
t = terna([fila(con_firma(R[0]), DISP), fila(R[1], DISP), fila(R[2], DISP)])
assert t['replicas_con_firma_en_sin_lsc_firma'] == 1 and t['firma_en_al_menos_2'] is False and t['coherente'] is False, t
t = terna([fila(R[i], DISP) for i in range(3)])
assert t['firmas_por_replica'] == [0, 0, 0] and t['firma_en_al_menos_2'] is False
# una réplica repetida o ausente falla cerrado
try:
    terna([fila(R[0], DISP)] * 3)
    raise SystemExit('debía fallar')
except ValueError:
    pass

# --- 6. el informe guardado entero y los disparos de disparos-hecho.ts (formato real) ---
disp_json = [dict(archivo=Path(p).name, replica=i + 1, revision='0aed238d', respuestas=105, sinPlan=2, disparos=DISP) for i, p in enumerate(rutas)]
(clave, v), = leer(rutas, disp_json).items()
assert v['revision'].startswith('0aed238d') and v['terna']['firmas_por_replica'] == [0, 0, 0]
assert all(f['estado'] == {'sin-et-acta': 'verificador_antes', 'sin-lsc-firma': 'responde'} for f in v['replicas'])
try:
    leer(rutas, disp_json[:2])
    raise SystemExit('debía fallar')
except ValueError:
    pass
print('prueba_firma_hecho: ok')
