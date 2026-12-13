"use client";
import { useSyncExternalStore, type ReactNode } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";

const sinCambios = () => () => {};

type Props = { children: ReactNode; lateral?: ReactNode; nombre: string };

export function Division({ children, lateral, nombre }: Props) {
  // El servidor entrega la misma retícula por CSS. Los paneles escriben medidas
  // en el DOM al hidratar, sin incluir atributos de estilo en el HTML inicial.
  const listo = useSyncExternalStore(
    sinCambios,
    () => true,
    () => false,
  );
  if (!listo)
    return (
      <div className="paneles iniciales">
        {children}
        {lateral}
      </div>
    );
  return (
    <ResizablePanelGroup
      id="distribucion"
      orientation="horizontal"
      resizeTargetMinimumSize={{ coarse: 32, fine: 14 }}
    >
      <ResizablePanel
        id="panel-central"
        minSize={lateral ? "21rem" : 0}
        defaultSize={lateral ? "63%" : "100%"}
        className="zona-interna"
      >
        {children}
      </ResizablePanel>
      {lateral && (
        <>
          <ResizableHandle id="ajustar" withHandle aria-label={"Ajustar ancho de " + nombre} />
          <ResizablePanel
            id="panel-derecho"
            minSize="19.75rem"
            maxSize="58%"
            defaultSize="37%"
            className="zona-interna"
          >
            {lateral}
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
}
