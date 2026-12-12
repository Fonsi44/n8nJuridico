import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
// Ninguna prueba puede seguir una URL de chat configurada en el entorno de trabajo.
process.env.CHAT_API_URL = "";
