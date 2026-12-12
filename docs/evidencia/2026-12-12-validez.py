"""Validez de los informes de evaluación (enmienda 3 de la regla de T44, eval/PRERREGISTRO.md).

Uso: python3 -I docs/evidencia/2026-12-12-validez.py <informe.json> [...]
Por informe: errores técnicos según el propio ejecutor (resumen.erroresTecnicos: abstenciones técnicas, que excluyen
etapa_busqueda y cuentan contador_tokens, más errores del pipeline),
respuestas (en una etapa de búsqueda deben ser 0), casos con tokens contados por encima de 95.000 (cortes previstos),
corte del BOE y coste. Más de 2 cortes previstos no invalida: detiene los brazos de pago (veredicto aparte).
Sale con 1 si algún informe es inválido.
"""
import json, sys

LIMITE = 95_000
invalidos = 0
coste = 0.0
for ruta in sys.argv[1:]:
    r = json.load(open(ruta))
    respuestas = r['respuestas']
    n = len(respuestas)
    etapa = r.get('etapa') == 'busqueda'
    tecnicas = r['resumen']['erroresTecnicos']
    contestadas = sum(1 for x in respuestas if x['kind'] == 'answer')
    cortes = sum(1 for x in respuestas if (x.get('causaTecnica') or {}).get('tokensEntrada', 0) > LIMITE)
    corte_boe = r.get('corteBoe')
    coste += r['costeEur']
    motivos = []
    if n == 0:
        motivos.append('sin respuestas')
    elif tecnicas / n > 0.02:
        motivos.append(f'técnicas {tecnicas}/{n}')
    if corte_boe:
        motivos.append(f'corte del BOE {corte_boe}')
    if etapa and contestadas:
        motivos.append(f'{contestadas} respuestas en una etapa')
    invalidos += bool(motivos)
    print(f"{ruta}: {'etapa' if etapa else 'brazo'} réplica {r['replica']}/{r['replicas']} revisión "
          f"{r['revisionGit'][:7]}: técnicas {tecnicas}/{n}, respuestas {contestadas}, cortes previstos {cortes}, "
          f"coste {r['costeEur']:.5f} € → {'INVÁLIDO: ' + '; '.join(motivos) if motivos else 'válido'}"
          f"{' · PARA LOS BRAZOS DE PAGO (más de 2 cortes previstos)' if etapa and cortes > 2 else ''}")
print(f'coste total de los informes: {coste:.5f} € (compárese con la diferencia del registro de gasto)')
sys.exit(1 if invalidos else 0)
