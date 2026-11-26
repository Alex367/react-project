// vitest/config extends Vite's defineConfig typing with the `test` block
import { coverageConfigDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
    plugins: [react(), tsconfigPaths()],
    server: {
        port: 3000,
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "./src/test/config/setupTests.ts",
        coverage: {
            // Generated API client is not ours to test; keep the numbers about our code.
            exclude: [...coverageConfigDefaults.exclude, "src/api/shared/schema/**"],
        },
    },
});
