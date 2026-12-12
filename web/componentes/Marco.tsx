"use client";
import { createContext, useContext, useRef, useSyncExternalStore, type ReactNode } from "react";
import { BookOpen, Files, FolderOpen, Menu, SquarePen, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

function SinFolios() {
  return (
    <div className="sin-folios">
      <svg
        viewBox="0 0 106 108"
        width="104"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <g transform="rotate(-10 52 54)">
          <path fill="var(--papel)" d="M17 13h63v81H17z" />
        </g>
        <g transform="rotate(5 52 54)">
          <path fill="var(--hoja)" d="M25 9h48l15 15v70H25z" />
          <path d="M73 9v15h15M36 58h41m-41 7h41m-41 7h29" />
          <path d="M40 31q-6 4-5 12h7v-7h-5m15-5q-6 4-5 12h7v-7h-5" />
        </g>
      </svg>
      <h3>El texto de las citas</h3>
      <p>Seleccione un folio en la respuesta para leer el artículo y cotejar su redacción.</p>
      <Link href="/metodo">Cómo verificamos</Link>
    </div>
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
  const foliosMovil = useEstrecha(1100);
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
          className="boton primario"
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
        {carril ?? <p className="ayuda">Los asuntos de su despacho se organizan aquí.</p>}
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
      <div className="mesa">
        <header className="barra">
          <button className="icono abrir-menu" onClick={menu.abrir} aria-label="Abrir expedientes">
            <Menu />
          </button>
          <div className="identidad">
            <Marca />
          </div>
          <span className="titulo-barra">{titulo}</span>
          <div className="controles">
            <Ordenes lista={acciones} referencia={paleta} />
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
        {!carrilMovil && <div className="carril">{contenidoCarril}</div>}
        <main id="contenido" tabIndex={-1} className="centro">
          {children}
        </main>
        {!foliosMovil && (
          <aside className="folios" aria-label={tituloPanel} ref={escritorio} tabIndex={-1}>
            <h2 className="cabecera-folios">
              <Files size={19} />
              {tituloPanel}
            </h2>
            {contenidoFolios}
          </aside>
        )}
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
