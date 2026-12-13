import { randomBytes } from "node:crypto";
import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
// Ninguna prueba puede seguir una URL de chat configurada en el entorno de trabajo.
process.env.CHAT_API_URL = "";
process.env.WEB_TOKEN_KEY = randomBytes(32).toString("base64");
process.env.AUTH_SECRET = randomBytes(40).toString("base64");
for (const variable of [
  "AUTH_GOOGLE_ID",
  "AUTH_GOOGLE_SECRET",
  "AUTH_MICROSOFT_ENTRA_ID_ID",
  "AUTH_MICROSOFT_ENTRA_ID_SECRET",
  "WEB_GOOGLE_PICKER_KEY",
])
  process.env[variable] = "";
process.env.WEB_GOOGLE_DRIVE = "0";
process.env.WEB_ONEDRIVE = "0";
process.env.WEB_GOOGLE_CALENDAR = "0";
process.env.WEB_OUTLOOK_CALENDAR = "0";
process.env.WEB_GMAIL = "0";
process.env.WEB_OUTLOOK = "0";
process.env.WEB_GOOGLE_DOCS = "0";
process.env.WEB_ONEDRIVE_WORD = "0";
process.env.WEB_GOOGLE_CONTACTS = "0";
process.env.WEB_OUTLOOK_CONTACTS = "0";
process.env.WEB_GOOGLE_TASKS = "0";
process.env.WEB_MICROSOFT_TODO = "0";
process.env.WEB_GOOGLE_MEET = "0";
process.env.WEB_MICROSOFT_TEAMS = "0";
process.env.WEB_MOTOR = "0";
process.env.WEB_PREGUNTAR_DOCUMENTO = "0";
process.env.WEB_ALMACEN_DIR = "";
process.env.WEB_LIMITE_DOCUMENTO_MB = "1";
