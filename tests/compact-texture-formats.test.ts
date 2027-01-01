import { describe, expect, it } from "vitest";
import { KtxTranscodeFormat, VkFormat } from "ris-ktx2";
import { TextureFormat, TextureUtilities } from "../src/api/index.ts";
import { WebGlConverter } from "../src/webgl/utilities/WebGlConverter.ts";
import { WebGpuConverter } from "../src/webgpu/utilities/WebGpuConverter.ts";
import { WebGlUtilities } from "../src/webgl/utilities/WebGlUtilities.ts";
import { WebGlGraphicsDeviceFeatures } from "../src/webgl/WebGLGraphicsDeviceFeatures.ts";
import { WebGpuGraphicsDeviceFeatures } from "../src/webgpu/WebGpuGraphicsDeviceFeatures.ts";

const C = {
    TEXTURE_2D: 1, TEXTURE_2D_ARRAY: 2, TEXTURE_CUBE_MAP: 3,
    TEXTURE_CUBE_MAP_POSITIVE_X: 4, TEXTURE_CUBE_MAP_NEGATIVE_X: 5,
    TEXTURE_CUBE_MAP_POSITIVE_Y: 6, TEXTURE_CUBE_MAP_NEGATIVE_Y: 7,
    TEXTURE_CUBE_MAP_POSITIVE_Z: 8, TEXTURE_CUBE_MAP_NEGATIVE_Z: 9,
    RGB: 10, RGBA: 11, RGB565: 12, RGBA4: 13, RGB5_A1: 14, RGB10_A2: 15,
    UNSIGNED_BYTE: 20, UNSIGNED_SHORT_5_6_5: 21, UNSIGNED_SHORT_4_4_4_4: 22, UNSIGNED_SHORT_5_5_5_1: 23,
    UNSIGNED_INT_2_10_10_10_REV: 24,
} as const;

interface Upload { type: number; pixels: unknown; }

function createGl(): { gl: WebGL2RenderingContext; uploads: Upload[] } {
    const uploads: Upload[] = [];
    const record = (...args: unknown[]) => { uploads.push({ type: args[args.length - 2] as number, pixels: args[args.length - 1] }); };
    const gl = { ...C, createTexture: () => ({}), bindTexture() {}, texStorage2D() {}, texStorage3D() {}, pixelStorei() {}, texParameteri() {},
        texSubImage2D: record, texSubImage3D: record } as unknown as WebGL2RenderingContext;
    return { gl, uploads };
}

const allWebGl = new WebGlGraphicsDeviceFeatures({ getExtension: () => ({}) } as unknown as WebGL2RenderingContext);
const allWebGpu = new WebGpuGraphicsDeviceFeatures(new Set(["texture-compression-bc", "texture-compression-etc2", "texture-compression-astc"]) as never);
const utilities = WebGlUtilities.texture;

describe("WebGL2 compact texture formats", () => {
    it("maps RGB565, RGBA4 and RGB5A1 to WebGL internal formats, pixel formats and packed types", () => {
        const gl = C as unknown as WebGL2RenderingContext;
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.RGB565_UNORM)).toBe(C.RGB565);
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.RGBA4_UNORM)).toBe(C.RGBA4);
        expect(WebGlConverter.convertInternalFormat(gl, TextureFormat.RGB5A1_UNORM)).toBe(C.RGB5_A1);
        expect(WebGlConverter.convertToPixelFormat(gl, TextureFormat.RGB565_UNORM)).toBe(C.RGB);
        expect(WebGlConverter.convertToPixelFormat(gl, TextureFormat.RGBA4_UNORM)).toBe(C.RGBA);
        expect(WebGlConverter.convertToPixelFormat(gl, TextureFormat.RGB5A1_UNORM)).toBe(C.RGBA);
        expect(WebGlConverter.convertToTextureType(gl, TextureFormat.RGB565_UNORM)).toBe(C.UNSIGNED_SHORT_5_6_5);
        expect(WebGlConverter.convertToTextureType(gl, TextureFormat.RGBA4_UNORM)).toBe(C.UNSIGNED_SHORT_4_4_4_4);
        expect(WebGlConverter.convertToTextureType(gl, TextureFormat.RGB5A1_UNORM)).toBe(C.UNSIGNED_SHORT_5_5_5_1);
    });

    it("is supported on WebGL but not on WebGPU", () => {
        for (const format of [TextureFormat.RGB565_UNORM, TextureFormat.RGBA4_UNORM, TextureFormat.RGB5A1_UNORM]) {
            expect(allWebGl.supportsTextureFormat(format), format).toBe(true);
            expect(allWebGpu.supportsTextureFormat(format), format).toBe(false);
            expect(() => WebGpuConverter.convertTextureFormat(format), format).toThrow();
        }
    });

    it("sizes compact formats at 2 or 4 bytes per pixel", () => {
        expect(TextureUtilities.getVRamSize(TextureFormat.RGB565_UNORM, 2, 2)).toBe(8);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGBA4_UNORM, 2, 2)).toBe(8);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGB5A1_UNORM, 2, 2)).toBe(8);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGB10A2_UNORM, 2, 2)).toBe(16);
    });

    it("maps the packed Vulkan formats both ways", () => {
        const pairs: [VkFormat, TextureFormat][] = [
            [VkFormat.R5G6B5_UNORM_PACK16, TextureFormat.RGB565_UNORM],
            [VkFormat.R4G4B4A4_UNORM_PACK16, TextureFormat.RGBA4_UNORM],
            [VkFormat.R5G5B5A1_UNORM_PACK16, TextureFormat.RGB5A1_UNORM],
        ];
        for (const [vk, format] of pairs) {
            expect(TextureUtilities.convertVkFormatToTextureFormat(vk)).toBe(format);
        }
    });

    it("is not a Basis transcode target, since ris-ktx2 transcodeBasis does not support RGB565 or RGBA4444", () => {
        for (const format of [TextureFormat.RGB565_UNORM, TextureFormat.RGBA4_UNORM, TextureFormat.RGB5A1_UNORM]) {
            expect(() => TextureUtilities.convertTextureFormatToKtxTranscodeFormat(format), format).toThrow("Not implemented");
        }
        expect(TextureUtilities.convertKtxTranscodeFormatToVkFormat(KtxTranscodeFormat.RGBA4444)).toBe(VkFormat.R4G4B4A4_UNORM_PACK16);
    });

    it("uploads 2D compact data as Uint16Array with the packed type", () => {
        const cases: [TextureFormat, number][] = [
            [TextureFormat.RGB565_UNORM, C.UNSIGNED_SHORT_5_6_5],
            [TextureFormat.RGBA4_UNORM, C.UNSIGNED_SHORT_4_4_4_4],
            [TextureFormat.RGB5A1_UNORM, C.UNSIGNED_SHORT_5_5_5_1],
        ];
        for (const [format, type] of cases) {
            const { gl, uploads } = createGl();
            utilities.createTexture2D(gl, 2, 2, [new Uint8Array(8)], format);
            expect(uploads.length, format).toBe(1);
            expect(uploads[0].type, format).toBe(type);
            expect(uploads[0].pixels, format).toBeInstanceOf(Uint16Array);
            expect((uploads[0].pixels as Uint16Array).length, format).toBe(4);
        }
    });

    it("uploads 2D RGB10A2 data as Uint32Array", () => {
        const { gl, uploads } = createGl();
        utilities.createTexture2D(gl, 2, 2, [new Uint8Array(16)], TextureFormat.RGB10A2_UNORM);
        expect(uploads[0].type).toBe(C.UNSIGNED_INT_2_10_10_10_REV);
        expect(uploads[0].pixels).toBeInstanceOf(Uint32Array);
    });

    it("keeps UNSIGNED_BYTE and the original data for RGBA8 and image sources", () => {
        const { gl, uploads } = createGl();
        const data = new Uint8Array(16);
        utilities.createTexture2D(gl, 2, 2, [data], TextureFormat.RGBA8_UNORM);
        expect(uploads[0].type).toBe(C.UNSIGNED_BYTE);
        expect(uploads[0].pixels).toBe(data);

        const image = { width: 2, height: 2 } as unknown as HTMLImageElement;
        utilities.createTexture2D(gl, 2, 2, [image], TextureFormat.RGBA4_UNORM);
        expect(uploads[1].type).toBe(C.UNSIGNED_BYTE);
        expect(uploads[1].pixels).toBe(image);
    });

    it("uploads array and cube compact data as Uint16Array", () => {
        const array = createGl();
        utilities.createTexture2DArray(array.gl, 2, 2, 1, [[new Uint8Array(8)]], TextureFormat.RGBA4_UNORM);
        expect(array.uploads.length).toBe(1);
        expect(array.uploads[0].type).toBe(C.UNSIGNED_SHORT_4_4_4_4);
        expect(array.uploads[0].pixels).toBeInstanceOf(Uint16Array);

        const cube = createGl();
        const face = () => new Uint8Array(8);
        utilities.createCubeTexture(cube.gl, 2, 2, [{ positiveX: face(), negativeX: face(), positiveY: face(), negativeY: face(), positiveZ: face(), negativeZ: face() }], TextureFormat.RGB565_UNORM);
        expect(cube.uploads.length).toBe(6);
        for (const upload of cube.uploads) {
            expect(upload.type).toBe(C.UNSIGNED_SHORT_5_6_5);
            expect(upload.pixels).toBeInstanceOf(Uint16Array);
        }
    });
});
