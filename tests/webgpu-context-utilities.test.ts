import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

// The converter and the context utilities import the whole API; only the texture format conversions are needed here.
vi.mock("../src/webgpu/utilities/WebGpuConverter", () => ({
    WebGpuConverter: {
        convertTextureFormat: (f: string) => f === "rgba8-unorm" ? "rgba8unorm" : f === "rgba8-unorm-srgb" ? "rgba8unorm-srgb" : "r32float",
        convertGpuTextureFormat: (f: string) => f === "rgba8unorm" ? "rgba8-unorm" : f === "bgra8unorm" ? "bgra8-unorm" : "undefined",
    },
}));
vi.mock("../src/api", () => ({TextureFormat: {}}));

import {WebGpuContextUtilities} from "../src/webgpu/utilities/WebGpuContextUtilities";

describe("WebGpuContextUtilities", () => {
    let utilities: WebGpuContextUtilities;
    let context: { configure: ReturnType<typeof vi.fn> };
    const device = {} as GPUDevice;

    beforeEach(() => {
        vi.stubGlobal("navigator", {gpu: {getPreferredCanvasFormat: () => "bgra8unorm"}});
        utilities = new WebGpuContextUtilities();
        context = {configure: vi.fn()};
    });

    afterEach(() => vi.unstubAllGlobals());

    it("uses the preferred canvas format when none is desired", () => {
        const result = utilities.configure(context as unknown as GPUCanvasContext, device);
        expect(context.configure).toHaveBeenCalledWith({device, format: "bgra8unorm", alphaMode: "opaque"});
        expect(result.textureFormat).toBe("bgra8-unorm");
    });

    it("uses the desired format, view formats and alpha mode", () => {
        const result = utilities.configure(context as unknown as GPUCanvasContext, device, "rgba8-unorm" as any, ["rgba8-unorm-srgb" as any], "premultiplied");
        expect(result.configuration).toEqual({device, format: "rgba8unorm", alphaMode: "premultiplied", viewFormats: ["rgba8unorm-srgb"]});
        expect(result.textureFormat).toBe("rgba8-unorm");
    });
});
