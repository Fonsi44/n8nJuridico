// NUEVO-PORQUE: T30. El contrato de los grupos de CI se comprueba sin lanzar herramientas.
export const comprobacionesRepo = [
  "herramientas", "saber", "gitleaks", "tamaño", "actionlint", "lychee", "osv",
];

const comprobacionesCi = [...comprobacionesRepo, "typecheck", "lint", "test:cobertura", "duplicados"];

export function seleccionarComprobaciones(grupo) {
  switch (grupo) {
    case "ci": return [...comprobacionesCi];
    case "mutaciones": return ["mutar"];
    case "todo": return [...comprobacionesCi, ...seleccionarComprobaciones("mutaciones")];
    default: throw new Error(`grupo de verificación desconocido: ${grupo}`);
  }
}
