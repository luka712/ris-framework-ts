import { describe, expect, it } from "vitest";
import { KtxTranscodeFormat, VkFormat } from "ris-ktx2";
import { TextureFormat, TextureUtilities } from "../src/api/index.ts";
import { WebGlConverter } from "../src/webgl/utilities/WebGlConverter.ts";
import { WebGpuConverter } from "../src/webgpu/utilities/WebGpuConverter.ts";
import { WebGlGraphicsDeviceFeatures } from "../src/webgl/WebGLGraphicsDeviceFeatures.ts";
import { WebGpuGraphicsDeviceFeatures } from "../src/webgpu/WebGpuGraphicsDeviceFeatures.ts";

const gl = { R8: 0x8229, RG8: 0x822B, RED: 0x1903, RG: 0x8227, UNSIGNED_BYTE: 0x1401 } as WebGL2RenderingContext;

describe("one and two channel formats", () => {
    it("maps to WebGPU formats", () => {
        expect(WebGpuConverter.convertTextureFormat(TextureFormat.R8_UNORM)).toBe("r8unorm");
        expect(WebGpuConverter.convertTextureFormat(TextureFormat.RG8_UNORM)).toBe("rg8unorm");
        expect(WebGpuConverter.convertTextureFormat(TextureFormat.BC4_R_UNORM)).toBe("bc4-r-unorm");
        expect(WebGpuConverter.convertTextureFormat(TextureFormat.BC5_RG_UNORM)).toBe("bc5-rg-unorm");
        expect(WebGpuConverter.convertTextureFormat(TextureFormat.EAC_R11_UNORM)).toBe("eac-r11unorm");
        expect(WebGpuConverter.convertTextureFormat(TextureFormat.EAC_RG11_UNORM)).toBe("eac-rg11unorm");
        expect(WebGpuConverter.convertGpuTextureFormat("rg8unorm")).toBe(TextureFormat.RG8_UNORM);
    });

    it("maps to WebGL formats", () => {
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.R8_UNORM)).toBe(gl.R8);
        expect(WebGlConverter.convertToPixelFormat(gl, TextureFormat.RG8_UNORM)).toBe(gl.RG);
        expect(WebGlConverter.convertToTextureType(gl, TextureFormat.R8_UNORM)).toBe(gl.UNSIGNED_BYTE);
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.BC4_R_UNORM)).toBe(0x8DBB);
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.BC5_RG_UNORM)).toBe(0x8DBD);
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.EAC_R11_UNORM)).toBe(0x9270);
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.EAC_RG11_UNORM)).toBe(0x9272);
    });

    it("maps KTX2 vkFormats, transcode targets and sizes", () => {
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.R8G8_UNORM)).toBe(TextureFormat.RG8_UNORM);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.BC4_UNORM_BLOCK)).toBe(TextureFormat.BC4_R_UNORM);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.EAC_R11G11_UNORM_BLOCK)).toBe(TextureFormat.EAC_RG11_UNORM);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.BC5_RG_UNORM)).toBe(KtxTranscodeFormat.BC5_RG);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.EAC_R11_UNORM)).toBe(KtxTranscodeFormat.ETC2_EAC_R11);
        expect(TextureUtilities.getVRamSize(TextureFormat.R8_UNORM, 3, 3)).toBe(9);
        expect(TextureUtilities.getVRamSize(TextureFormat.RG8_UNORM, 2, 2)).toBe(8);
        expect(TextureUtilities.getVRamSize(TextureFormat.BC4_R_UNORM, 4, 4)).toBe(8);
        expect(TextureUtilities.getVRamSize(TextureFormat.EAC_RG11_UNORM, 4, 4)).toBe(16);
        expect(TextureUtilities.isCompressedTextureFormat(TextureFormat.BC5_RG_UNORM)).toBe(true);
        expect(TextureUtilities.isCompressedTextureFormat(TextureFormat.R8_UNORM)).toBe(false);
    });

    it("detects support from the compression features", () => {
        const webgl = (extensions: string[]) => ({
            getExtension: (name: string) => (extensions.includes(name) ? {} : null),
        }) as unknown as WebGL2RenderingContext;

        const none = new WebGlGraphicsDeviceFeatures(webgl([]));
        expect(none.supportsTextureFormat(TextureFormat.R8_UNORM)).toBe(true);
        expect(none.supportsTextureFormat(TextureFormat.RG8_UNORM)).toBe(true);
        expect(none.supportsTextureFormat(TextureFormat.BC4_R_UNORM)).toBe(false);

        const rgtc = new WebGlGraphicsDeviceFeatures(webgl(["EXT_texture_compression_rgtc"]));
        expect(rgtc.supportsTextureCompressionRGTC).toBe(true);
        expect(rgtc.supportsTextureFormat(TextureFormat.BC5_RG_UNORM)).toBe(true);

        const etc = new WebGlGraphicsDeviceFeatures(webgl(["WEBGL_compressed_texture_etc"]));
        expect(etc.supportsTextureFormat(TextureFormat.EAC_RG11_UNORM)).toBe(true);

        const bc = new WebGpuGraphicsDeviceFeatures(new Set(["texture-compression-bc"]) as unknown as GPUSupportedFeatures);
        expect(bc.supportsTextureCompressionRGTC).toBe(true);
        expect(bc.supportsTextureFormat(TextureFormat.BC4_R_UNORM)).toBe(true);
    });
});
