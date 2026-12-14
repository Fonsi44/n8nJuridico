"use client";

// NUEVO-PORQUE: aislar el dibujo y la retirada del DOM del constructor puro y de la pantalla de alta.
import {
  useCallback,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { encode } from "uqr";
import { esSemillaTotp, uriTotp } from "../../lib/cuenta/uri-totp";

type Datos = { correo: string; semilla: string };

function dibujar(correo: string, semilla: string) {
  const uri = uriTotp(correo, semilla);
  if (!uri) return null;
  try {
    const { size, data } = encode(uri, { ecc: "M", border: 4 });
    let d = "";
    data.forEach((fila, y) =>
      fila.forEach((negro, x) => {
        if (negro) d += `M${x} ${y}h1v1h-1z`;
      }),
    );
    return { size, d };
  } catch {
    return null;
  }
}

function vaciarClave(clave: HTMLElement | null) {
  const texto = clave?.firstChild;
  if (texto) {
    texto.nodeValue = "";
    texto.remove();
  }
}

function vaciarTrazo(trazo: SVGPathElement | null) {
  if (!trazo) return;
  const atributo = trazo.getAttributeNode("d");
  if (atributo) {
    atributo.value = "";
    trazo.removeAttributeNode(atributo);
  }
}

// Hash por tabulación simple. Cada posición y símbolo ASCII válido tiene
// un valor aleatorio independiente. La huella de 64 bits pierde información
// de la semilla de 160 bits y solo es comparable dentro de esta instancia.
function crearRegistro() {
  const tabla = crypto.getRandomValues(new BigUint64Array(32 * 128));
  const descartes = new Set<bigint>();
  function identificar(semilla: string) {
    return Array.from(semilla).reduce(
      (huella, letra, i) => huella ^ tabla[i * 128 + letra.charCodeAt(0)],
      0n,
    );
  }
  return { identificar, descartes };
}

export function ClaveTotp({ correo, semilla }: Datos) {
  const id = useId();
  // El nodo confirmado activa el trabajo una sola vez, incluso con el montaje doble.
  const codigo = useRef<HTMLElement>(null);
  const [montada, marcarMontaje] = useState(false);
  const asociarClave = useCallback((nodo: HTMLElement | null) => {
    codigo.current = nodo;
    marcarMontaje(nodo !== null);
  }, []);
  const trazo = useRef<SVGPathElement>(null);
  const dibujo = useRef<ReturnType<typeof dibujar>>(null);
  const [lado, cambiarLado] = useState<number | null>(null);
  const [retirada, retirar] = useState(false);
  const descartada = useRef(false);
  const registro = useRef<ReturnType<typeof crearRegistro> | null>(null);
  const fallo = useRef(false);
  const valida = esSemillaTotp(semilla);

  // Suspense y Activity desconectan la disposición, pero mantienen la inserción.
  // La escucha dura hasta la salida, el cambio de reto o el desmontaje real.
  useInsertionEffect(() => {
    if (!valida) {
      descartada.current = false;
      return;
    }
    const { identificar, descartes } = (registro.current ??= crearRegistro());
    const reto = identificar(semilla);
    descartada.current = descartes.has(reto);
    if (descartada.current) return;
    function salir() {
      window.removeEventListener("pagehide", salir);
      descartes.add(reto);
      descartada.current = true;
      vaciarClave(codigo.current);
      vaciarTrazo(trazo.current);
      dibujo.current = null;
      retirar(true);
    }
    window.addEventListener("pagehide", salir);
    return () => {
      if (!descartada.current) window.removeEventListener("pagehide", salir);
    };
  }, [semilla, valida]);

  // Una pausa no cambia los datos ni autoriza otro intento tras un fallo.
  useInsertionEffect(() => {
    fallo.current = false;
  }, [correo, semilla]);

  useLayoutEffect(() => {
    // El evento durante una pausa puede adelantarse al commit de estado.
    if (retirada !== descartada.current) {
      retirar(descartada.current);
      return;
    }
    if (retirada) return;
    const clave = codigo.current;
    if (clave && montada) {
      clave.textContent = semilla;
      const qr = fallo.current ? null : dibujar(correo, semilla);
      fallo.current = qr === null;
      dibujo.current = qr;
      cambiarLado(qr?.size ?? 0);
    }
    return () => {
      vaciarClave(clave);
      dibujo.current = null;
    };
  }, [montada, correo, semilla, retirada]);

  // El cambio de tamaño puede montar un path nuevo antes de pintar.
  useLayoutEffect(() => {
    const nodo = trazo.current;
    if (nodo && dibujo.current) nodo.setAttribute("d", dibujo.current.d);
    return () => vaciarTrazo(nodo);
  }, [lado, montada, correo, semilla, retirada]);

  if (retirada) return null;
  if (!valida) return <p role="alert">Configuración inválida</p>;
  return (
    <>
      {lado === 0 && (
        <p role="alert">
          No se pudo generar el código QR. Introduzca la clave manualmente
        </p>
      )}
      {lado ? (
        <>
          <p>Escanee el código QR para añadir esta cuenta</p>
          <svg
            role="img"
            aria-label="Código QR para configurar el segundo factor"
            focusable="false"
            viewBox={`0 0 ${lado} ${lado}`}
            width={lado * 4}
            shapeRendering="crispEdges"
            style={{
              display: "block",
              marginInline: "auto",
              maxWidth: "100%",
              height: "auto",
            }}
          >
            {/* Fondo de acceso con respaldo autónomo. El relleno inicial de SVG es negro. */}
            <rect width="100%" height="100%" fill="var(--fondo-acceso, #fff)" />
            <path ref={trazo} fill="initial" stroke="none" />
          </svg>
          <p>¿No puede escanear? Introduzca esta clave</p>
        </>
      ) : null}
      <dl className="cuenta-campo" style={{ margin: 0 }}>
        <dt id={id}>Clave de configuración</dt>
        <dd aria-labelledby={id} style={{ margin: 0 }}>
          <code
            ref={asociarClave}
            style={{ overflowWrap: "anywhere", userSelect: "all" }}
          />
        </dd>
      </dl>
    </>
  );
}
