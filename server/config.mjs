import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE_PATH = "./data/staffhappens.sqlite";
const DB_PATH = path.resolve(__dirname, DB_FILE_PATH);
const SESSION_FILES_DIR = path.resolve(__dirname, "./sessions");

export const CONFIG = {
  APP_PORT: process.env.PORT || 5000,
  DB_NAME: process.env.DB_NAME || DB_PATH,
  SESSION_DB_DIR: SESSION_FILES_DIR,
};
