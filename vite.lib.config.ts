import {readFileSync} from "node:fs";
import {defineConfig, type Plugin} from "vite";
import {stubRisKtx2NodeModule} from "./vite.config.ts";

const externalPackages = [
    "gl-matrix",
];

/**
 * Keeps libktx.wasm out of dist/index.js.
 *
 * ris-ktx2's dist loads the wasm with `new URL("./libktx.wasm", import.meta.url)`, but Vite always inlines assets in
 * library mode (a 1.7 MB base64 `data:` URL). This hides that URL from Vite, emits the file as dist/libktx.wasm, and
 * writes the same `new URL("./libktx.wasm", import.meta.url)` back into the built chunk, so it resolves next to
 * dist/index.js and a consumer's bundler can still pick it up. Apps that cannot (esbuild IIFE, webviews) pass
 * `wasmUrl` to ris-ktx2's `initializeAsync` or alias `import.meta.url`.
 */
function emitRisKtx2Wasm(): Plugin {
    const source = /new\s+URL\(\s*(["'])\.\/libktx\.wasm\1\s*,\s*import\.meta\.url\s*\)/;
    const placeholder = /new\s+URL\(\s*__RIS_KTX2_WASM__\s*,\s*import\.meta\.url\s*\)/g;
    let replaced = 0;
    return {
        name: "emit-ris-ktx2-wasm",
        apply: "build",
        enforce: "pre",
        transform(code, id) {
            const file = id.replaceAll("\\", "/").split("?")[0];
            if (!/\/ris-ktx2(-ts)?\/dist\/[^/]+\.js$/.test(file) || !source.test(code)) {
                return null;
            }
            return code.replace(source, "new URL(__RIS_KTX2_WASM__, import.meta.url)");
        },
        renderChunk(code) {
            return code.replace(placeholder, () => {
                replaced++;
                return 'new URL("./libktx.wasm", import.meta.url)';
            });
        },
        generateBundle() {
            if (replaced === 0) {
                this.error("emit-ris-ktx2-wasm: the libktx.wasm URL of ris-ktx2 was not found in any chunk.");
            }
            this.emitFile({
                type: "asset",
                fileName: "libktx.wasm",
                source: readFileSync(new URL("./node_modules/ris-ktx2/dist/libktx.wasm", import.meta.url)),
            });
        },
    };
}

/**
 * Library build. The sample page stays on `vite.config.ts`.
 * Direct dependencies stay external so a consumer resolves them from its own install.
 * `ris-ktx2` is bundled with the Node loader stubbed out and its libktx.wasm emitted as dist/libktx.wasm. Its published entry has no
 * browser export, and a consumer Vite build otherwise fails on `node:fs`.
 * Vite inlines the `?raw` GLSL imports into the emitted JavaScript.
 */
export default defineConfig({
    plugins: [stubRisKtx2NodeModule(), emitRisKtx2Wasm()],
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
