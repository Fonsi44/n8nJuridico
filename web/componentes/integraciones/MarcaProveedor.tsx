import { getImageProps } from "next/image";

type Marca = "google" | "microsoft" | "google-drive";

// En el HTML inicial, el estilo que añade Image al PNG lo bloquea la CSP.
// Igual que en Fotografia, conservar las propiedades de Next sin ese estilo.
// El nombre de la marca ya está en el texto de la acción.
export function MarcaProveedor({ marca }: { marca: Marca }) {
  const lado = marca === "microsoft" ? 21 : 20;
  const { props } = getImageProps({
    src: "/proveedores/" + marca + ".png",
    width: lado,
    height: lado,
    alt: "",
    unoptimized: true,
  });
  return (
    <picture className="simbolo-proveedor">
      <img {...props} style={undefined} alt="" />
    </picture>
  );
}
