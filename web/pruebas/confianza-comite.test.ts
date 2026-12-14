import { expect, test, vi } from "vitest";

// Referencia editorial independiente del esquema, la página y el serializador.
const esperado = `Centro de confianza
Borrador para evaluación. No envíe expedientes ni datos personales.
Fecha de corte de la ficha · 2026-12-14

Ubicación de los datos
Pendiente de verificar
Falta acreditar el destino de los datos al consultar legislación, almacenar documentos y generar respuestas mediante inferencia. Compruebe las regiones efectivas y las transferencias de cada función.

Subencargados
Pendiente de verificar
Falta documentar la relación contractual con los subencargados. Pida la lista por servicio y compruebe qué datos recibe cada uno y con qué finalidad.

Uso de datos y entrenamiento
Pendiente de verificar
Faltan las condiciones de uso de los datos por servicio. Revise si se utilizan para el entrenamiento de modelos y qué condiciones de conservación se aplican.

Cifrado
Pendiente de verificar
El código local cifra las credenciales de integración. Para los expedientes, pida pruebas del cifrado en tránsito, en reposo y en las copias de seguridad.

Acceso a la cuenta
Comprobado en local
En el código local, la sesión de la cuenta se abre al confirmar el segundo factor. Falta verificar el despliegue y el inicio de sesión único del despacho. Solicite una demostración de ambos controles en el entorno de uso.

Conservación y borrado
Pendiente de aprobación
Falta aprobar los plazos de conservación y el procedimiento de borrado por clase de dato. Revise por separado consultas, expedientes, registros y copias de seguridad.

Gestión de incidentes
Pendiente de aprobación
Falta aprobar el procedimiento ante incidentes. Compruebe quién investiga, cómo se contiene el daño y cómo se avisa al despacho.

Contacto
Pendiente de aprobación
Falta aprobar el canal de contacto. Confirme la identidad del responsable y la vía para comunicar una incidencia antes de compartir información.

Revisión independiente
Pendiente de verificar
La prueba de intrusión independiente y las certificaciones están sin acreditar. Solicite los informes y compruebe el alcance, la fecha y las correcciones pendientes.

Accesibilidad
Pendiente de verificar
El objetivo es WCAG 2.2 AA. Falta la revisión manual. Pruebe la navegación por teclado y descargue la ficha de texto para leerla sin conexión.
`;

const opciones = { timeout: 35_000 };
test(
  "el comité recibe el texto completo en UTF-8 y un solo salto final",
  opciones,
  async () => {
    const { GET } = await import("../app/metodo/confianza/comite/route");
    const { textoComite } = await import("../lib/metodo/confianza");
    const respuesta = GET();
    expect(respuesta.status).toBe(200);
    expect(Object.fromEntries(respuesta.headers)).toEqual({
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": 'attachment; filename="cotejo-confianza.txt"',
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
    });
    expect(textoComite()).toBe(esperado);
    const bytes = new Uint8Array(await respuesta.arrayBuffer());
    expect(bytes).toEqual(new TextEncoder().encode(esperado));
    const texto = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    expect(texto).toContain("evaluación");
    expect(texto).toMatch(/[^\n]\n$/);
    expect(texto).not.toMatch(/[<>\r]|https?:|javascript:/i);
  },
);

test(
  "la hora, los parámetros y las cookies de la visita no alteran la ficha",
  opciones,
  async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      for (const anio of [2020, 2040]) {
        vi.setSystemTime(new Date(anio, 0, 1));
        vi.resetModules();
        const { GET } = await import("../app/metodo/confianza/comite/route");
        const visita = new Request(
          "https://ejemplo.invalid/metodo/confianza/comite?dato=" + anio,
          {
            headers: { cookie: "sesion=privada" + anio },
          },
        );
        const atender: (peticion: Request) => Response = GET;
        expect(await atender(visita).text()).toBe(esperado);
      }
    } finally {
      vi.useRealTimers();
    }
  },
);
