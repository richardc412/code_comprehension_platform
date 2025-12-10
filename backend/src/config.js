import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve as resolvePath } from 'path';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Load root .env file using abs path. Backend .env file does not need explict loading, but it seems good practice to do that?
dotenv.config({ path: resolvePath(__dirname, '../../.env') });

export const FRONTEND_URL = process.env.FRONTEND_URL;
export const LLM_SERVICE = process.env.LLM_SERVICE;
export const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;