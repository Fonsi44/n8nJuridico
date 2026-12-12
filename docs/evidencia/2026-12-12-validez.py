"""Validez de los informes de evaluación (enmienda 3 de la regla de T44, eval/PRERREGISTRO.md).

Uso: python3 -I docs/evidencia/2026-12-12-validez.py <informe.json> [...]
La validez es la del propio ejecutor: resumen.codigoSalida == 2 marca una réplica inválida (en un brazo: bloqueo,
canario aprobado o sin veredicto, o errores técnicos por encima del 2 % de la batería, eval/judge.ts:249-254; en una etapa:
corte del BOE o errores técnicos por encima del 2 %, eval/run.ts:589). Además, en una etapa ninguna respuesta, y todo
informe de pago trae costeEur (sin él no se puede cotejar el registro de gasto). Informa de los cortes previstos (tokens
contados > 95.000): más de 2 no invalidan, detienen los brazos de pago. Sale con 1 si algún informe es inválido.
"""
import json, sys

LIMITE = 95_000
invalidos = 0
coste = 0.0
for ruta in sys.argv[1:]:
    r = json.load(open(ruta))
    respuestas = r['respuestas']
    n = r['resumen'].get('total', len(respuestas))
    etapa = r.get('etapa') == 'busqueda'
    tecnicas = r['resumen']['erroresTecnicos']
    contestadas = sum(1 for x in respuestas if x['kind'] == 'answer')
    cortes = sum(1 for x in respuestas if (x.get('causaTecnica') or {}).get('tokensEntrada', 0) > LIMITE)
    corte_boe = r.get('corteBoe')
    coste += r.get('costeEur') or 0.0
    motivos = []
    if r['resumen'].get('codigoSalida') == 2:
        motivos.append('el ejecutor la marca inválida (codigoSalida 2)')
    if etapa and contestadas:
        motivos.append(f'{contestadas} respuestas en una etapa')
    if r.get('costeEur') is None:
        motivos.append('sin costeEur (presupuesto no configurado)')
    invalidos += bool(motivos)
    print(f"{ruta}: {'etapa' if etapa else 'brazo'} réplica {r['replica']}/{r['replicas']} revisión "
          f"{r['revisionGit'][:7]}: técnicas {tecnicas}/{n}, respuestas {contestadas}, cortes previstos {cortes}, "
          f"coste {(r.get('costeEur') or 0.0):.5f} € → {'INVÁLIDO: ' + '; '.join(motivos) if motivos else 'válido'}"
          f"{' · PARA LOS BRAZOS DE PAGO (más de 2 cortes previstos)' if etapa and cortes > 2 else ''}")
print(f'coste total de los informes: {coste:.5f} € (compárese con la diferencia del registro de gasto)')
sys.exit(1 if invalidos else 0)
