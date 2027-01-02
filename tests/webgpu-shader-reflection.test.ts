import { describe, expect, it } from "vitest";
import type { IFramework } from "../src/api/IFramework.ts";
import { VertexFormat } from "../src/api/geometry/VertexFormat.ts";
import WebGpuShaderModule from "../src/webgpu/shader/WebGpuShaderModule.ts";

function load(shader: string): WebGpuShaderModule {
    const device = {
        pushErrorScope() {},
        popErrorScope: async () => null,
        createShaderModule() { return {}; },
    };
    return new WebGpuShaderModule({ graphicsDevice: { device } } as unknown as IFramework, shader);
}

const meshInputs = [
    { name: "position", format: VertexFormat.FLOAT_32X3, location: 0, size: 1 },
    { name: "color", format: VertexFormat.FLOAT_32X4, location: 1, size: 1 },
    { name: "texCoord", format: VertexFormat.FLOAT_32X2, location: 2, size: 1 },
];

describe("WebGPU shader reflection", () => {
    it("reflects the unlit shader, including vertex and fragment uniforms", () => {
        expect(load("unlit_material").reflection).toEqual({
            inputs: meshInputs,
            activeUniformBlocks: [
                { name: "projectionView", blockSize: 64, group: 0, location: 0 },
                { name: "model", blockSize: 64, group: 0, location: 1 },
                { name: "material", blockSize: 16, group: 2, location: 2 },
            ],
        });
    });

    it("reflects the sprite shader", () => {
        expect(load("sprite").reflection).toEqual({
            inputs: meshInputs,
            activeUniformBlocks: [
                { name: "projectionView", blockSize: 64, group: 0, location: 0 },
            ],
        });
    });

    it("returns no vertex inputs for a compute shader", () => {
        const reflection = load("downsample_texture").reflection;
        expect(reflection.inputs).toEqual([]);
        expect(reflection.activeUniformBlocks).toEqual([
            { name: "params", blockSize: 24, group: 0, location: 2 },
        ]);
    });
});
