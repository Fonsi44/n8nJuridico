# D3-CLIENTES · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-clientes`; recorridos ejecutados por el coordinador)

## Criterios fijados antes del resultado y comprobación

- Toca `web/app/expedientes/[id]/page.tsx`. Recorridos en el worktree (`.env.local` de main enlazado y retirado):
  145 de 146; solo falla `expedientes.spec.ts:48`, conocido (#0051, lo cierra P1-INVITACION-UI).
- Migración `027_c_conflictos.sql`, la siguiente libre de main; se aplica a la base `web` tras integrar.
- Mutación del RESULTADO: `revision.ts` 100 %, `Conflictos.tsx` 97,92 % y la ruta 100 %.

## Hallazgos

- P2 (pendiente de uso real): #0036, A13-02 y el visto bueno legal del Plan 8; los datos son sintéticos.
- P3: el esquema no tiene estado de cierre de expediente (la prueba lo añade solo en su esquema aleatorio), y los
  clientes retirados no se reconstruyen (D3-ANTECEDENTES).

Aprendido: nada nuevo

## Commit

feat(clientes): D3-CLIENTES, cotejo de conflictos por asunto con decisión cifrada y aviso de revisión obligatoria

Por qué: Plan 6 y EGAE art. 51; el despacho coteja las partes de un asunto contra sus antecedentes antes de aceptarlo.
Qué: migración 027 con decisiones_conflicto cifradas; revisión con las reglas de D3-CONFLICTOS-REGLAS, huella solo con
antecedentes autorizados y aviso fijo de revisión interna; ruta con 404 para lo ajeno y componente en la ficha del
asunto.
Prueba: recorridos 145/146 (el fallo, conocido); mutación 97,92-100 %.
