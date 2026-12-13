"use client";
import { Menu, ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Dialogo, useDialogo } from "./Dialogo";
import { Button } from "./ui/button";

const rutas = [
  { nombre: "Expedientes", href: "/#expedientes" },
  { nombre: "Normas", href: "/normas" },
  { nombre: "Cómo verificamos", href: "/metodo" },
];

export function Navegacion({ precios }: { precios: boolean }) {
  const menu = useDialogo();
  const ruta = usePathname();
  const enlaces = precios ? [...rutas, { nombre: "Precios", href: "/precios" }] : rutas;
  const activo = (href: string) => ruta === href || ruta.startsWith(href + "/");
  return (
    <>
      {enlaces.map(({ nombre, href }) => (
        <Link
          className="accion enlace-metodo"
          key={href}
          href={href}
          aria-current={activo(href) ? "page" : undefined}
        >
          {nombre}
        </Link>
      ))}
      <Button
        variant="ghost"
        size="icon"
        className="ver-navegacion"
        onClick={menu.abrir}
        aria-haspopup="dialog"
        aria-label="Abrir navegación"
      >
        <Menu size={21} />
      </Button>
      <Dialogo titulo="Navegación" clase="navegacion-compacta" referencia={menu.referencia}>
        {enlaces.map(({ nombre, href }) => (
          <Link
            className="entre"
            key={href}
            href={href}
            aria-current={activo(href) ? "page" : undefined}
            onClick={menu.cerrar}
          >
            {nombre}
            <ArrowRight size={18} />
          </Link>
        ))}
      </Dialogo>
    </>
  );
}
