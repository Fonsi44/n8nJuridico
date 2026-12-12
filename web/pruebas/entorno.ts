import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
// Ninguna prueba puede seguir una URL de chat configurada en el entorno de trabajo.
process.env.CHAT_API_URL = "";
process.env.WEB_GOOGLE_DRIVE = "0";
process.env.WEB_ONEDRIVE = "0";
process.env.WEB_MOTOR = "0";
process.env.WEB_PREGUNTAR_DOCUMENTO = "0";
process.env.WEB_ALMACEN_DIR = "";
process.env.WEB_LIMITE_DOCUMENTO_MB = "1";
