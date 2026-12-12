import { getImageProps } from "next/image";

type Imagen = {
  src: string;
  width: number;
  height: number;
  sizes: string;
  alt: string;
  className?: string;
  principal?: boolean;
};

export function Fotografia({ principal, alt, ...imagen }: Imagen) {
  // Conserva las variantes de tamaño de Next sin el estilo en línea que bloquea la CSP.
  const { props } = getImageProps({
    ...imagen,
    alt,
    loading: principal ? "eager" : "lazy",
    fetchPriority: principal ? "high" : "auto",
  });
  return (
    <picture>
      <img {...props} style={undefined} alt={alt} />
    </picture>
  );
}
