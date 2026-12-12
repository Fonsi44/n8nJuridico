"use client";
import {
  createContext,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  BookOpen,
  Files,
  FolderOpen,
  Menu,
  SquarePen,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SinFolios } from "./SinFolios";
import { Division } from "./Division";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Marca } from "./Marca";
import { Dialogo, useDialogo } from "./Dialogo";
import { Ordenes, type Orden } from "./Ordenes";
import { SelectorTema } from "./Tema";

function useEstrecha(ancho: number) {
  const medio = () => matchMedia("(max-width: " + ancho + "px)");
  return useSyncExternalStore(
    (aviso) => {
      const consulta = medio();
      consulta.addEventListener("change", aviso);
      return () => consulta.removeEventListener("change", aviso);
    },
    () => medio().matches,
    () => false,
  );
}

const VerFolios = createContext(() => {});
export const useVerFolios = () => useContext(VerFolios);

function Plegar({ oculto, alternar }: { oculto: boolean; alternar: () => void }) {
  const texto = oculto ? "Mostrar expedientes" : "Ocultar expedientes";
  const Icono = oculto ? PanelLeftOpen : PanelLeftClose;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="plegar-expedientes"
          aria-label={texto}
          aria-controls="carril"
          aria-expanded={!oculto}
          onClick={alternar}
        >
          <Icono size={18} aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{texto}</TooltipContent>
    </Tooltip>
  );
}

interface Partes {
  children: ReactNode;
  folios?: ReactNode;
  carril?: ReactNode;
  cuenta?: ReactNode;
  historial?: ReactNode;
  titulo?: string;
  tituloPanel?: string;
  ordenes?: Orden[];
  nueva?: () => void;
  herramientas?: ReactNode;
}

function useInicio(nueva?: () => void) {
  const router = useRouter();
  return nueva ?? (() => router.push("/mesa"));
}

export function Marco({
  children,
  folios,
  carril,
  cuenta,
  historial,
  titulo = "Consulta",
  tituloPanel = "Folios",
  ordenes = [],
  nueva,
  herramientas,
}: Partes) {
  const menu = useDialogo();
  const carrilMovil = useEstrecha(760);
  const foliosMovil = useEstrecha(959);
  const [oculto, plegar] = useState(false);
  const alternar = () => plegar((v) => !v);
  const panel = useDialogo();
  const paleta = useRef<HTMLDialogElement>(null);
  const escritorio = useRef<HTMLElement>(null);
  const router = useRouter();
  const iniciar = useInicio(nueva);
  function abrirFolios() {
    if (escritorio.current?.offsetWidth) escritorio.current.focus();
    else panel.abrir();
  }
  const nombrePanel = tituloPanel.toLocaleLowerCase("es");
  const acciones = [
    { nombre: "Nueva consulta", ejecutar: iniciar },
    { nombre: "Buscar normas", ejecutar: () => router.push("/normas") },
    { nombre: "Ver " + nombrePanel, ejecutar: abrirFolios },
    ...ordenes,
  ];
  const contenidoFolios = folios ?? <SinFolios />;
  const contenidoCarril = (
    <>
      <div className="atajos">
        <button
          className="boton primario accion-nueva"
          onClick={() => {
            menu.cerrar();
            iniciar();
          }}
        >
          <SquarePen size={18} />
          Nueva consulta
        </button>
        <Link className="accion" href="/normas">
          <Search size={18} />
          Buscar normas
        </Link>
        {herramientas}
      </div>
      <nav aria-label="Expedientes" className="expedientes">
        <h2>
          <FolderOpen size={19} aria-hidden="true" />
          Expedientes
        </h2>
        {carril ?? (
          <p className="ayuda">
            Inicie sesión para reunir consultas, notas y tareas de un mismo asunto.
          </p>
        )}
      </nav>
      {historial}
      <div className="pie-carril">
        {cuenta}
        <Link className="accion" href="/metodo">
          <BookOpen size={18} />
          Cómo verificamos
        </Link>
      </div>
    </>
  );
  return (
    <VerFolios.Provider value={abrirFolios}>
      <div className="mesa" data-plegado={oculto}>
        <header className="barra">
          <button className="icono abrir-menu" onClick={menu.abrir} aria-label="Abrir expedientes">
            <Menu />
          </button>
          <div className="identidad">
            <Marca />
            <Plegar {...{ oculto, alternar }} />
          </div>
          <ChevronRight className="separador-barra" size={15} aria-hidden="true" />
          <span className="titulo-barra">{titulo}</span>
          <div className="controles">
            <Ordenes lista={acciones} referencia={paleta} />
            <Separator orientation="vertical" />
            <SelectorTema />
            <button
              className="icono abrir-folios"
              onClick={panel.abrir}
              aria-label={"Abrir " + nombrePanel}
            >
              <Files size={21} />
            </button>
          </div>
        </header>
        {!carrilMovil && (
          <div id="carril" className="carril" hidden={oculto}>
            {contenidoCarril}
          </div>
        )}
        <Division
          nombre={nombrePanel}
          lateral={
            foliosMovil ? undefined : (
              <aside className="folios" aria-label={tituloPanel} ref={escritorio} tabIndex={-1}>
                <h2 className="cabecera-folios">
                  <Files size={18} /> {tituloPanel}
                </h2>
                {contenidoFolios}
              </aside>
            )
          }
        >
          <main id="contenido" tabIndex={-1} className="centro">
            {children}
          </main>
        </Division>
      </div>
      {carrilMovil && (
        <Dialogo titulo="Expedientes" referencia={menu.referencia} clase="lateral izquierda">
          <div className="interior-lateral">{contenidoCarril}</div>
        </Dialogo>
      )}
      {foliosMovil && (
        <Dialogo titulo={tituloPanel} referencia={panel.referencia} clase="lateral derecha">
          <div className="interior-lateral">{contenidoFolios}</div>
        </Dialogo>
      )}
    </VerFolios.Provider>
  );
}
