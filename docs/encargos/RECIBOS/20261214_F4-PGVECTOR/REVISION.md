# F4-PGVECTOR · Perfil aislado para PostgreSQL 17

integrar la rama: SÍ
verificado: SÍ (dos rojos y verdes, siete controles diferenciales, tres arranques independientes con halfvec de 3.072 dimensiones)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Aprobar el perfil de ensayo. `d32_pgv_encargo` revisó la petición y
`d32_pgv_resultado` revisó la entrega por separado. Ambos favorables.
Sin P1, P2 o P3 de configuración. Continúa F4-PALANCAS.

- Base `2a619d92f4ddf8aa796a4cf62ce92a7613939f2f`. Encargo
  `41c77cf1f49446d74f30df8ee0c1b7dd0a268fe950da69908a31fa2ac1c4a2ae`. META rc 0 en
  107 segundos, 106 despierto, sin vencimiento, resultado presente y bróker cerrado.
- Resultado `edd950e5c90e7c10e78cbbcbcd35039302fe4b14d26647c5a0c5ba853c16e43a`.
  Diff `ca5715b8b0b9b932d370d3c4d516e3db2d91c35d87973421ad9a9d7f6934c1c1`.
  Ambos idénticos a los del worktree `imagen-pgvector`. Una ruta autorizada,
  `docker-compose.yml`, diez líneas, diff sin errores. Sin migración.
- El ejecutor se limitó a la configuración. Repetí las dos sondas del encargo.
  Antes, rc 1 con pg falso y «falta servicio o frontera». Después, rc 0 con el
  perfil optativo. En Compose 5.6.0 el modelo ordinario conserva solo db y al
  retirar la adición se recuperan los bytes de la base. La revisión independiente
  confirmó el rechazo de las siete alteraciones del perfil, de su activación por
  defecto y del modelo original. YAML queda fuera del alcance de Stryker.

## Verificación posterior de coordinación

El [registro del ensayo](../../../evidencia/2026-12-14-pgvector.md) incluye la orden
reproducible, la referencia oficial y los límites. Los tres lanzamientos usaron una
identidad de proyecto nueva, contraseña aleatoria, `--no-deps --rm`, sin conexión
de red ni TCP. En cada uno comprobé el único montaje temporal y, al final, la misma
identidad, arranque y montaje de la base ordinaria y cero recursos del ensayo.

- PostgreSQL 17.12 y pgvector 1.0.0, creación transaccional de la extensión, cien
  filas sintéticas de dimensión 3.072 e índice HNSW de coseno. El plan de ejecución
  usó `prueba_cos`. El propio vector 53 fue el primero y tuvo distancia cero.
- En la tercera pasada fijé la posición de cada id con ordinalidad. Cinco inversiones
  en 40 candidatos por la distancia calculada de nuevo. Ordenar esa selección por
  distancia e id recuperó los diez primeros exactos del ejemplo. Hay que medir la
  pérdida de candidatos y los desempates en el conjunto objetivo antes de adoptar
  una política de recuperación.
- Solo los 528.210 valores halfvec ocuparían unos 3,03 GiB sin tuplas, TOAST, índice,
  grafo, trabajo ni máquina virtual. El montaje temporal de este perfil no acredita
  capacidad para todo T57. El margen del 15 % del Mac se comprobará en carga aparte.
  Los ensayos no usaron preguntas reales ni llamaron a OpenAI.

Aprendido: nada nuevo

## Commit

feat(indice): F4-PGVECTOR, añadir un perfil de ensayo aislado con pgvector para PostgreSQL 17

Fija la imagen por digest y deja intactos el servicio habitual y sus datos.
