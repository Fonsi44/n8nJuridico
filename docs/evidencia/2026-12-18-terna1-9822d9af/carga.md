# Carga y gasto de la terna 1 (lote `9822d9af`, commit `c1e77182`)

Registro que exige la regla (`REGLA-terna-a2d-hechopregunta.md`, «Lanzamiento y lectura»). Orden: `uptime`, `node herramientas/pesado.mjs estado` y `tmp_codex/salidas/terna1b/filas.mts` (filas y euros de `llm_spend`; filas y euros de `llm_spend_reservations`).

## Antes de lanzar
```text
lanzamiento 20261218-205851 HEAD c1e7718233c77453bf8a42e334012bbc6d464a0b
20:58  up 6 days,  5:03, 3 users, load averages: 2,42 2,34 3,71
CPU libre: 91.35 % | memoria libre: 76.00 % | procesos disponibles: 13
En curso (0):
En cola (0):
llm_spend=19522 13.1564 reservas=9 0.0279
      82
```

## Al acabar
```text
fin 20261218-213719 HEAD c1e7718233c77453bf8a42e334012bbc6d464a0b
21:37  up 6 days,  5:41, 3 users, load averages: 3,22 2,50 2,36
CPU libre: 90.89 % | memoria libre: 63.00 % | procesos disponibles: 11
En curso (0):
En cola (0):
llm_spend=20350 13.7950 reservas=9 0.0279
```

- Gasto de la terna: 13,7950 − 13,1564 = 0,6386 €. Reservas retenidas al acabar: 9, las mismas de la base (ninguna nueva).
