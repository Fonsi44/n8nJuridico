# F4-PGVECTOR · Configuración de ensayo

## Skills usadas

- superpowers:test-driven-development para comprobar los dos rojos antes de insertar el bloque mínimo y repetir en verde.
- superpowers:verification-before-completion para cotejar resultados, controles negativos y alcance.

## Bloqueado

Sin bloqueo de configuración. Quedan a cargo de coordinación la disponibilidad de la imagen por digest, la credencial efímera independiente, el arranque aislado, la versión de la extensión, el soporte de `halfvec(3072)` y la integración del proyecto. No se probó autenticación, carga, precisión ni rendimiento. Se excluyó `pnpm verificar --sin-mutantes` porque puede arrancar db. YAML queda fuera de Stryker.

## Cambiado

- `docker-compose.yml` incorpora únicamente las diez líneas del servicio opcional y su separación antes de volumes.
- `tmp_codex/RESULTADO.md` recoge pruebas y límites.

## Encontrado

El worktree parte de 2a619d9. El SHA-256 inicial coincide con el de 0c8baa1 y con el reconstruido al quitar solo la adición.

- Inicial y reconstruido `93be240813f1ffb2d95c9b6f403fd690b880bd7e08f3f54b45f8303a9517e008`
- Final `435261b0050478df3a5b20c1afabccde4054f95a4983f50f11e78a12607d5a11`
- Imagen declarada `pgvector/pgvector:1.0.0-pg17-trixie@sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061`. Índice multiplataforma indicado por coordinación, sin fijar arquitectura ni resolver la imagen.

Compose conserva el modelo ordinario completo con solo db (postgres:17). Con el perfil pgvector, quitar db-pgvector del modelo devuelve exactamente el anterior. El auxiliar declara red desactivada, escucha TCP vacía, pull_policy never y solo tmpfs en /var/lib/postgresql/data. Sin credenciales ni puertos añadidos. No se contactó con el motor, bases ni API. No se guardó ni imprimió el JSON de Compose.

La lectura puntual de memory_pressure fue 72 % libre sobre 25.769.803.776 bytes. Reserva del 15 % redondeada al alza de 3.865.470.567 bytes y margen teórico de 14.688.788.152 bytes según la fórmula del encargo. Para 528.210 × 3.072 componentes se estiman 3.245.322.240 bytes en halfvec y 6.490.644.480 en vector. La presión varía. Se excluyen tuplas, cabeceras, índice, grafo, máquina virtual y procesos concurrentes. No acredita capacidad efectiva ni autoriza la carga en tmpfs.

## Órdenes ejecutadas

Desde la raíz, con `export TMPDIR="$PWD/tmp_codex"`. Las sondas A, B y M son los bloques literales de `docs/encargos/RECIBOS/20261214_F4-PGVECTOR/ENCARGO.md` del principal, extraídos con `sed -n` de las líneas 40–55, 69–100 y 107–115 (rc 0 cada extracción). A usa el archivo y B la entrada estándar.

| Orden o lectura | rc | Resultado |
|---|---:|---|
| pwd, git status --short, ls, command -v, wc -l, mkdir -p tmp_codex/salidas | 0 | Raíz asignada, limpio |
| head, tail, sed, grep y rg de reglas, skills, mapa, decisiones, planes y páginas citadas | 0 | Lectura local. encargo-codex excluye al ejecutor |
| rg -n -i 'pgvector\|halfvec' sobre MEMORY.md, rg --files docs/encargos filtrado por F4-PGVECTOR | 1 en búsquedas, 0 con head | Sin coincidencias locales. Recibo localizado con ls y grep en el principal |
| rg -i 'pgvector\|halfvec\|trixie' docs/ | 0 | Contexto de T57 |
| En el principal, pjm search "pgvector" y pjm precheck docker-compose.yml | 0 ambos | evt_8d97509ff2624e86b08c y sin avisos |
| git rev-parse --short HEAD, git log -1 --oneline, grep -n '^volumes:' docker-compose.yml | 0 | Frontera única en línea 18 |
| shasum -a 256 docker-compose.yml y docker-compose version --short | 0 ambos antes y después | Huellas anteriores y Compose 5.6.0 |
| A antes | 1 | db en ambas listas, intacto true, pg false |
| B antes | 1 | falta servicio o frontera |
| apply_patch sobre docker-compose.yml | OK | Inserción única |
| A después | 0 | db por defecto, db y db-pgvector en ensayo, intacto true, pg true |
| B después | 0 | base intacta, perfil aislado |
| M por separado con LC_ALL=C | 0 | Lectura de memoria anterior |
| A y B después con GIT_DIR=/nonexistent dentro de env -i | 0 cada una | Mismos verdes |
| rm de los tres temporales propios tdd.txt, docs.txt y pjm.txt en tmp_codex/salidas | 0 | Limpieza |
| git status --short, git diff --numstat y git diff --check -- docker-compose.yml | 0 cada una | Solo docker-compose.yml, +10 −0, sin errores |

Para reproducir A, B y M en la raíz, ejecutar cada orden sed por separado tras definir E. El entorno de las sondas se vacía con env -i. Solo se usa .env.example.

```sh
E=/Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261214_F4-PGVECTOR/ENCARGO.md
sed -n '40,55p' "$E" | sh
sed -n '69,100p' "$E" | sh
sed -n '107,115p' "$E" | sh
```

Controles individuales sobre B con `env -i PATH="$PATH" GIT_DIR=/nonexistent node --input-type=module`. En cada ejecución se añadió un solo `.replace(origen,destino)` al final de la expresión readFileSync que define t. Ningún fallo fue de sintaxis o ejecución. En el séptimo la huella rechaza la base antes de invocar config.

| Origen y destino como par JSON | rc | Error observado |
|---|---:|---|
| `["network_mode: none","network_mode: bridge"]` | 1 | perfil de ensayo distinto |
| `["    profiles: [\"pgvector\"]\n",""]` | 1 | configuración ordinaria |
| `["@sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061",""]` | 1 | perfil de ensayo distinto |
| `["pull_policy: never","pull_policy: always"]` | 1 | perfil de ensayo distinto |
| `["type: tmpfs","type: volume\n        source: postgres-data"]` | 1 | perfil de ensayo distinto |
| `["    network_mode: none","    network_mode: none\n    ports: [\"5556:5432\"]"]` | 1 | perfil de ensayo distinto |
| `["postgres:17","postgres:16"]` | 1 | base alterada |

Siguiente paso: coordinación debe aprovisionar la imagen verificada y preparar el ensayo aislado con credencial propia y presupuesto de memoria comprobado.
