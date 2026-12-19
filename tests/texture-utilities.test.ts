import { describe, expect, it } from "vitest";
import { KtxTranscodeFormat, VkFormat } from "ris-ktx2";
import { TextureFormat, TextureUtilities } from "../src/api/index.ts";

describe("TextureUtilities", () => {
    it("recognizes the compressed texture formats", () => {
        const compressed = [
            TextureFormat.ASTC_4X4_UNORM,
            TextureFormat.BC3_RGBA_UNORM,
            TextureFormat.BC7_RGBA_UNORM,
            TextureFormat.ETC2_RGBA8_UNORM,
        ];

        for (const format of compressed) {
            expect(TextureUtilities.isCompressedTextureFormat(format)).toBe(true);
        }

        const uncompressed = [
            TextureFormat.UNDEFINED,
            TextureFormat.RGBA8_UNORM,
            TextureFormat.RGBA8_UNORM_SRGB,
            TextureFormat.DEPTH24_PLUS_STENCIL8,
            TextureFormat.DEPTH32_FLOAT,
            TextureFormat.R32_FLOAT,
        ];

        for (const format of uncompressed) {
            expect(TextureUtilities.isCompressedTextureFormat(format)).toBe(false);
        }
    });

    it("counts mip levels from the larger dimension", () => {
        expect(TextureUtilities.mipLevels(1, 1)).toBe(1);
        expect(TextureUtilities.mipLevels(2, 1)).toBe(2);
        expect(TextureUtilities.mipLevels(1, 2)).toBe(2);
        expect(TextureUtilities.mipLevels(3, 5)).toBe(3);
        expect(TextureUtilities.mipLevels(100, 50)).toBe(7);
        expect(TextureUtilities.mipLevels(256, 128)).toBe(9);
        expect(TextureUtilities.mipLevels(256, 256)).toBe(9);
    });

    it("sizes uncompressed and block-compressed textures in bytes", () => {
        expect(TextureUtilities.getVRamSize(TextureFormat.RGBA8_UNORM, 2, 2)).toBe(16);
        expect(TextureUtilities.getVRamSize(TextureFormat.RGBA8_UNORM_SRGB, 64, 32)).toBe(8192);
        expect(TextureUtilities.getVRamSize(TextureFormat.DEPTH24_PLUS_STENCIL8, 1, 1)).toBe(4);
        expect(TextureUtilities.getVRamSize(TextureFormat.BC7_RGBA_UNORM, 4, 4)).toBe(16);
        expect(TextureUtilities.getVRamSize(TextureFormat.BC7_RGBA_UNORM, 5, 5)).toBe(64);
        expect(TextureUtilities.getVRamSize(TextureFormat.BC3_RGBA_UNORM, 5, 3)).toBe(32);
        expect(TextureUtilities.getVRamSize(TextureFormat.ASTC_4X4_UNORM, 1, 1)).toBe(16);
        expect(TextureUtilities.getVRamSize(TextureFormat.ETC2_RGBA8_UNORM, 8, 4)).toBe(32);
    });

    it("throws when a texture format has no Vulkan layout", () => {
        expect(() => TextureUtilities.getVRamSize(TextureFormat.UNDEFINED, 1, 1))
            .toThrow(`Not implemented: ${TextureFormat.UNDEFINED}`);
        expect(() => TextureUtilities.getVRamSize(TextureFormat.DEPTH32_FLOAT, 4, 4))
            .toThrow(`Not implemented: ${TextureFormat.DEPTH32_FLOAT}`);
        expect(() => TextureUtilities.getVRamSize(TextureFormat.R32_TYPELESS, 4, 4))
            .toThrow(`Not implemented: ${TextureFormat.R32_TYPELESS}`);
    });

    it("maps the supported Vulkan formats onto texture formats", () => {
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.R8G8B8A8_UNORM))
            .toBe(TextureFormat.RGBA8_UNORM);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.R8G8B8A8_SRGB))
            .toBe(TextureFormat.RGBA8_UNORM_SRGB);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.BC7_UNORM_BLOCK))
            .toBe(TextureFormat.BC7_RGBA_UNORM);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.BC3_UNORM_BLOCK))
            .toBe(TextureFormat.BC3_RGBA_UNORM);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.ASTC_4X4_UNORM_BLOCK))
            .toBe(TextureFormat.ASTC_4X4_UNORM);
        expect(TextureUtilities.convertVkFormatToTextureFormat(VkFormat.ETC2_R8G8B8A8_UNORM_BLOCK))
            .toBe(TextureFormat.ETC2_RGBA8_UNORM);

        expect(() => TextureUtilities.convertVkFormatToTextureFormat(VkFormat.R16_UNORM))
            .toThrow(`Not implemented: ${VkFormat.R16_UNORM}`);
        expect(() => TextureUtilities.convertVkFormatToTextureFormat(VkFormat.D24_UNORM_S8_UINT))
            .toThrow(`Not implemented: ${VkFormat.D24_UNORM_S8_UINT}`);
        expect(() => TextureUtilities.convertVkFormatToTextureFormat(VkFormat.R16_SNORM))
            .toThrow(`Not implemented: ${VkFormat.R16_SNORM}`);
    });

    it("maps texture formats onto KTX transcode targets", () => {
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.RGBA8_UNORM))
            .toBe(KtxTranscodeFormat.RGBA32);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.ASTC_4X4_UNORM))
            .toBe(KtxTranscodeFormat.ASTC_4X4_RGBA);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.BC3_RGBA_UNORM))
            .toBe(KtxTranscodeFormat.BC3_RGBA);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.BC7_RGBA_UNORM))
            .toBe(KtxTranscodeFormat.BC7_RGBA);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.ETC2_RGBA8_UNORM))
            .toBe(KtxTranscodeFormat.ETC2_RGBA);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.BC1_RGB_UNORM))
            .toBe(KtxTranscodeFormat.BC1_RGB);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.BC1_RGB_UNORM_SRGB))
            .toBe(KtxTranscodeFormat.BC1_RGB);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.ETC2_RGB8_UNORM))
            .toBe(KtxTranscodeFormat.ETC1_RGB);
        expect(TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.ETC2_RGB8_UNORM_SRGB))
            .toBe(KtxTranscodeFormat.ETC1_RGB);

        expect(() => TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.R32_FLOAT))
            .toThrow(`Not implemented: ${TextureFormat.R32_FLOAT}`);
        expect(() => TextureUtilities.convertTextureFormatToKtxTranscodeFormat(TextureFormat.DEPTH24_PLUS_STENCIL8))
            .toThrow(`Not implemented: ${TextureFormat.DEPTH24_PLUS_STENCIL8}`);
    });

    it("maps KTX transcode targets onto unsigned normalized Vulkan formats", () => {
        const mapped: Array<[KtxTranscodeFormat, VkFormat]> = [
            [KtxTranscodeFormat.ETC1_RGB, VkFormat.ETC2_R8G8B8_UNORM_BLOCK],
            [KtxTranscodeFormat.ETC2_RGBA, VkFormat.ETC2_R8G8B8A8_UNORM_BLOCK],
            [KtxTranscodeFormat.BC1_RGB, VkFormat.BC1_RGB_UNORM_BLOCK],
            [KtxTranscodeFormat.BC3_RGBA, VkFormat.BC3_UNORM_BLOCK],
            [KtxTranscodeFormat.BC4_R, VkFormat.BC4_UNORM_BLOCK],
            [KtxTranscodeFormat.BC5_RG, VkFormat.BC5_UNORM_BLOCK],
            [KtxTranscodeFormat.BC7_RGBA, VkFormat.BC7_UNORM_BLOCK],
            [KtxTranscodeFormat.PVRTC1_4_RGB, VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG],
            [KtxTranscodeFormat.PVRTC1_4_RGB, VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG],
            [KtxTranscodeFormat.ASTC_4X4_RGBA, VkFormat.ASTC_4X4_UNORM_BLOCK],
            [KtxTranscodeFormat.RGBA32, VkFormat.R8G8B8A8_UNORM],
            [KtxTranscodeFormat.RGB565, VkFormat.R5G6B5_UNORM_PACK16],
            [KtxTranscodeFormat.BGR565, VkFormat.B5G6R5_UNORM_PACK16],
            [KtxTranscodeFormat.RGBA4444, VkFormat.R4G4B4A4_UNORM_PACK16],
            [KtxTranscodeFormat.PVRTC2_4_RGB, VkFormat.PVRTC2_4BPP_UNORM_BLOCK_IMG],
            [KtxTranscodeFormat.PVRTC2_4_RGB, VkFormat.PVRTC2_4BPP_UNORM_BLOCK_IMG],
            [KtxTranscodeFormat.ETC2_EAC_R11, VkFormat.EAC_R11_UNORM_BLOCK],
            [KtxTranscodeFormat.ETC2_EAC_RG11, VkFormat.EAC_R11G11_UNORM_BLOCK],
        ];

        for (const [transcodeFormat, vkFormat] of mapped) {
            expect(TextureUtilities.convertKtxTranscodeFormatToVkFormat(transcodeFormat)).toBe(vkFormat);
        }

        const shared = [
            TextureFormat.RGBA8_UNORM,
            TextureFormat.ASTC_4X4_UNORM,
            TextureFormat.BC3_RGBA_UNORM,
            TextureFormat.BC7_RGBA_UNORM,
            TextureFormat.ETC2_RGBA8_UNORM,
        ];

        for (const textureFormat of shared) {
            const transcodeFormat = TextureUtilities.convertTextureFormatToKtxTranscodeFormat(textureFormat);
            const vkFormat = TextureUtilities.convertKtxTranscodeFormatToVkFormat(transcodeFormat);
            expect(TextureUtilities.convertVkFormatToTextureFormat(vkFormat)).toBe(textureFormat);
        }

        expect(() => TextureUtilities.convertKtxTranscodeFormatToVkFormat(KtxTranscodeFormat.ETC))
            .toThrow(`Not implemented: ${KtxTranscodeFormat.ETC}`);
        expect(() => TextureUtilities.convertKtxTranscodeFormatToVkFormat(KtxTranscodeFormat.BC1_OR_3))
            .toThrow(`Not implemented: ${KtxTranscodeFormat.BC1_OR_3}`);
        expect(() => TextureUtilities.convertKtxTranscodeFormatToVkFormat(KtxTranscodeFormat.NO_SELECTION))
            .toThrow(`Not implemented: ${KtxTranscodeFormat.NO_SELECTION}`);
    });

    it("counts mip levels per layer, not the layer count", () => {
        const layerA = [new Uint8Array(4), new Uint8Array(4)];
        const layerB = [new Uint8Array(4)];
        expect(TextureUtilities.maxMipLevels([layerA, layerB])).toBe(2);
        expect(TextureUtilities.maxMipLevels()).toBe(1);
    });

    it("counts mip levels from the smaller side down to minSize", () => {
        expect(TextureUtilities.mipLevelCount(256, 256)).toBe(9);
        expect(TextureUtilities.mipLevelCount(256, 64)).toBe(7);
        expect(TextureUtilities.mipLevelCount(256, 256, 1)).toBe(9);
        expect(TextureUtilities.mipLevelCount(256, 256, 4)).toBe(7);
        expect(TextureUtilities.mipLevelCount(512, 128, 4)).toBe(6);
        expect(TextureUtilities.mipLevelCount(100, 50)).toBe(6);
        expect(TextureUtilities.mipLevelCount(100, 50, 4)).toBe(5);
        expect(TextureUtilities.mipLevelCount(3, 2, 4)).toBe(1);
        expect(TextureUtilities.mipLevelCount(4, 4, 4)).toBe(1);
        expect(TextureUtilities.mipLevelCount(0, 16)).toBe(1);
        expect(TextureUtilities.mipLevelCount(-8, -8)).toBe(1);
        expect(TextureUtilities.mipLevelCount(NaN, 16)).toBe(1);
    });
});
