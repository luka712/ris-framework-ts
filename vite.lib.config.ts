import {defineConfig} from "vite";

const externalPackages = [
    "gl-matrix",
    "ris-ktx2",
];

/**
 * Library build. The sample page stays on `vite.config.ts`.
 * Direct dependencies stay external so a consumer resolves them from its own install.
 * `ris-ktx2` is external too, so the consumer loads a single shared copy and its wasm.
 * Vite inlines the `?raw` GLSL imports into the emitted JavaScript.
 */
export default defineConfig({
    publicDir: false,
    build: {
        lib: {
            entry: "src/index.ts",
            formats: ["es"],
            fileName: "index",
        },
        outDir: "dist",
        emptyOutDir: true,
        minify: false,
        sourcemap: false,
        target: "es2022",
        rollupOptions: {
            external: (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`)),
        },
    },
});
