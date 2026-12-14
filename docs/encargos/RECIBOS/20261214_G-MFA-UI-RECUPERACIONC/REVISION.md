# G-MFA-UI-RECUPERACIONC · Reanudación tras una pausa de React

integrar la rama: NO
verificado: SÍ (404 focales, build, 18 controles nativos, entrada en frío y diálogos, 10 recorridos de cuenta y 160 completos, informes de mutación y fallos de pausa reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- #0130 P1. En web/componentes/cuenta/SegundoFactor.tsx:503-508,517-522, al recibir la respuesta durante una pausa se decide que la operación quedó incierta antes de comprobar el estado de rechazo directo. Tras la reanudación de Activity sin invalidación, 400, 401, 403 y 429 de confirmación retiran el formulario y muestran el aviso de regeneración. Visibles conservan el formulario. El control 503 permanece incierto en ambos órdenes.
- #0131 P2. En la misma fuente, líneas 492-496, un 401 de preparación en frío mientras está oculta la apertura pierde la navegación al volver a ser visible. Un POST en ambos órdenes, una navegación visible y cero tras pausa.
- Observación P3 de D32. Equipo.tsx:309-325,389-401. El doble de diálogos de jsdom registró dos al restablecer y retirar a otro miembro en la misma actualización. En orden inverso registró uno. No se demostró por interacción ordinaria ni se atribuye al cambio.

Revisión única en tmp_codex/salidas/recuperacionc-independiente.md. Repetí desde la raíz de la rama con /bin/zsh -e sobre tmp_codex/salidas/rc2-pausas.sh del principal (líneas 133-193 de la revisión), sustituyendo status:401 por cada estado. Las cuatro confirmaciones recuperables dieron «confirmar false 2 0 true false» y «confirmar true 2 0 false true». D32 cubrió además Suspense.

## Evidencia

META con exit 0 y resultado_md true. Diff de cinco rutas sobre a0cca13 idéntico al recibo, SHA-256 d283d53ad5d20c96cf71aa57aaceafd6e84b9c00a0fa688cae8e5e61ff379cf2. Cotejé los JSON con los bytes de ambas fuentes. Equipo obtuvo 181/(181+16+1) = 91,41 % sin dos agotados ni 61 errores de compilación. SegundoFactor en dos tramos obtuvo 340/(340+26) = 92,90 % sin 19 agotados, 179 errores de compilación y uno en ejecución. Incluso penalizándolos salvo compilación, 90,50 % y 88,08 %. Los diagnósticos posteriores no se agregan a los conjuntos completos.

El primer focal sin enlace falló con ENOENT. En la primera base temporal del motor la guarda de identidad web rechazó la preparación. Retiré el enlace sobrante y repetí con tmp_codex/salidas/coord-relevo/web-efimera.py, slug mfa-ui-recuperacion-c y la huella indicada. El ayudante verificó el rol web sin privilegios, los puertos para recorridos, el parche y los esquemas antes y después. Se retiraron los seis contenedores y el enlace. Resultados rc 0 en tmp_codex/salidas/rc2-*.log para estas órdenes.

- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx, 404/404.
- pnpm -C web build.
- node --import tsx con control-browser.cjs y control-avisos.cjs de coord-relevo/recuperacion-b, cada uno en su base.
- pnpm -C web e2e cuenta.spec.ts --trace off, 10/10. pnpm -C web e2e --trace off, 160/160.
- Aparte, /bin/zsh -e con coord-relevo/mfa-ui-recuperacion-c/transitorio-chrome.sh, 18/18 y red 0. Persiste la limitación informada de observación de dos contenedores en jsdom.

Aprendido: nada nuevo

## Commit

fix(web): G-MFA-UI-RECUPERACIONC, conservar la recuperación entre pausas del diálogo

Propuesta descartada hasta distinguir el rechazo recuperable de la invalidación definitiva.
