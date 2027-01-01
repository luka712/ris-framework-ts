import { describe, expect, it } from "vitest";
import { VkFormat } from "ris-ktx2";
import { TextureFormat, TextureUtilities } from "../src/api/index.ts";
import { WebGlConverter } from "../src/webgl/utilities/WebGlConverter.ts";
import { WebGpuConverter } from "../src/webgpu/utilities/WebGpuConverter.ts";
import { WebGlGraphicsDeviceFeatures } from "../src/webgl/WebGLGraphicsDeviceFeatures.ts";
import { WebGpuGraphicsDeviceFeatures } from "../src/webgpu/WebGpuGraphicsDeviceFeatures.ts";

// Every property is a distinct number, so a missing mapping shows as a throw, not as undefined.
const gl = new Proxy({}, { get: (_t, name) => String(name).split("").reduce((h, c) => h * 31 + c.charCodeAt(0), 7) }) as WebGL2RenderingContext;

const allWebGl = new WebGlGraphicsDeviceFeatures({ getExtension: () => ({}) } as unknown as WebGL2RenderingContext);
const allWebGpu = new WebGpuGraphicsDeviceFeatures(new Set(["texture-compression-bc", "texture-compression-etc2", "texture-compression-astc"]) as never);

describe("supportedTextureFormats", () => {
    it("WebGL lists only formats its converter maps, with a pixel format and type for the uncompressed ones", () => {
        for (const format of allWebGl.supportedTextureFormats) {
            expect(() => WebGlConverter.convertInternalFormat(gl, format), format).not.toThrow();
            if (!TextureUtilities.isCompressedTextureFormat(format)) {
                expect(() => WebGlConverter.convertToPixelFormat(gl, format), format).not.toThrow();
                expect(() => WebGlConverter.convertToTextureType(gl, format), format).not.toThrow();
            }
        }
    });

    it("WebGPU lists only formats its converter maps", () => {
        for (const format of allWebGpu.supportedTextureFormats) {
            expect(() => WebGpuConverter.convertTextureFormat(format), format).not.toThrow();
        }
    });

    it("WebGL has the RGB formats and WebGPU has the BGRA and packed formats", () => {
        expect(allWebGl.supportsTextureFormat(TextureFormat.RGB16_FLOAT)).toBe(true);
        expect(allWebGl.supportsTextureFormat(TextureFormat.RGB9E5_UFLOAT)).toBe(true);
        expect(allWebGl.supportsTextureFormat(TextureFormat.BGRA8_UNORM)).toBe(false);
        expect(allWebGpu.supportsTextureFormat(TextureFormat.BGRA8_UNORM_SRGB)).toBe(true);
        expect(allWebGpu.supportsTextureFormat(TextureFormat.RG11B10_UFLOAT)).toBe(true);
        expect(allWebGpu.supportsTextureFormat(TextureFormat.RGB8_UNORM)).toBe(false);
    });

    it("compressed formats need their feature", () => {
        const none = new WebGlGraphicsDeviceFeatures({ getExtension: () => null } as unknown as WebGL2RenderingContext);
        expect(none.supportsTextureFormat(TextureFormat.BC6H_RGB_FLOAT)).toBe(false);
        expect(none.supportsTextureFormat(TextureFormat.EAC_RG11_SNORM)).toBe(false);
        expect(none.supportsTextureFormat(TextureFormat.RGBA16_FLOAT)).toBe(true);
        expect(allWebGl.supportsTextureFormat(TextureFormat.BC6H_RGB_FLOAT)).toBe(true);
        expect(allWebGpu.supportsTextureFormat(TextureFormat.ETC2_RGB8A1_UNORM)).toBe(true);
    });

    it("converters throw for formats the backend cannot represent", () => {
        expect(() => WebGpuConverter.convertTextureFormat(TextureFormat.RGB8_UNORM)).toThrow("not implemented for WebGPU");
        expect(() => WebGlConverter.convertInternalFormat(gl, TextureFormat.BGRA8_UNORM)).toThrow("not implemented for WebGL2");
    });

    it("maps new formats to VkFormats and sizes them", () => {
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.R16G16_SFLOAT)).toBe(TextureFormat.RG16_FLOAT);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.BC6H_UFLOAT_BLOCK)).toBe(TextureFormat.BC6H_RGB_UFLOAT);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGBA16_FLOAT, 2, 2)).toBe(32);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGB32_FLOAT, 1, 1)).toBe(12);
        expect(TextureUtilities.getVRamSize(TextureFormat.R32_FLOAT, 2, 2)).toBe(16);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGBA8_SNORM, 2, 2)).toBe(16);
        expect(TextureUtilities.convertToSrgbVariant(TextureFormat.BGRA8_UNORM)).toBe(TextureFormat.BGRA8_UNORM_SRGB);
    });
});
