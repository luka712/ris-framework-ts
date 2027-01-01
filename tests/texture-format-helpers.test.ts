import { describe, expect, it } from "vitest";
import { VkFormat } from "ris-ktx2";
import { ColorSpace, TextureFormat, TextureUtilities } from "../src/api/index.ts";
import type { TextureChannelLayout } from "../src/api/index.ts";

const all = Object.values(TextureFormat) as TextureFormat[];
const dims: [string, number, number][] = [
    ["4X4", 4, 4], ["5X4", 5, 4], ["5X5", 5, 5], ["6X5", 6, 5], ["6X6", 6, 6], ["8X5", 8, 5], ["8X6", 8, 6],
    ["8X8", 8, 8], ["10X5", 10, 5], ["10X6", 10, 6], ["10X8", 10, 8], ["10X10", 10, 10], ["12X10", 12, 10], ["12X12", 12, 12],
];
const counts: Record<TextureChannelLayout, number> = { rgba: 4, rgb: 3, rg: 2, r: 1, other: 0 };

describe("TextureUtilities format helpers", () => {
    it("gives every format a layout whose count matches", () => {
        for (const f of all) {
            const layout = TextureUtilities.channelLayout(f);
            expect(counts[layout]).toBeDefined();
            expect(TextureUtilities.channelCount(f)).toBe(counts[layout]);
        }
    });

    it("maps representative formats to layouts", () => {
        const expected: [TextureFormat, TextureChannelLayout][] = [
            [TextureFormat.RGBA8_UNORM, "rgba"], [TextureFormat.BGRA8_UNORM_SRGB, "rgba"], [TextureFormat.BC1_RGBA_UNORM, "rgba"],
            [TextureFormat.BC2_RGBA_UNORM, "rgba"], [TextureFormat.BC3_RGBA_UNORM, "rgba"], [TextureFormat.BC7_RGBA_UNORM, "rgba"],
            [TextureFormat.ETC2_RGB8A1_UNORM, "rgba"], [TextureFormat.ETC2_RGBA8_UNORM, "rgba"], [TextureFormat.ASTC_12X12_UNORM_SRGB, "rgba"],
            [TextureFormat.RGBA4_UNORM, "rgba"], [TextureFormat.RGB5A1_UNORM, "rgba"], [TextureFormat.RGB10A2_UINT, "rgba"],
            [TextureFormat.PVRTC1_RGBA_2BPP_UNORM, "rgba"],
            [TextureFormat.RGB8_UNORM, "rgb"], [TextureFormat.BC1_RGB_UNORM, "rgb"], [TextureFormat.BC6H_RGB_FLOAT, "rgb"],
            [TextureFormat.ETC2_RGB8_UNORM_SRGB, "rgb"], [TextureFormat.RGB565_UNORM, "rgb"], [TextureFormat.RG11B10_UFLOAT, "rgb"],
            [TextureFormat.RGB9E5_UFLOAT, "rgb"], [TextureFormat.RGB32_FLOAT, "rgb"], [TextureFormat.PVRTC1_RGB_4BPP_UNORM, "rgb"],
            [TextureFormat.RG8_UNORM, "rg"], [TextureFormat.BC5_RG_SNORM, "rg"], [TextureFormat.EAC_RG11_UNORM, "rg"], [TextureFormat.RG32_FLOAT, "rg"],
            [TextureFormat.R8_UNORM, "r"], [TextureFormat.BC4_R_UNORM, "r"], [TextureFormat.EAC_R11_SNORM, "r"], [TextureFormat.R32_FLOAT, "r"],
            [TextureFormat.R32_TYPELESS, "r"],
            [TextureFormat.UNDEFINED, "other"], [TextureFormat.DEPTH24_PLUS_STENCIL8, "other"], [TextureFormat.DEPTH32_FLOAT, "other"],
        ];
        for (const [f, l] of expected) expect(TextureUtilities.channelLayout(f), f).toBe(l);
    });

    it("throws for an unknown format", () => {
        expect(() => TextureUtilities.channelLayout("NOPE" as TextureFormat)).toThrow();
    });

    it("handles sRGB pairs", () => {
        for (const f of all) {
            const paired = TextureUtilities.convertToSrgbVariant(f) !== f || TextureUtilities.convertToLinearVariant(f) !== f;
            expect(TextureUtilities.hasSrgbVariant(f), f).toBe(paired);
            expect(TextureUtilities.colorSpaceOfFormat(f)).toBe(TextureUtilities.isSrgbFormat(f) ? ColorSpace.SRGB : ColorSpace.LINEAR);
        }
        expect(TextureUtilities.hasSrgbVariant(TextureFormat.BC7_RGBA_UNORM)).toBe(true);
        expect(TextureUtilities.hasSrgbVariant(TextureFormat.BC7_RGBA_UNORM_SRGB)).toBe(true);
        expect(TextureUtilities.hasSrgbVariant(TextureFormat.R8_UNORM)).toBe(false);
        expect(TextureUtilities.hasSrgbVariant(TextureFormat.PVRTC1_RGBA_4BPP_UNORM)).toBe(false);
        expect(TextureUtilities.forColorSpace(TextureFormat.BC1_RGB_UNORM, ColorSpace.SRGB)).toBe(TextureFormat.BC1_RGB_UNORM_SRGB);
        expect(TextureUtilities.forColorSpace(TextureFormat.BC1_RGB_UNORM_SRGB, ColorSpace.LINEAR)).toBe(TextureFormat.BC1_RGB_UNORM);
        expect(TextureUtilities.forColorSpace(TextureFormat.RGBA8_UNORM_SRGB, ColorSpace.SRGB)).toBe(TextureFormat.RGBA8_UNORM_SRGB);
        expect(TextureUtilities.forColorSpace(TextureFormat.R8_UNORM, ColorSpace.SRGB)).toBe(TextureFormat.R8_UNORM);
        expect(() => TextureUtilities.forColorSpace(TextureFormat.R8_UNORM, "X" as ColorSpace)).toThrow();
    });

    it("supports mipmap generation only for RGBA8", () => {
        const supported = all.filter(f => TextureUtilities.supportsMipmapGeneration(f));
        expect(supported.sort()).toEqual([TextureFormat.RGBA8_UNORM, TextureFormat.RGBA8_UNORM_SRGB].sort());
    });

    it("handles ASTC formats and VkFormats", () => {
        const astc = all.filter(f => TextureUtilities.isAstcFormat(f));
        expect(astc.length).toBe(28);
        expect(astc.every(f => f.startsWith("astc-"))).toBe(true);
        expect(TextureUtilities.astcBlockSize(TextureFormat.RGBA8_UNORM)).toBeNull();
        const vk = VkFormat as unknown as Record<string, number>;
        for (const [d, w, h] of dims) {
            expect(TextureUtilities.astcBlockSize(("astc-" + d.toLowerCase() + "-unorm") as TextureFormat)).toEqual({ width: w, height: h });
            expect(TextureUtilities.astcBlockSize(("astc-" + d.toLowerCase() + "-unorm-srgb") as TextureFormat)).toEqual({ width: w, height: h });
            for (const k of ["UNORM", "SRGB", "SFLOAT"]) {
                const v = vk["ASTC_" + d + "_" + k + "_BLOCK"];
                expect(TextureUtilities.astcBlockSize(v)).toEqual({ width: w, height: h });
                expect(TextureUtilities.isAstcHdr(v)).toBe(k === "SFLOAT");
            }
        }
        expect(TextureUtilities.isAstcHdr(1000066000)).toBe(true);
        expect(TextureUtilities.isAstcHdr(1000066013)).toBe(true);
        expect(TextureUtilities.isAstcHdr(1000066014)).toBe(false);
        expect(TextureUtilities.astcBlockSize(VkFormat.BC7_UNORM_BLOCK)).toBeNull();
    });
});
