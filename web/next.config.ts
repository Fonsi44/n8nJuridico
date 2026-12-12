import type { NextConfig } from "next";

const configuracion: NextConfig = {
  serverExternalPackages: ["pdfjs-dist", "sharp", "yauzl", "pdfkit", "fontkit", "docx"],
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  experimental: { cpus: 2 },
};
export default configuracion;
