import { createRemoteJWKSet, decodeJwt, jwtVerify } from "jose";
import { z } from "zod";
import { retoIdentidad, type Servicio } from "./servicios";
import { permitirProveedor } from "./red";

const personal = "9188040d-6c67-4c5b-b112-36a304b66dad";
const clavesGoogle = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"), {
  timeoutDuration: 8000,
});
const inquilino = z.uuid();
async function verificar(token: string, s: Servicio, cliente: string) {
  const opciones = {
    algorithms: ["RS256"],
    audience: cliente,
    requiredClaims: ["sub", "exp", "iat", "nonce"],
    maxTokenAge: 600,
    clockTolerance: 15,
  };
  if (s.proveedor === "google") {
    const { payload } = await jwtVerify(token, clavesGoogle, {
      ...opciones,
      issuer: ["https://accounts.google.com", "accounts.google.com"],
    });
    return { payload, prefijo: "" };
  }
  // El dato aún sin verificar solo determina el UUID de la ruta oficial.
  const tid = inquilino.parse(decodeJwt(token).tid);
  if (s.servicio === "onedrive" && tid !== personal) throw Error();
  const raiz = "https://login.microsoftonline.com/" + tid;
  const claves = createRemoteJWKSet(new URL(raiz + "/discovery/v2.0/keys"), { timeoutDuration: 8000 });
  const { payload } = await jwtVerify(token, claves, { ...opciones, issuer: raiz + "/v2.0" });
  if (payload.tid !== tid) throw Error();
  return { payload, prefijo: tid + ":" };
}

export async function verificarSujeto(
  respuesta: unknown,
  s: Servicio,
  cliente: string,
  verificador: string,
) {
  const { id_token } = z.object({ id_token: z.string().min(1).max(16_384) }).parse(respuesta);
  permitirProveedor();
  const { payload, prefijo } = await verificar(id_token, s, cliente);
  if (payload.nonce !== retoIdentidad(verificador)) throw Error();
  if (payload.azp !== undefined && payload.azp !== cliente) throw Error();
  if (Array.isArray(payload.aud) && payload.aud.length > 1 && payload.azp !== cliente) throw Error();
  return prefijo + z.string().min(1).max(200).parse(payload.sub);
}
