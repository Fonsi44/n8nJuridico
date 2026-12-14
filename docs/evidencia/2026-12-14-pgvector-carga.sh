#!/bin/bash
# NUEVO-PORQUE: medir y desmontar una copia temporal sin conectar al servicio de la aplicación.
set -euo pipefail
umask 077
case "$1" in
  prueba) filas=3 ;;
  piloto) filas=50000 ;;
  completo) filas=528210 ;;
  *) exit 64 ;;
esac
test "$#" = 2
modo=$1
base="$(cd "$(dirname "$0")" && pwd -P)/2026-12-14-pgvector-carga"
test -f "$base.mjs"
test -f "$base.sql"
test -f docker-compose.yml
test "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" = "unix://$HOME/.colima/default/docker.sock"
test "$(docker info --format '{{.Architecture}}')" = aarch64
ref='pgvector/pgvector:1.0.0-pg17-trixie@sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061'
test "$(docker image inspect "$ref" --format '{{.Id}}')" = 'sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061'
principal=$(docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps -q db)
test -n "$principal"
test "$(docker inspect --format '{{.State.Status}}' "$principal")" = running
tomar_principal() {
  docker inspect --format '{{.Id}} {{.State.StartedAt}} {{.State.Status}} {{range .Mounts}}{{.Name}} {{.Destination}}{{end}}' "$principal"
}
porcentaje() {
  memory_pressure -Q | awk '/System-wide memory free percentage/ {sub(/%/,"",$NF);print $NF}'
}
antes=$(tomar_principal)
total=$(sysctl -n hw.memsize)
libre=$(porcentaje)
limite=5120
if test "$modo" != completo; then limite=2304; fi
echo "modo=$modo filas=$filas total_B=$total libre_pct=$libre limite_MiB=$limite vm_B=$(docker info --format '{{.MemTotal}}')"
test "$libre" -ge 15
test "$((total*(libre-15)/100/1024/1024))" -ge "$((limite+1024))"
test "$(df -k . | tail -1 | awk '{print $4}')" -gt 26214400
nombre="t57p$(openssl rand -hex 9)"
previos=$(docker ps -aq --filter name="$nombre")
test -z "$previos"
mkdir "$2"
d=$(cd "$2" && pwd -P)
docker volume ls -q | sort > "$d/antes.vol"
id=''; vol=''; monitor=''
localizar() {
  docker ps -aq --no-trunc --filter "name=^/$nombre$" --filter "label=org.n8njuridico.sonda=$nombre"
}
volumen_ausente() {
  local estado=0
  grep -Fx "$vol" "$1" > /dev/null || estado=$?
  test "$estado" = 1
}
finalizar() {
  local rc=$? encontrado despues
  trap - EXIT INT TERM
  set +e
  if test -n "$monitor"; then
    kill "$monitor" 2>/dev/null
    wait "$monitor" 2>/dev/null
  fi
  encontrado=$(localizar) || rc=2
  if [[ "$encontrado" =~ ^[0-9a-f]{64}$ ]] && { test -z "$id" || test "$encontrado" = "$id"; }; then
    docker stop -t 10 "$encontrado" >/dev/null || rc=2
  fi
  for i in {1..20}; do
    encontrado=$(localizar) || { rc=2; break; }
    test -z "$encontrado" && break
    sleep 0.5
  done
  docker volume ls -q | sort > "$d/despues.vol" || rc=2
  despues=$(tomar_principal) || rc=2
  if encontrado=$(localizar) && test "$antes" = "$despues" && test -z "$encontrado" && test -n "$vol" &&
     volumen_ausente "$d/despues.vol"; then
    echo "Principal idéntico. Retirados el contenedor y su único volumen."
  else
    echo "Revisar el cierre de $nombre"
    rc=2
  fi
  test ! -f "$d/abortar" || rc=3
  echo "fin $(date -u +%FT%TZ) rc=$rc"
  exit "$rc"
}
trap finalizar EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
inicio=$(date -u +%FT%TZ)
echo "inicio $inicio nombre=$nombre"
export POSTGRES_PASSWORD="$(openssl rand -hex 32)"
id=$(docker run --rm --detach --pull=never --network none --cpus=4 \
  --memory="${limite}m" --memory-swap="${limite}m" --shm-size="$((limite-768))m" \
  --name "$nombre" --label "org.n8njuridico.sonda=$nombre" \
  --mount type=volume,dst=/var/lib/postgresql/data,volume-nocopy \
  -e POSTGRES_PASSWORD "$ref" -c listen_addresses= -c shared_buffers=160MB \
  -c maintenance_work_mem="$((limite-1024))MB" -c max_parallel_maintenance_workers=2)
unset POSTGRES_PASSWORD
[[ "$id" =~ ^[0-9a-f]{64}$ ]] && test "$(localizar)" = "$id" || exit 2
estado=$(docker inspect --format '{{.HostConfig.NetworkMode}} {{len .HostConfig.PortBindings}} {{.HostConfig.AutoRemove}} {{range .Mounts}}{{.Type}}:{{.Destination}}{{end}}' "$id")
echo "$estado"
test "$estado" = 'none 0 true volume:/var/lib/postgresql/data'
vol=$(docker inspect --format '{{range .Mounts}}{{.Name}}{{end}}' "$id")
[[ "$vol" =~ ^[0-9a-f]{64}$ ]] || exit 2
volumen_ausente "$d/antes.vol" || exit 2
test "$(docker ps -aq --no-trunc --filter "volume=$vol")" = "$id"
printf '%s\n' "$id" "$vol" > "$d/identidad"
for i in {1..45}; do
  if docker exec "$id" sh -c 'test "$(cat /proc/1/comm)" = postgres && pg_isready -q -U postgres -d postgres'; then break; fi
  sleep 1
done
docker exec "$id" sh -c 'test "$(cat /proc/1/comm)" = postgres && pg_isready -q -U postgres -d postgres'
test "$(docker exec "$id" cat /sys/fs/cgroup/memory.max)" = "$((limite*1024*1024))"
docker exec "$id" sh -c 'df -k /var/lib/postgresql/data /dev/shm; grep -E "MemAvailable|MemTotal" /proc/meminfo'
test "$(docker exec "$id" df -k /var/lib/postgresql/data | tail -1 | awk '{print $4}')" -gt 20971520
test "$(docker exec "$id" awk '/MemAvailable:/{print $2}' /proc/meminfo)" -ge "$(((limite+768)*1024))"
psql_sonda() {
  docker exec -i "$id" psql -U postgres -d postgres -XAtq -v ON_ERROR_STOP=1 "$@"
}
psql_sonda <<'SQL'
CREATE EXTENSION vector;
DO $$ BEGIN
 IF current_setting('server_version_num')::int/10000 <> 17 OR current_setting('listen_addresses') <> ''
 OR (SELECT extversion FROM pg_extension WHERE extname='vector') <> '1.0.0'
 THEN RAISE EXCEPTION 'instancia inesperada'; END IF;
END $$;
CREATE UNLOGGED TABLE t57 (id int NOT NULL, clave bytea NOT NULL CHECK(octet_length(clave)=32), v halfvec(3072) NOT NULL);
SQL
medir() {
  local mac ahora pico vm disco oom valores instante
  mac=$(porcentaje) || return 1
  [[ "$mac" =~ ^[0-9]+$ ]] || return 1
  valores=$(docker exec "$id" sh -ec '
    cd /sys/fs/cgroup
    echo "$(cat memory.current)" "$(cat memory.peak)" "$(awk "/MemAvailable:/ {print \$2}" /proc/meminfo)" "$(df -k /var/lib/postgresql/data | tail -1 | awk "{print \$4}")" "$(awk "/^oom_kill / {print \$2}" memory.events)"
  ') || return 1
  read -r ahora pico vm disco oom <<< "$valores" || return 1
  [[ "$ahora $pico $vm $disco $oom" =~ ^[0-9]+\ [0-9]+\ [0-9]+\ [0-9]+\ [0-9]+$ ]] || return 1
  instante=$(date -u +%FT%TZ) || return 1
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$instante" "$mac" "$ahora" "$pico" "$vm" "$disco" "$oom" >> "$d/uso.tsv" || return 1
  test "$mac" -ge 15 && test "$vm" -ge 1048576 && test "$disco" -ge 8388608 && test "$oom" = 0
}
printf 'utc\tmac_pct\tactual_B\tpico_B\tvm_KiB\tdisco_KiB\toom\n' > "$d/uso.tsv"
medir
(
  trap - EXIT INT TERM
  while test ! -f "$d/fin"; do
    if ! medir; then
      echo "Muestra inválida o por debajo de los márgenes" > "$d/abortar"
      if test "$(localizar)" = "$id"; then docker stop -t 10 "$id" > /dev/null; fi
      exit 3
    fi
    sleep 3
  done
) &
monitor=$!
node "$base.mjs" "$modo" 2>"$d/cliente.log" | psql_sonda -c 'COPY t57(id,clave,v) FROM STDIN (FORMAT binary)' > "$d/copia.log"
cat "$d/cliente.log"
echo "carga $(date -u +%FT%TZ)"
psql_sonda -v "filas=$filas" < "$base.sql" 2>&1 | tee "$d/servidor.log"
echo "fin-contraste $(date -u +%FT%TZ)"
medir
docker exec "$id" sh -ec 'cd /sys/fs/cgroup; cat memory.events memory.peak; grep -E "^(anon|file|shmem|kernel) " memory.stat' | tee "$d/memoria.log"
touch "$d/fin"
wait "$monitor"
monitor=''
awk '$1=="oom" || $1=="oom_kill" {n++; if($2!=0) fallo=1} END{if(n!=2 || fallo)exit 1}' "$d/memoria.log"
node --input-type=module - "$d/uso.tsv" "$inicio" "$(date -u +%FT%TZ)" <<'JS'
import { readFileSync } from 'node:fs'
const [uso, inicio, fin] = process.argv.slice(2)
const filas = readFileSync(uso, 'utf8').trimEnd().split('\n').slice(1)
if (filas.length < 3) throw new Error('Faltan muestras')
const tiempos = [inicio, ...filas.map(f => f.split('\t')[0]), fin].map(Date.parse)
let salto = 0
for (let i = 1; i < tiempos.length; ++i) {
  const ms = tiempos[i] - tiempos[i - 1]
  if (!Number.isFinite(ms) || ms < 0 || ms > 10000) throw new Error('Faltan muestras o el reloj cambió')
  salto = Math.max(salto, ms)
}
console.log('intervalo_max_s', salto / 1000)
JS
awk '$1=="fila"{print $2,$3,$4}' "$d/cliente.log" > "$d/muestra-cliente"
awk -F'|' '$1=="fila"{print $2,$3,$4}' "$d/servidor.log" > "$d/muestra-servidor"
test "$(wc -l < "$d/muestra-cliente")" -eq 3
cmp "$d/muestra-cliente" "$d/muestra-servidor"
awk -F'|' -v n="$filas" '
  $1=="control" {bien=($2==n && $3==n && $4==n && $5==1 && $6==n && $7==3072 && $8==3072 && $11==0)}
  $1=="despues" {indice=(NF==10 && $4==$2+$3 && $3==$5+$8+$9+$10 && $5>0 && $6=="t" && $7=="t")}
  /Index Scan using vecinos/ {plan=1}
  $1=="vecinos" {m++}
  END { if (!bien || !indice || !plan || m!=(n<5?n:5)*2) exit 1 }
' "$d/servidor.log"
awk 'NR==2 {m=$2;v=$5;d=$6} NR>1 {if($2<m)m=$2;if($4>p)p=$4;if($5<v)v=$5;if($6<d)d=$6} END {print "muestras",NR-1,"libre_min_pct",m,"pico_B",p,"vm_min_KiB",v,"disco_min_KiB",d}' "$d/uso.tsv"
