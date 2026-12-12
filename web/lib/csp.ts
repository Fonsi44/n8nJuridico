type Opciones = { nonce: string; desarrollo: boolean; googleDrive: boolean };

// Con strict-dynamic, los scripts que inserta nuestro código ya nonceado (p. ej. el cargador del Picker) se permiten;
// los hosts de script solo se declaran por compatibilidad con navegadores sin strict-dynamic.
export function politicaSeguridad({ nonce, desarrollo, googleDrive }: Opciones) {
  const picker = googleDrive;
  const directivas: string[] = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'" + (desarrollo ? " 'unsafe-eval'" : "") + (picker ? " https://apis.google.com" : ""),
    "style-src 'self' " + (desarrollo ? "'unsafe-inline'" : "'nonce-" + nonce + "'") + (picker ? " https://www.gstatic.com" : ""),
    "img-src 'self' data: blob:" + (picker ? " https://*.googleusercontent.com https://ssl.gstatic.com https://www.gstatic.com" : ""),
    "font-src 'self'" + (picker ? " https://fonts.gstatic.com" : ""),
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (picker) {
    directivas.push("frame-src https://docs.google.com https://content.googleapis.com");
    directivas.push("connect-src 'self' https://www.googleapis.com https://apis.google.com");
  }
  return directivas.join("; ");
}
