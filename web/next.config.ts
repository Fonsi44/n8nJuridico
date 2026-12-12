import type { NextConfig } from "next";

const configuracion: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  experimental: { cpus: 2 },
};
export default configuracion;
