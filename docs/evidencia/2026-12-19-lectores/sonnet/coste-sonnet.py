"""Coste de la terna Sonnet 5.5 en el redactor (laboratorio, 19/12). Solo lectura, sin API. Desde la raíz:

    python3 -IB <este archivo> --entrada 2 --salida 10 [--cache-lectura 0.1] [--cache-escritura 2.5] <informe base r1> <r2> <r3>

Lee los tres informes de la base (el de `66b31d05`, por ejemplo) y, con los precios del redactor pasados por la línea de órdenes
(los de la ficha), da:
- `cota_previa_eur`: lo que `estimarLote` (`eval/run.ts:652-668`) exigirá que quepa en el saldo del tope antes de empezar. Es la
  cota de la base (`estimacion.costeEstimadoEur`) más, por cada par (caso, réplica), la diferencia entre la cota de la llamada del
  redactor con los precios de Sonnet y con los de la base (`cotaCasoMicroEur`, `eval/run.ts:631-648`): LIMITE_ENTRADA_TOKENS (95 000)
  por el mayor de los precios de entrada, caché incluida, más MAX_TOKENS del redactor (4 000) por el precio de salida. No es un gasto.
- `gasto_esperado_eur`: lo que se gastaría, por escenarios de tokens que el informe NO trae (supuestos, en la línea de órdenes):
  la entrada y la salida medias por llamada del redactor. El resto del coste (planificador, verificador) es el de la base menos
  lo que costó el redactor en Haiku con esos mismos supuestos.
Las constantes salen de `eval/run.ts` (líneas 34-36); si cambian, hay que volver a sellar.
"""
import json
import math
import sys
from pathlib import Path

LIMITE_ENTRADA_TOKENS = 95_000     # eval/run.ts:34
MAX_TOKENS_REDACTOR = 4_000        # eval/run.ts:36 (WRITER_SYSTEM)
CASOS = 105                        # batería v1.1: 105 casos (100 ordinarios y 5 canarios)
ESCENARIOS = ((7_000, 800), (12_000, 1_100), (20_000, 1_100))   # (entrada media, salida media) por llamada: supuestos


def cota_llamada(entrada, cache_lectura, cache_escritura, salida):
    """eur de la cota de una llamada de redactor, redondeada hacia arriba al microeuro, como `cotaCasoMicroEur`."""
    mayor = max(entrada, cache_lectura, cache_escritura)
    micro = LIMITE_ENTRADA_TOKENS * mayor + MAX_TOKENS_REDACTOR * salida          # eur por millón de tokens x tokens = microeuros
    return math.ceil(round(micro, 6)) / 1_000_000


def cota_previa(cota_base_eur, replicas, precios_base, precios_sonnet, casos=CASOS):
    delta = cota_llamada(**precios_sonnet) - cota_llamada(**precios_base)
    return cota_base_eur + delta * casos * replicas, delta


def gasto_esperado(coste_base_por_replica_eur, llamadas, precios_base, precios_sonnet, entrada, salida):
    """eur por réplica: el coste de la base menos el redactor en Haiku, más el redactor en Sonnet, con los mismos tokens."""
    def redactor(p):
        return llamadas * (entrada * p['entrada'] + salida * p['salida']) / 1_000_000
    return coste_base_por_replica_eur - redactor(precios_base) + redactor(precios_sonnet)


def leer(argv):
    args, rutas, i = {}, [], 0
    while i < len(argv):
        if argv[i].startswith('--'):
            args[argv[i][2:]] = float(argv[i + 1])
            i += 2
        else:
            rutas.append(argv[i])
            i += 1
    if not {'entrada', 'salida'} <= args.keys() or len(rutas) != 3 or not args.keys() <= {'entrada', 'salida', 'cache-lectura', 'cache-escritura'}:
        raise SystemExit('Uso: --entrada E --salida S [--cache-lectura L] [--cache-escritura W] r1.json r2.json r3.json')
    return args, [json.loads(Path(r).read_bytes()) for r in rutas]


def principal(argv):
    args, informes = leer(argv)
    informes.sort(key=lambda r: r['replica'])
    if [r['replica'] for r in informes] != [1, 2, 3] or len({r['lote'] for r in informes}) != 1:
        raise SystemExit('coste-sonnet: deben ser las tres réplicas de un mismo lote')
    r1 = informes[0]
    base = r1['precios']
    precios_base = dict(entrada=base['entrada'], cache_lectura=base['cacheRead'], cache_escritura=base['cacheWrite'], salida=base['salida'])
    e, s = args['entrada'], args['salida']
    precios_sonnet = dict(entrada=e, cache_lectura=args.get('cache-lectura', e * 0.05), cache_escritura=args.get('cache-escritura', e * 1.25), salida=s)
    if r1['estimacion']['limiteEntradaTokens'] != LIMITE_ENTRADA_TOKENS or len(r1['respuestas']) != CASOS:
        raise SystemExit('coste-sonnet: las constantes de eval/run.ts ya no coinciden con el informe; hay que volver a sellar')
    cota, delta = cota_previa(r1['estimacion']['costeEstimadoEur'], 3, precios_base, precios_sonnet)
    coste_replicas = [r['costeEur'] for r in informes]
    llamadas = [r['salidasPorSitio']['redactor']['tokens']['disponibles'] for r in informes]
    salida = {'lote_base': r1['lote'], 'coste_base_eur': round(sum(coste_replicas), 6), 'cota_base_eur': r1['estimacion']['costeEstimadoEur'],
              'precios_base': precios_base, 'precios_sonnet': precios_sonnet, 'delta_cota_por_caso_eur': round(delta, 6),
              'cota_previa_eur': round(cota, 4), 'llamadas_redactor_por_replica': llamadas, 'escenarios': []}
    for entrada, sal in ESCENARIOS:
        por_replica = [gasto_esperado(c, n, precios_base, precios_sonnet, entrada, sal) for c, n in zip(coste_replicas, llamadas)]
        salida['escenarios'].append({'entrada_por_llamada': entrada, 'salida_por_llamada': sal, 'gasto_esperado_eur': round(sum(por_replica), 2)})
    print(json.dumps(salida, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    principal(sys.argv[1:])
