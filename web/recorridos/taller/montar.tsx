// Montaje exclusivamente para las pruebas de componentes. No registra rutas ni emula un motor.
import { createRoot } from "react-dom/client";
import { PanelMotor } from "../../componentes/motor/Panel";
import { ejemploMotor, paraAprobar, terminada, clavePrueba } from "../../pruebas/ejemplo-motor";
import { vistaMotor, type SolicitudMotor } from "../../contratos/motor";
import "../../app/tokens.css";
import "../../app/base.css";
import "../../app/motor.css";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "@fontsource-variable/literata/standard.css";

function datosDe(escena: string) {
  if (escena === "terminado") return terminada();
  if (escena === "aprobar") return paraAprobar();
  if (escena === "cambio") {
    const datos = terminada();
    datos.revision!.huellas.ocr = "a".repeat(64);
    datos.progreso.estado = "pendiente_aprobacion";
    datos.progreso.documentos[0].estado = "pendiente_aprobacion";
    return datos;
  }
  const datos = ejemploMotor();
  if (escena === "progreso") {
    datos.progreso.estado = "con_errores";
    datos.progreso.documentos.push(
      {
        documento_id: clavePrueba(90),
        estado: "leyendo",
        paginas: 8,
        procesadas: 3,
        titulo: "Anexos",
        motivo: null,
      },
      {
        documento_id: clavePrueba(91),
        estado: "cuarentena",
        paginas: null,
        procesadas: 0,
        titulo: null,
        motivo: "No se pudo completar la lectura.",
      },
    );
  }
  return datos;
}

const escena = document.documentElement.dataset.escena ?? "";
const vista = vistaMotor.parse(datosDe(escena));
const solicitar = (solicitud: SolicitudMotor) => {
  document.getElementById("peticion")!.textContent = JSON.stringify(solicitud);
};
createRoot(document.getElementById("raiz")!).render(
  <PanelMotor
    vista={vista}
    solicitar={solicitar}
    refrescar={() => {
      document.getElementById("peticion")!.textContent = JSON.stringify({ consultar: true });
    }}
  />,
);
