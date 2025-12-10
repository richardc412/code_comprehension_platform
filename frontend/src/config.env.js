// This file is named with an extra .env to avoid overlapping with any other configs. Because Jest tests mock imports
// based on regex like ^../config$. So if this file is just named as config.js, Jest will override other configs including
// its own, which would cause errors when run `npm test`, like "TypeError: (0 , _allUtils.getConfig) is not a function"
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
export const ENV_VER = import.meta.env.VITE_ENV_VER;