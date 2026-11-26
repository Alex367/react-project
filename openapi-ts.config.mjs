/** @type {import('@hey-api/openapi-ts').UserConfig} */
export default {
    input: "./src/api/shared/openapi.yaml",
    output: {
        path: "./src/api/shared/schema",
        postProcess: ["prettier"],
    },
    plugins: [
        {
            name: "@hey-api/client-axios",
        },
    ],
};
