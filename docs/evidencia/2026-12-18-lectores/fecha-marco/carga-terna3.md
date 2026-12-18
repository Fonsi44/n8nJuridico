# Carga de la terna 3 (fecha-marco, lote `66b31d05`)

La ficha citaba la carga de las 23:09; esta es la de justo antes de lanzar (23:24) y la de al acabar (00:02).
Durante la terna corría la segunda revisión adversarial de D32 (nj-calidad), sin Postgres ni API.

## Antes
```text
lanzamiento 20261218-232457 HEAD f4f768ccb9f59b6b84ceed98e3167b793c9b16a8 (revisionGit esperado f4f768cc; código medido 0b70e596)
23:24  up 6 days,  7:29, 2 users, load averages: 2,88 3,02 4,80
CPU libre: 72.98 % | memoria libre: 57.00 % | procesos disponibles: 10
En curso (0):
En cola (0):
llm_spend=20350 13.7950 reservas=9 0.0279
archivos en eval/resultados: 85
en curso: segunda revisión adversarial de D32 (nj-calidad, sin Postgres ni API)
```

## Al acabar
```text
fin 20261219-000229 HEAD f4f768ccb9f59b6b84ceed98e3167b793c9b16a8
 0:02  up 6 days,  8:07, 2 users, load averages: 2,64 2,43 2,31
CPU libre: 90.22 % | memoria libre: 75.00 % | procesos disponibles: 13
En curso (0):
En cola (0):
llm_spend=21186 14.4367 reservas=9 0.0279
```
