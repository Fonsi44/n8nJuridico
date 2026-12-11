# #0002 gancho bash: la regla LEFTHOOK bloquea el texto de un heredoc que la menciona; debe contar solo como prefijo de orden

- 2026-12-11T08:43:49Z `issue`: gancho bash: la regla LEFTHOOK bloquea el texto de un heredoc que la menciona; debe contar solo como prefijo de orden [herramientas/lib/ganchos.mjs]
- 2026-12-11T08:45:21Z `fix`: LEFTHOOK=0 solo cuenta como prefijo de una orden al principio de un tramo; un heredoc que lo menciona ya no se bloquea (test con heredoc)
