/// <reference types="vite/client" />

/** App env vars: inlined at build time via `import.meta.env`, injected at runtime via `globalThis._env_` (env.js). */
interface AppEnv {
    readonly VITE_APP_BACKEND_URL?: string;
    readonly VITE_APP_EMPLOYEE_ACCESS_CODE?: string;
    readonly VITE_APP_GOOGLE_MAPS_API_KEY?: string;
}

interface ImportMetaEnv extends AppEnv {}

declare var _env_: AppEnv | undefined;
