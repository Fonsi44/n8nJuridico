import type { NextConfig } from "next";

const configuracion: NextConfig = {
  serverExternalPackages: ["pdfjs-dist", "sharp", "yauzl", "pdfkit", "fontkit", "docx"],
  outputFileTracingIncludes: {
    "/api/expedientes/*/exportar": [
      "./node_modules/@fontsource/{atkinson-hyperlegible,literata,noto-sans-math}/files/*-latin-{400,700}-normal.woff",
    ],
  },
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  experimental: { cpus: 2 },
};
export default configuracion;
