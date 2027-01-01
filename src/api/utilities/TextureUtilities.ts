import {TextureFormat} from "../gpu/texture/TextureFormat.ts";
import {KtxTranscodeFormat, VkFormat} from "ris-ktx2";
import {AlignUtilities} from "./AlignUtilities.ts";
import {TextureFormatInfo} from "../gpu/texture/TextureFormatInfo.ts";
import {ColorSpace} from "../gpu/enums.ts";

/** Color channel layout of a texture format. */
export type TextureChannelLayout = "rgba" | "rgb" | "rg" | "r" | "other";

/**
 * The texture utilities.
 */
export class TextureUtilities {

    private static readonly _compressedTextureFormats = [

        // ASTC
        TextureFormat.ASTC_4X4_UNORM,
        TextureFormat.ASTC_4X4_UNORM_SRGB,
        TextureFormat.ASTC_5X4_UNORM,
        TextureFormat.ASTC_5X4_UNORM_SRGB,
        TextureFormat.ASTC_5X5_UNORM,
        TextureFormat.ASTC_5X5_UNORM_SRGB,
        TextureFormat.ASTC_6X5_UNORM,
        TextureFormat.ASTC_6X5_UNORM_SRGB,
        TextureFormat.ASTC_6X6_UNORM,
        TextureFormat.ASTC_6X6_UNORM_SRGB,
        TextureFormat.ASTC_8X5_UNORM,
        TextureFormat.ASTC_8X5_UNORM_SRGB,
        TextureFormat.ASTC_8X6_UNORM,
        TextureFormat.ASTC_8X6_UNORM_SRGB,
        TextureFormat.ASTC_8X8_UNORM,
        TextureFormat.ASTC_8X8_UNORM_SRGB,
        TextureFormat.ASTC_10X5_UNORM,
        TextureFormat.ASTC_10X5_UNORM_SRGB,
        TextureFormat.ASTC_10X6_UNORM,
        TextureFormat.ASTC_10X6_UNORM_SRGB,
        TextureFormat.ASTC_10X8_UNORM,
        TextureFormat.ASTC_10X8_UNORM_SRGB,
        TextureFormat.ASTC_10X10_UNORM,
        TextureFormat.ASTC_10X10_UNORM_SRGB,
        TextureFormat.ASTC_12X10_UNORM,
        TextureFormat.ASTC_12X10_UNORM_SRGB,
        TextureFormat.ASTC_12X12_UNORM,
        TextureFormat.ASTC_12X12_UNORM_SRGB,

        // PVRTC
        TextureFormat.PVRTC1_RGBA_4BPP_UNORM,
        TextureFormat.PVRTC1_RGB_4BPP_UNORM,
        TextureFormat.PVRTC1_RGBA_2BPP_UNORM,
        TextureFormat.PVRTC1_RGB_2BPP_UNORM,

        TextureFormat.BC3_RGBA_UNORM,
        TextureFormat.BC7_RGBA_UNORM,
        TextureFormat.ETC2_RGBA8_UNORM,

        // sRGB and RGB variants
        TextureFormat.BC7_RGBA_UNORM_SRGB,
        TextureFormat.BC3_RGBA_UNORM_SRGB,
        TextureFormat.BC1_RGB_UNORM,
        TextureFormat.BC1_RGB_UNORM_SRGB,
        TextureFormat.ETC2_RGBA8_UNORM_SRGB,
        TextureFormat.ETC2_RGB8_UNORM,
        TextureFormat.ETC2_RGB8_UNORM_SRGB,

        // One and two channel
        TextureFormat.BC4_R_UNORM,
        TextureFormat.BC5_RG_UNORM,
        TextureFormat.EAC_R11_UNORM,
        TextureFormat.EAC_RG11_UNORM,

        // More compressed formats
        TextureFormat.BC1_RGBA_UNORM,
        TextureFormat.BC1_RGBA_UNORM_SRGB,
        TextureFormat.BC2_RGBA_UNORM,
        TextureFormat.BC2_RGBA_UNORM_SRGB,
        TextureFormat.BC4_R_SNORM,
        TextureFormat.BC5_RG_SNORM,
        TextureFormat.BC6H_RGB_UFLOAT,
        TextureFormat.BC6H_RGB_FLOAT,
        TextureFormat.ETC2_RGB8A1_UNORM,
        TextureFormat.ETC2_RGB8A1_UNORM_SRGB,
        TextureFormat.EAC_R11_SNORM,
        TextureFormat.EAC_RG11_SNORM,
    ];

    /**
     * Bytes per pixel of uncompressed formats wider than 8 bits per channel, which ris-ktx2 does not size.
     */
    private static readonly _bytesPerPixel: { [key: string]: number } = {
        [TextureFormat.R16_UINT]: 2,
        [TextureFormat.R16_SINT]: 2,
        [TextureFormat.R16_FLOAT]: 2,
        [TextureFormat.RG16_UINT]: 4,
        [TextureFormat.RG16_SINT]: 4,
        [TextureFormat.RG16_FLOAT]: 4,
        [TextureFormat.RGBA16_UINT]: 8,
        [TextureFormat.RGBA16_SINT]: 8,
        [TextureFormat.RGBA16_FLOAT]: 8,
        [TextureFormat.R32_UINT]: 4,
        [TextureFormat.R32_SINT]: 4,
        [TextureFormat.RG32_UINT]: 8,
        [TextureFormat.RG32_SINT]: 8,
        [TextureFormat.RG32_FLOAT]: 8,
        [TextureFormat.RGBA32_UINT]: 16,
        [TextureFormat.RGBA32_SINT]: 16,
        [TextureFormat.RGBA32_FLOAT]: 16,
        [TextureFormat.RGB10A2_UNORM]: 4,
        [TextureFormat.RGB10A2_UINT]: 4,
        [TextureFormat.RG11B10_UFLOAT]: 4,
        [TextureFormat.RGB9E5_UFLOAT]: 4,
        [TextureFormat.R32_FLOAT]: 4,
        [TextureFormat.RGB16_UINT]: 6,
        [TextureFormat.RGB16_SINT]: 6,
        [TextureFormat.RGB16_FLOAT]: 6,
        [TextureFormat.RGB32_UINT]: 12,
        [TextureFormat.RGB32_SINT]: 12,
        [TextureFormat.RGB32_FLOAT]: 12,
        [TextureFormat.RGB565_UNORM]: 2,
        [TextureFormat.RGBA4_UNORM]: 2,
        [TextureFormat.RGB5A1_UNORM]: 2,
    };

    /** Linear compressed format → its sRGB variant. */
    private static readonly _srgbVariant: { [key: string]: TextureFormat } = {
        [TextureFormat.RGBA8_UNORM]: TextureFormat.RGBA8_UNORM_SRGB,
        [TextureFormat.BC7_RGBA_UNORM]: TextureFormat.BC7_RGBA_UNORM_SRGB,
        [TextureFormat.BC3_RGBA_UNORM]: TextureFormat.BC3_RGBA_UNORM_SRGB,
        [TextureFormat.BC1_RGB_UNORM]: TextureFormat.BC1_RGB_UNORM_SRGB,
        [TextureFormat.ETC2_RGBA8_UNORM]: TextureFormat.ETC2_RGBA8_UNORM_SRGB,
        [TextureFormat.ETC2_RGB8_UNORM]: TextureFormat.ETC2_RGB8_UNORM_SRGB,
        [TextureFormat.ASTC_4X4_UNORM]: TextureFormat.ASTC_4X4_UNORM_SRGB,
        [TextureFormat.ASTC_5X4_UNORM]: TextureFormat.ASTC_5X4_UNORM_SRGB,
        [TextureFormat.ASTC_5X5_UNORM]: TextureFormat.ASTC_5X5_UNORM_SRGB,
        [TextureFormat.ASTC_6X5_UNORM]: TextureFormat.ASTC_6X5_UNORM_SRGB,
        [TextureFormat.ASTC_6X6_UNORM]: TextureFormat.ASTC_6X6_UNORM_SRGB,
        [TextureFormat.ASTC_8X5_UNORM]: TextureFormat.ASTC_8X5_UNORM_SRGB,
        [TextureFormat.ASTC_8X6_UNORM]: TextureFormat.ASTC_8X6_UNORM_SRGB,
        [TextureFormat.ASTC_8X8_UNORM]: TextureFormat.ASTC_8X8_UNORM_SRGB,
        [TextureFormat.ASTC_10X5_UNORM]: TextureFormat.ASTC_10X5_UNORM_SRGB,
        [TextureFormat.ASTC_10X6_UNORM]: TextureFormat.ASTC_10X6_UNORM_SRGB,
        [TextureFormat.ASTC_10X8_UNORM]: TextureFormat.ASTC_10X8_UNORM_SRGB,
        [TextureFormat.ASTC_10X10_UNORM]: TextureFormat.ASTC_10X10_UNORM_SRGB,
        [TextureFormat.ASTC_12X10_UNORM]: TextureFormat.ASTC_12X10_UNORM_SRGB,
        [TextureFormat.ASTC_12X12_UNORM]: TextureFormat.ASTC_12X12_UNORM_SRGB,
        [TextureFormat.BGRA8_UNORM]: TextureFormat.BGRA8_UNORM_SRGB,
        [TextureFormat.RGB8_UNORM]: TextureFormat.RGB8_UNORM_SRGB,
        [TextureFormat.BC1_RGBA_UNORM]: TextureFormat.BC1_RGBA_UNORM_SRGB,
        [TextureFormat.BC2_RGBA_UNORM]: TextureFormat.BC2_RGBA_UNORM_SRGB,
        [TextureFormat.ETC2_RGB8A1_UNORM]: TextureFormat.ETC2_RGB8A1_UNORM_SRGB,
    };
    private static readonly _vkFormatTextureFormat: { [key: number]: TextureFormat } = {
        [VkFormat.R8G8B8A8_UNORM]: TextureFormat.RGBA8_UNORM,
        [VkFormat.R8G8B8A8_SRGB]: TextureFormat.RGBA8_UNORM_SRGB,
        [VkFormat.BC7_UNORM_BLOCK]: TextureFormat.BC7_RGBA_UNORM,

        // ASTC
        [VkFormat.ASTC_4X4_UNORM_BLOCK]: TextureFormat.ASTC_4X4_UNORM,
        [VkFormat.ASTC_4X4_SRGB_BLOCK]: TextureFormat.ASTC_4X4_UNORM_SRGB,
        [VkFormat.ASTC_5X4_UNORM_BLOCK]: TextureFormat.ASTC_5X4_UNORM,
        [VkFormat.ASTC_5X4_SRGB_BLOCK]: TextureFormat.ASTC_5X4_UNORM_SRGB,
        [VkFormat.ASTC_5X5_UNORM_BLOCK]: TextureFormat.ASTC_5X5_UNORM,
        [VkFormat.ASTC_5X5_SRGB_BLOCK]: TextureFormat.ASTC_5X5_UNORM_SRGB,
        [VkFormat.ASTC_6X5_UNORM_BLOCK]: TextureFormat.ASTC_6X5_UNORM,
        [VkFormat.ASTC_6X5_SRGB_BLOCK]: TextureFormat.ASTC_6X5_UNORM_SRGB,
        [VkFormat.ASTC_6X6_UNORM_BLOCK]: TextureFormat.ASTC_6X6_UNORM,
        [VkFormat.ASTC_6X6_SRGB_BLOCK]: TextureFormat.ASTC_6X6_UNORM_SRGB,
        [VkFormat.ASTC_8X5_UNORM_BLOCK]: TextureFormat.ASTC_8X5_UNORM,
        [VkFormat.ASTC_8X5_SRGB_BLOCK]: TextureFormat.ASTC_8X5_UNORM_SRGB,
        [VkFormat.ASTC_8X6_UNORM_BLOCK]: TextureFormat.ASTC_8X6_UNORM,
        [VkFormat.ASTC_8X6_SRGB_BLOCK]: TextureFormat.ASTC_8X6_UNORM_SRGB,
        [VkFormat.ASTC_8X8_UNORM_BLOCK]: TextureFormat.ASTC_8X8_UNORM,
        [VkFormat.ASTC_8X8_SRGB_BLOCK]: TextureFormat.ASTC_8X8_UNORM_SRGB,
        [VkFormat.ASTC_10X5_UNORM_BLOCK]: TextureFormat.ASTC_10X5_UNORM,
        [VkFormat.ASTC_10X5_SRGB_BLOCK]: TextureFormat.ASTC_10X5_UNORM_SRGB,
        [VkFormat.ASTC_10X6_UNORM_BLOCK]: TextureFormat.ASTC_10X6_UNORM,
        [VkFormat.ASTC_10X6_SRGB_BLOCK]: TextureFormat.ASTC_10X6_UNORM_SRGB,
        [VkFormat.ASTC_10X8_UNORM_BLOCK]: TextureFormat.ASTC_10X8_UNORM,
        [VkFormat.ASTC_10X8_SRGB_BLOCK]: TextureFormat.ASTC_10X8_UNORM_SRGB,
        [VkFormat.ASTC_10X10_UNORM_BLOCK]: TextureFormat.ASTC_10X10_UNORM,
        [VkFormat.ASTC_10X10_SRGB_BLOCK]: TextureFormat.ASTC_10X10_UNORM_SRGB,
        [VkFormat.ASTC_12X10_UNORM_BLOCK]: TextureFormat.ASTC_12X10_UNORM,
        [VkFormat.ASTC_12X10_SRGB_BLOCK]: TextureFormat.ASTC_12X10_UNORM_SRGB,
        [VkFormat.ASTC_12X12_UNORM_BLOCK]: TextureFormat.ASTC_12X12_UNORM,
        [VkFormat.ASTC_12X12_SRGB_BLOCK]: TextureFormat.ASTC_12X12_UNORM_SRGB,

        [VkFormat.BC3_UNORM_BLOCK]: TextureFormat.BC3_RGBA_UNORM,
        [VkFormat.ETC2_R8G8B8A8_UNORM_BLOCK]: TextureFormat.ETC2_RGBA8_UNORM,
        [VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG]: TextureFormat.PVRTC1_RGBA_4BPP_UNORM,

        // sRGB and RGB variants
        [VkFormat.BC7_SRGB_BLOCK]: TextureFormat.BC7_RGBA_UNORM_SRGB,
        [VkFormat.BC3_SRGB_BLOCK]: TextureFormat.BC3_RGBA_UNORM_SRGB,
        [VkFormat.BC1_RGB_UNORM_BLOCK]: TextureFormat.BC1_RGB_UNORM,
        [VkFormat.BC1_RGB_SRGB_BLOCK]: TextureFormat.BC1_RGB_UNORM_SRGB,
        [VkFormat.ETC2_R8G8B8A8_SRGB_BLOCK]: TextureFormat.ETC2_RGBA8_UNORM_SRGB,
        [VkFormat.ETC2_R8G8B8_UNORM_BLOCK]: TextureFormat.ETC2_RGB8_UNORM,
        [VkFormat.ETC2_R8G8B8_SRGB_BLOCK]: TextureFormat.ETC2_RGB8_UNORM_SRGB,

        // One and two channel
        [VkFormat.R8_UNORM]: TextureFormat.R8_UNORM,
        [VkFormat.R8G8_UNORM]: TextureFormat.RG8_UNORM,
        [VkFormat.BC4_UNORM_BLOCK]: TextureFormat.BC4_R_UNORM,
        [VkFormat.BC5_UNORM_BLOCK]: TextureFormat.BC5_RG_UNORM,
        [VkFormat.EAC_R11_UNORM_BLOCK]: TextureFormat.EAC_R11_UNORM,
        [VkFormat.EAC_R11G11_UNORM_BLOCK]: TextureFormat.EAC_RG11_UNORM,

        // More uncompressed and compressed formats
        [VkFormat.R8_SNORM]: TextureFormat.R8_SNORM,
        [VkFormat.R8_UINT]: TextureFormat.R8_UINT,
        [VkFormat.R8_SINT]: TextureFormat.R8_SINT,
        [VkFormat.R8G8_SNORM]: TextureFormat.RG8_SNORM,
        [VkFormat.R8G8_UINT]: TextureFormat.RG8_UINT,
        [VkFormat.R8G8_SINT]: TextureFormat.RG8_SINT,
        [VkFormat.R8G8B8A8_SNORM]: TextureFormat.RGBA8_SNORM,
        [VkFormat.R8G8B8A8_UINT]: TextureFormat.RGBA8_UINT,
        [VkFormat.R8G8B8A8_SINT]: TextureFormat.RGBA8_SINT,
        [VkFormat.B8G8R8A8_UNORM]: TextureFormat.BGRA8_UNORM,
        [VkFormat.B8G8R8A8_SRGB]: TextureFormat.BGRA8_UNORM_SRGB,
        [VkFormat.R16_UINT]: TextureFormat.R16_UINT,
        [VkFormat.R16_SINT]: TextureFormat.R16_SINT,
        [VkFormat.R16_SFLOAT]: TextureFormat.R16_FLOAT,
        [VkFormat.R16G16_UINT]: TextureFormat.RG16_UINT,
        [VkFormat.R16G16_SINT]: TextureFormat.RG16_SINT,
        [VkFormat.R16G16_SFLOAT]: TextureFormat.RG16_FLOAT,
        [VkFormat.R16G16B16A16_UINT]: TextureFormat.RGBA16_UINT,
        [VkFormat.R16G16B16A16_SINT]: TextureFormat.RGBA16_SINT,
        [VkFormat.R16G16B16A16_SFLOAT]: TextureFormat.RGBA16_FLOAT,
        [VkFormat.R32_UINT]: TextureFormat.R32_UINT,
        [VkFormat.R32_SINT]: TextureFormat.R32_SINT,
        [VkFormat.R32G32_UINT]: TextureFormat.RG32_UINT,
        [VkFormat.R32G32_SINT]: TextureFormat.RG32_SINT,
        [VkFormat.R32G32_SFLOAT]: TextureFormat.RG32_FLOAT,
        [VkFormat.R32G32B32A32_UINT]: TextureFormat.RGBA32_UINT,
        [VkFormat.R32G32B32A32_SINT]: TextureFormat.RGBA32_SINT,
        [VkFormat.R32G32B32A32_SFLOAT]: TextureFormat.RGBA32_FLOAT,
        [VkFormat.A2B10G10R10_UNORM_PACK32]: TextureFormat.RGB10A2_UNORM,
        [VkFormat.A2B10G10R10_UINT_PACK32]: TextureFormat.RGB10A2_UINT,
        [VkFormat.B10G11R11_UFLOAT_PACK32]: TextureFormat.RG11B10_UFLOAT,
        [VkFormat.E5B9G9R9_UFLOAT_PACK32]: TextureFormat.RGB9E5_UFLOAT,
        [VkFormat.R8G8B8_UNORM]: TextureFormat.RGB8_UNORM,
        [VkFormat.R8G8B8_SRGB]: TextureFormat.RGB8_UNORM_SRGB,
        [VkFormat.R8G8B8_SNORM]: TextureFormat.RGB8_SNORM,
        [VkFormat.R8G8B8_UINT]: TextureFormat.RGB8_UINT,
        [VkFormat.R8G8B8_SINT]: TextureFormat.RGB8_SINT,
        [VkFormat.R16G16B16_UINT]: TextureFormat.RGB16_UINT,
        [VkFormat.R16G16B16_SINT]: TextureFormat.RGB16_SINT,
        [VkFormat.R16G16B16_SFLOAT]: TextureFormat.RGB16_FLOAT,
        [VkFormat.R32G32B32_UINT]: TextureFormat.RGB32_UINT,
        [VkFormat.R32G32B32_SINT]: TextureFormat.RGB32_SINT,
        [VkFormat.R32G32B32_SFLOAT]: TextureFormat.RGB32_FLOAT,
        [VkFormat.R5G6B5_UNORM_PACK16]: TextureFormat.RGB565_UNORM,
        [VkFormat.R4G4B4A4_UNORM_PACK16]: TextureFormat.RGBA4_UNORM,
        [VkFormat.R5G5B5A1_UNORM_PACK16]: TextureFormat.RGB5A1_UNORM,
        [VkFormat.R32_SFLOAT]: TextureFormat.R32_FLOAT,
        [VkFormat.BC1_RGBA_UNORM_BLOCK]: TextureFormat.BC1_RGBA_UNORM,
        [VkFormat.BC1_RGBA_SRGB_BLOCK]: TextureFormat.BC1_RGBA_UNORM_SRGB,
        [VkFormat.BC2_UNORM_BLOCK]: TextureFormat.BC2_RGBA_UNORM,
        [VkFormat.BC2_SRGB_BLOCK]: TextureFormat.BC2_RGBA_UNORM_SRGB,
        [VkFormat.BC4_SNORM_BLOCK]: TextureFormat.BC4_R_SNORM,
        [VkFormat.BC5_SNORM_BLOCK]: TextureFormat.BC5_RG_SNORM,
        [VkFormat.BC6H_UFLOAT_BLOCK]: TextureFormat.BC6H_RGB_UFLOAT,
        [VkFormat.BC6H_SFLOAT_BLOCK]: TextureFormat.BC6H_RGB_FLOAT,
        [VkFormat.ETC2_R8G8B8A1_UNORM_BLOCK]: TextureFormat.ETC2_RGB8A1_UNORM,
        [VkFormat.ETC2_R8G8B8A1_SRGB_BLOCK]: TextureFormat.ETC2_RGB8A1_UNORM_SRGB,
        [VkFormat.EAC_R11_SNORM_BLOCK]: TextureFormat.EAC_R11_SNORM,
        [VkFormat.EAC_R11G11_SNORM_BLOCK]: TextureFormat.EAC_RG11_SNORM,
    }

    private static readonly _textureFormatVkFormat: { [key: string]: number } = {
        [TextureFormat.RGBA8_UNORM]: VkFormat.R8G8B8A8_UNORM,
        [TextureFormat.RGBA8_UNORM_SRGB]: VkFormat.R8G8B8A8_SRGB,
        [TextureFormat.DEPTH24_PLUS_STENCIL8]: VkFormat.D24_UNORM_S8_UINT,
        [TextureFormat.BC3_RGBA_UNORM]: VkFormat.BC3_UNORM_BLOCK,
        [TextureFormat.BC7_RGBA_UNORM]: VkFormat.BC7_UNORM_BLOCK,

        // ASTC
        [TextureFormat.ASTC_4X4_UNORM]: VkFormat.ASTC_4X4_UNORM_BLOCK,
        [TextureFormat.ASTC_4X4_UNORM_SRGB]: VkFormat.ASTC_4X4_SRGB_BLOCK,
        [TextureFormat.ASTC_5X4_UNORM]: VkFormat.ASTC_5X4_UNORM_BLOCK,
        [TextureFormat.ASTC_5X4_UNORM_SRGB]: VkFormat.ASTC_5X4_SRGB_BLOCK,
        [TextureFormat.ASTC_5X5_UNORM]: VkFormat.ASTC_5X5_UNORM_BLOCK,
        [TextureFormat.ASTC_5X5_UNORM_SRGB]: VkFormat.ASTC_5X5_SRGB_BLOCK,
        [TextureFormat.ASTC_6X5_UNORM]: VkFormat.ASTC_6X5_UNORM_BLOCK,
        [TextureFormat.ASTC_6X5_UNORM_SRGB]: VkFormat.ASTC_6X5_SRGB_BLOCK,
        [TextureFormat.ASTC_6X6_UNORM]: VkFormat.ASTC_6X6_UNORM_BLOCK,
        [TextureFormat.ASTC_6X6_UNORM_SRGB]: VkFormat.ASTC_6X6_SRGB_BLOCK,
        [TextureFormat.ASTC_8X5_UNORM]: VkFormat.ASTC_8X5_UNORM_BLOCK,
        [TextureFormat.ASTC_8X5_UNORM_SRGB]: VkFormat.ASTC_8X5_SRGB_BLOCK,
        [TextureFormat.ASTC_8X6_UNORM]: VkFormat.ASTC_8X6_UNORM_BLOCK,
        [TextureFormat.ASTC_8X6_UNORM_SRGB]: VkFormat.ASTC_8X6_SRGB_BLOCK,
        [TextureFormat.ASTC_8X8_UNORM]: VkFormat.ASTC_8X8_UNORM_BLOCK,
        [TextureFormat.ASTC_8X8_UNORM_SRGB]: VkFormat.ASTC_8X8_SRGB_BLOCK,
        [TextureFormat.ASTC_10X5_UNORM]: VkFormat.ASTC_10X5_UNORM_BLOCK,
        [TextureFormat.ASTC_10X5_UNORM_SRGB]: VkFormat.ASTC_10X5_SRGB_BLOCK,
        [TextureFormat.ASTC_10X6_UNORM]: VkFormat.ASTC_10X6_UNORM_BLOCK,
        [TextureFormat.ASTC_10X6_UNORM_SRGB]: VkFormat.ASTC_10X6_SRGB_BLOCK,
        [TextureFormat.ASTC_10X8_UNORM]: VkFormat.ASTC_10X8_UNORM_BLOCK,
        [TextureFormat.ASTC_10X8_UNORM_SRGB]: VkFormat.ASTC_10X8_SRGB_BLOCK,
        [TextureFormat.ASTC_10X10_UNORM]: VkFormat.ASTC_10X10_UNORM_BLOCK,
        [TextureFormat.ASTC_10X10_UNORM_SRGB]: VkFormat.ASTC_10X10_SRGB_BLOCK,
        [TextureFormat.ASTC_12X10_UNORM]: VkFormat.ASTC_12X10_UNORM_BLOCK,
        [TextureFormat.ASTC_12X10_UNORM_SRGB]: VkFormat.ASTC_12X10_SRGB_BLOCK,
        [TextureFormat.ASTC_12X12_UNORM]: VkFormat.ASTC_12X12_UNORM_BLOCK,
        [TextureFormat.ASTC_12X12_UNORM_SRGB]: VkFormat.ASTC_12X12_SRGB_BLOCK,

        // PVRTC
        [TextureFormat.PVRTC1_RGBA_4BPP_UNORM]: VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG,
        [TextureFormat.PVRTC1_RGB_4BPP_UNORM]: VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG,
        [TextureFormat.PVRTC1_RGBA_2BPP_UNORM]: VkFormat.PVRTC1_2BPP_UNORM_BLOCK_IMG,
        [TextureFormat.PVRTC1_RGB_2BPP_UNORM]: VkFormat.PVRTC1_2BPP_UNORM_BLOCK_IMG,


        [TextureFormat.ETC2_RGBA8_UNORM] : VkFormat.ETC2_R8G8B8A8_UNORM_BLOCK,

        // sRGB and RGB variants
        [TextureFormat.BC7_RGBA_UNORM_SRGB]: VkFormat.BC7_SRGB_BLOCK,
        [TextureFormat.BC3_RGBA_UNORM_SRGB]: VkFormat.BC3_SRGB_BLOCK,
        [TextureFormat.BC1_RGB_UNORM]: VkFormat.BC1_RGB_UNORM_BLOCK,
        [TextureFormat.BC1_RGB_UNORM_SRGB]: VkFormat.BC1_RGB_SRGB_BLOCK,
        [TextureFormat.ETC2_RGBA8_UNORM_SRGB]: VkFormat.ETC2_R8G8B8A8_SRGB_BLOCK,
        [TextureFormat.ETC2_RGB8_UNORM]: VkFormat.ETC2_R8G8B8_UNORM_BLOCK,
        [TextureFormat.ETC2_RGB8_UNORM_SRGB]: VkFormat.ETC2_R8G8B8_SRGB_BLOCK,

        // One and two channel
        [TextureFormat.R8_UNORM]: VkFormat.R8_UNORM,
        [TextureFormat.RG8_UNORM]: VkFormat.R8G8_UNORM,
        [TextureFormat.BC4_R_UNORM]: VkFormat.BC4_UNORM_BLOCK,
        [TextureFormat.BC5_RG_UNORM]: VkFormat.BC5_UNORM_BLOCK,
        [TextureFormat.EAC_R11_UNORM]: VkFormat.EAC_R11_UNORM_BLOCK,
        [TextureFormat.EAC_RG11_UNORM]: VkFormat.EAC_R11G11_UNORM_BLOCK,

        // More uncompressed and compressed formats
        [TextureFormat.R8_SNORM]: VkFormat.R8_SNORM,
        [TextureFormat.R8_UINT]: VkFormat.R8_UINT,
        [TextureFormat.R8_SINT]: VkFormat.R8_SINT,
        [TextureFormat.RG8_SNORM]: VkFormat.R8G8_SNORM,
        [TextureFormat.RG8_UINT]: VkFormat.R8G8_UINT,
        [TextureFormat.RG8_SINT]: VkFormat.R8G8_SINT,
        [TextureFormat.RGBA8_SNORM]: VkFormat.R8G8B8A8_SNORM,
        [TextureFormat.RGBA8_UINT]: VkFormat.R8G8B8A8_UINT,
        [TextureFormat.RGBA8_SINT]: VkFormat.R8G8B8A8_SINT,
        [TextureFormat.BGRA8_UNORM]: VkFormat.B8G8R8A8_UNORM,
        [TextureFormat.BGRA8_UNORM_SRGB]: VkFormat.B8G8R8A8_SRGB,
        [TextureFormat.R16_UINT]: VkFormat.R16_UINT,
        [TextureFormat.R16_SINT]: VkFormat.R16_SINT,
        [TextureFormat.R16_FLOAT]: VkFormat.R16_SFLOAT,
        [TextureFormat.RG16_UINT]: VkFormat.R16G16_UINT,
        [TextureFormat.RG16_SINT]: VkFormat.R16G16_SINT,
        [TextureFormat.RG16_FLOAT]: VkFormat.R16G16_SFLOAT,
        [TextureFormat.RGBA16_UINT]: VkFormat.R16G16B16A16_UINT,
        [TextureFormat.RGBA16_SINT]: VkFormat.R16G16B16A16_SINT,
        [TextureFormat.RGBA16_FLOAT]: VkFormat.R16G16B16A16_SFLOAT,
        [TextureFormat.R32_UINT]: VkFormat.R32_UINT,
        [TextureFormat.R32_SINT]: VkFormat.R32_SINT,
        [TextureFormat.RG32_UINT]: VkFormat.R32G32_UINT,
        [TextureFormat.RG32_SINT]: VkFormat.R32G32_SINT,
        [TextureFormat.RG32_FLOAT]: VkFormat.R32G32_SFLOAT,
        [TextureFormat.RGBA32_UINT]: VkFormat.R32G32B32A32_UINT,
        [TextureFormat.RGBA32_SINT]: VkFormat.R32G32B32A32_SINT,
        [TextureFormat.RGBA32_FLOAT]: VkFormat.R32G32B32A32_SFLOAT,
        [TextureFormat.RGB10A2_UNORM]: VkFormat.A2B10G10R10_UNORM_PACK32,
        [TextureFormat.RGB10A2_UINT]: VkFormat.A2B10G10R10_UINT_PACK32,
        [TextureFormat.RG11B10_UFLOAT]: VkFormat.B10G11R11_UFLOAT_PACK32,
        [TextureFormat.RGB9E5_UFLOAT]: VkFormat.E5B9G9R9_UFLOAT_PACK32,
        [TextureFormat.RGB8_UNORM]: VkFormat.R8G8B8_UNORM,
        [TextureFormat.RGB8_UNORM_SRGB]: VkFormat.R8G8B8_SRGB,
        [TextureFormat.RGB8_SNORM]: VkFormat.R8G8B8_SNORM,
        [TextureFormat.RGB8_UINT]: VkFormat.R8G8B8_UINT,
        [TextureFormat.RGB8_SINT]: VkFormat.R8G8B8_SINT,
        [TextureFormat.RGB16_UINT]: VkFormat.R16G16B16_UINT,
        [TextureFormat.RGB16_SINT]: VkFormat.R16G16B16_SINT,
        [TextureFormat.RGB16_FLOAT]: VkFormat.R16G16B16_SFLOAT,
        [TextureFormat.RGB32_UINT]: VkFormat.R32G32B32_UINT,
        [TextureFormat.RGB32_SINT]: VkFormat.R32G32B32_SINT,
        [TextureFormat.RGB32_FLOAT]: VkFormat.R32G32B32_SFLOAT,
        [TextureFormat.RGB565_UNORM]: VkFormat.R5G6B5_UNORM_PACK16,
        [TextureFormat.RGBA4_UNORM]: VkFormat.R4G4B4A4_UNORM_PACK16,
        [TextureFormat.RGB5A1_UNORM]: VkFormat.R5G5B5A1_UNORM_PACK16,
        [TextureFormat.R32_FLOAT]: VkFormat.R32_SFLOAT,
        [TextureFormat.BC1_RGBA_UNORM]: VkFormat.BC1_RGBA_UNORM_BLOCK,
        [TextureFormat.BC1_RGBA_UNORM_SRGB]: VkFormat.BC1_RGBA_SRGB_BLOCK,
        [TextureFormat.BC2_RGBA_UNORM]: VkFormat.BC2_UNORM_BLOCK,
        [TextureFormat.BC2_RGBA_UNORM_SRGB]: VkFormat.BC2_SRGB_BLOCK,
        [TextureFormat.BC4_R_SNORM]: VkFormat.BC4_SNORM_BLOCK,
        [TextureFormat.BC5_RG_SNORM]: VkFormat.BC5_SNORM_BLOCK,
        [TextureFormat.BC6H_RGB_UFLOAT]: VkFormat.BC6H_UFLOAT_BLOCK,
        [TextureFormat.BC6H_RGB_FLOAT]: VkFormat.BC6H_SFLOAT_BLOCK,
        [TextureFormat.ETC2_RGB8A1_UNORM]: VkFormat.ETC2_R8G8B8A1_UNORM_BLOCK,
        [TextureFormat.ETC2_RGB8A1_UNORM_SRGB]: VkFormat.ETC2_R8G8B8A1_SRGB_BLOCK,
        [TextureFormat.EAC_R11_SNORM]: VkFormat.EAC_R11_SNORM_BLOCK,
        [TextureFormat.EAC_RG11_SNORM]: VkFormat.EAC_R11G11_SNORM_BLOCK,
    };

    private static readonly _mapTextureFormatKtxTranscodeFormat: { [key: string]: number } = {
        [TextureFormat.RGBA8_UNORM]: KtxTranscodeFormat.RGBA32,
        [TextureFormat.ASTC_4X4_UNORM]: KtxTranscodeFormat.ASTC_4x4_RGBA,
        [TextureFormat.BC3_RGBA_UNORM]: KtxTranscodeFormat.BC3_RGBA,
        [TextureFormat.BC7_RGBA_UNORM]: KtxTranscodeFormat.BC7_RGBA,
        [TextureFormat.ETC2_RGBA8_UNORM]: KtxTranscodeFormat.ETC2_RGBA,
        [TextureFormat.PVRTC1_RGBA_4BPP_UNORM] : KtxTranscodeFormat.PVRTC1_4_RGBA,
        [TextureFormat.PVRTC1_RGB_4BPP_UNORM] : KtxTranscodeFormat.PVRTC1_4_RGB,
        // Basis transcodes to the same blocks for sRGB; only the GPU format differs.
        [TextureFormat.RGBA8_UNORM_SRGB]: KtxTranscodeFormat.RGBA32,
        [TextureFormat.ASTC_4X4_UNORM_SRGB]: KtxTranscodeFormat.ASTC_4x4_RGBA,
        [TextureFormat.BC3_RGBA_UNORM_SRGB]: KtxTranscodeFormat.BC3_RGBA,
        [TextureFormat.BC7_RGBA_UNORM_SRGB]: KtxTranscodeFormat.BC7_RGBA,
        [TextureFormat.ETC2_RGBA8_UNORM_SRGB]: KtxTranscodeFormat.ETC2_RGBA,
        // RGB (opaque) targets
        [TextureFormat.BC1_RGB_UNORM]: KtxTranscodeFormat.BC1_RGB,
        [TextureFormat.BC1_RGB_UNORM_SRGB]: KtxTranscodeFormat.BC1_RGB,
        [TextureFormat.ETC2_RGB8_UNORM]: KtxTranscodeFormat.ETC1_RGB,
        [TextureFormat.ETC2_RGB8_UNORM_SRGB]: KtxTranscodeFormat.ETC1_RGB,
        // One and two channel
        [TextureFormat.BC4_R_UNORM]: KtxTranscodeFormat.BC4_R,
        [TextureFormat.BC5_RG_UNORM]: KtxTranscodeFormat.BC5_RG,
        [TextureFormat.EAC_R11_UNORM]: KtxTranscodeFormat.ETC2_EAC_R11,
        [TextureFormat.EAC_RG11_UNORM]: KtxTranscodeFormat.ETC2_EAC_RG11,
    };

    private static readonly _mapKtxTranscodeFormatVkFormat: { [key: number]: number } = {
        [KtxTranscodeFormat.ETC1_RGB]: VkFormat.ETC2_R8G8B8_UNORM_BLOCK,
        [KtxTranscodeFormat.ETC2_RGBA]: VkFormat.ETC2_R8G8B8A8_UNORM_BLOCK,
        [KtxTranscodeFormat.BC1_RGB]: VkFormat.BC1_RGB_UNORM_BLOCK,
        [KtxTranscodeFormat.BC3_RGBA]: VkFormat.BC3_UNORM_BLOCK,
        [KtxTranscodeFormat.BC4_R]: VkFormat.BC4_UNORM_BLOCK,
        [KtxTranscodeFormat.BC5_RG]: VkFormat.BC5_UNORM_BLOCK,
        [KtxTranscodeFormat.BC7_RGBA]: VkFormat.BC7_UNORM_BLOCK,
        [KtxTranscodeFormat.PVRTC1_4_RGB]: VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG,
        [KtxTranscodeFormat.PVRTC1_4_RGBA]: VkFormat.PVRTC1_4BPP_UNORM_BLOCK_IMG,
        [KtxTranscodeFormat.ASTC_4x4_RGBA]: VkFormat.ASTC_4X4_UNORM_BLOCK,
        [KtxTranscodeFormat.RGBA32]: VkFormat.R8G8B8A8_UNORM,
        [KtxTranscodeFormat.RGB565]: VkFormat.R5G6B5_UNORM_PACK16,
        [KtxTranscodeFormat.BGR565]: VkFormat.B5G6R5_UNORM_PACK16,
        [KtxTranscodeFormat.RGBA4444]: VkFormat.R4G4B4A4_UNORM_PACK16,
        [KtxTranscodeFormat.PVRTC2_4_RGB]: VkFormat.PVRTC2_4BPP_UNORM_BLOCK_IMG,
        [KtxTranscodeFormat.PVRTC2_4_RGBA]: VkFormat.PVRTC2_4BPP_UNORM_BLOCK_IMG,
        [KtxTranscodeFormat.ETC2_EAC_R11]: VkFormat.EAC_R11_UNORM_BLOCK,
        [KtxTranscodeFormat.ETC2_EAC_RG11]: VkFormat.EAC_R11G11_UNORM_BLOCK,
    };

    /** sRGB format → its linear variant. */
    private static readonly _linearVariant: { [key: string]: TextureFormat } = Object.fromEntries(
        Object.entries(TextureUtilities._srgbVariant).map(([linear, srgb]) => [srgb, linear as TextureFormat])
    );

    /** Every sRGB format. */
    private static readonly _srgbFormats: TextureFormat[] = Object.values(TextureUtilities._srgbVariant);

    /** Channel layout of every format. */
    private static readonly _channelLayout: Record<TextureFormat, TextureChannelLayout> = {
        [TextureFormat.UNDEFINED]: "other",
        [TextureFormat.RGBA8_UNORM]: "rgba",
        [TextureFormat.RGBA8_UNORM_SRGB]: "rgba",
        [TextureFormat.R8_UNORM]: "r",
        [TextureFormat.RG8_UNORM]: "rg",
        [TextureFormat.DEPTH24_PLUS_STENCIL8]: "other",
        [TextureFormat.DEPTH32_FLOAT]: "other",
        [TextureFormat.R32_FLOAT]: "r",
        [TextureFormat.R32_TYPELESS]: "r",
        [TextureFormat.BC7_RGBA_UNORM]: "rgba",
        [TextureFormat.BC3_RGBA_UNORM]: "rgba",
        [TextureFormat.ETC2_RGBA8_UNORM]: "rgba",
        [TextureFormat.BC7_RGBA_UNORM_SRGB]: "rgba",
        [TextureFormat.BC3_RGBA_UNORM_SRGB]: "rgba",
        [TextureFormat.BC1_RGB_UNORM]: "rgb",
        [TextureFormat.BC1_RGB_UNORM_SRGB]: "rgb",
        [TextureFormat.BC4_R_UNORM]: "r",
        [TextureFormat.BC5_RG_UNORM]: "rg",
        [TextureFormat.ETC2_RGBA8_UNORM_SRGB]: "rgba",
        [TextureFormat.ETC2_RGB8_UNORM]: "rgb",
        [TextureFormat.ETC2_RGB8_UNORM_SRGB]: "rgb",
        [TextureFormat.EAC_R11_UNORM]: "r",
        [TextureFormat.EAC_RG11_UNORM]: "rg",
        [TextureFormat.ASTC_4X4_UNORM]: "rgba",
        [TextureFormat.ASTC_4X4_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_5X4_UNORM]: "rgba",
        [TextureFormat.ASTC_5X4_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_5X5_UNORM]: "rgba",
        [TextureFormat.ASTC_5X5_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_6X5_UNORM]: "rgba",
        [TextureFormat.ASTC_6X5_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_6X6_UNORM]: "rgba",
        [TextureFormat.ASTC_6X6_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_8X5_UNORM]: "rgba",
        [TextureFormat.ASTC_8X5_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_8X6_UNORM]: "rgba",
        [TextureFormat.ASTC_8X6_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_8X8_UNORM]: "rgba",
        [TextureFormat.ASTC_8X8_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_10X5_UNORM]: "rgba",
        [TextureFormat.ASTC_10X5_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_10X6_UNORM]: "rgba",
        [TextureFormat.ASTC_10X6_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_10X8_UNORM]: "rgba",
        [TextureFormat.ASTC_10X8_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_10X10_UNORM]: "rgba",
        [TextureFormat.ASTC_10X10_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_12X10_UNORM]: "rgba",
        [TextureFormat.ASTC_12X10_UNORM_SRGB]: "rgba",
        [TextureFormat.ASTC_12X12_UNORM]: "rgba",
        [TextureFormat.ASTC_12X12_UNORM_SRGB]: "rgba",
        [TextureFormat.PVRTC1_RGBA_4BPP_UNORM]: "rgba",
        [TextureFormat.PVRTC1_RGB_4BPP_UNORM]: "rgb",
        [TextureFormat.PVRTC1_RGBA_2BPP_UNORM]: "rgba",
        [TextureFormat.PVRTC1_RGB_2BPP_UNORM]: "rgb",
        [TextureFormat.R8_SNORM]: "r",
        [TextureFormat.R8_UINT]: "r",
        [TextureFormat.R8_SINT]: "r",
        [TextureFormat.RG8_SNORM]: "rg",
        [TextureFormat.RG8_UINT]: "rg",
        [TextureFormat.RG8_SINT]: "rg",
        [TextureFormat.RGBA8_SNORM]: "rgba",
        [TextureFormat.RGBA8_UINT]: "rgba",
        [TextureFormat.RGBA8_SINT]: "rgba",
        [TextureFormat.BGRA8_UNORM]: "rgba",
        [TextureFormat.BGRA8_UNORM_SRGB]: "rgba",
        [TextureFormat.R16_UINT]: "r",
        [TextureFormat.R16_SINT]: "r",
        [TextureFormat.R16_FLOAT]: "r",
        [TextureFormat.RG16_UINT]: "rg",
        [TextureFormat.RG16_SINT]: "rg",
        [TextureFormat.RG16_FLOAT]: "rg",
        [TextureFormat.RGBA16_UINT]: "rgba",
        [TextureFormat.RGBA16_SINT]: "rgba",
        [TextureFormat.RGBA16_FLOAT]: "rgba",
        [TextureFormat.R32_UINT]: "r",
        [TextureFormat.R32_SINT]: "r",
        [TextureFormat.RG32_UINT]: "rg",
        [TextureFormat.RG32_SINT]: "rg",
        [TextureFormat.RG32_FLOAT]: "rg",
        [TextureFormat.RGBA32_UINT]: "rgba",
        [TextureFormat.RGBA32_SINT]: "rgba",
        [TextureFormat.RGBA32_FLOAT]: "rgba",
        [TextureFormat.RGB10A2_UNORM]: "rgba",
        [TextureFormat.RGB10A2_UINT]: "rgba",
        [TextureFormat.RG11B10_UFLOAT]: "rgb",
        [TextureFormat.RGB9E5_UFLOAT]: "rgb",
        [TextureFormat.RGB8_UNORM]: "rgb",
        [TextureFormat.RGB8_UNORM_SRGB]: "rgb",
        [TextureFormat.RGB8_SNORM]: "rgb",
        [TextureFormat.RGB8_UINT]: "rgb",
        [TextureFormat.RGB8_SINT]: "rgb",
        [TextureFormat.RGB16_UINT]: "rgb",
        [TextureFormat.RGB16_SINT]: "rgb",
        [TextureFormat.RGB16_FLOAT]: "rgb",
        [TextureFormat.RGB32_UINT]: "rgb",
        [TextureFormat.RGB32_SINT]: "rgb",
        [TextureFormat.RGB32_FLOAT]: "rgb",
        [TextureFormat.RGB565_UNORM]: "rgb",
        [TextureFormat.RGBA4_UNORM]: "rgba",
        [TextureFormat.RGB5A1_UNORM]: "rgba",
        [TextureFormat.BC1_RGBA_UNORM]: "rgba",
        [TextureFormat.BC1_RGBA_UNORM_SRGB]: "rgba",
        [TextureFormat.BC2_RGBA_UNORM]: "rgba",
        [TextureFormat.BC2_RGBA_UNORM_SRGB]: "rgba",
        [TextureFormat.BC4_R_SNORM]: "r",
        [TextureFormat.BC5_RG_SNORM]: "rg",
        [TextureFormat.BC6H_RGB_UFLOAT]: "rgb",
        [TextureFormat.BC6H_RGB_FLOAT]: "rgb",
        [TextureFormat.ETC2_RGB8A1_UNORM]: "rgba",
        [TextureFormat.ETC2_RGB8A1_UNORM_SRGB]: "rgba",
        [TextureFormat.EAC_R11_SNORM]: "r",
        [TextureFormat.EAC_RG11_SNORM]: "rg",
    };

    /** Channel count of each layout. */
    private static readonly _layoutChannelCount: Record<TextureChannelLayout, number> = {
        rgba: 4, rgb: 3, rg: 2, r: 1, other: 0,
    };

    /** Formats whose mipmaps the WebGL and WebGPU backends can generate. */
    private static readonly _mipmapGenerationFormats: TextureFormat[] = [
        TextureFormat.RGBA8_UNORM,
        TextureFormat.RGBA8_UNORM_SRGB,
    ];

    /** ASTC format → block size in texels. */
    private static readonly _astcBlockSize: { [key: string]: { width: number; height: number } } = {
        [TextureFormat.ASTC_4X4_UNORM]: { width: 4, height: 4 },
        [TextureFormat.ASTC_4X4_UNORM_SRGB]: { width: 4, height: 4 },
        [TextureFormat.ASTC_5X4_UNORM]: { width: 5, height: 4 },
        [TextureFormat.ASTC_5X4_UNORM_SRGB]: { width: 5, height: 4 },
        [TextureFormat.ASTC_5X5_UNORM]: { width: 5, height: 5 },
        [TextureFormat.ASTC_5X5_UNORM_SRGB]: { width: 5, height: 5 },
        [TextureFormat.ASTC_6X5_UNORM]: { width: 6, height: 5 },
        [TextureFormat.ASTC_6X5_UNORM_SRGB]: { width: 6, height: 5 },
        [TextureFormat.ASTC_6X6_UNORM]: { width: 6, height: 6 },
        [TextureFormat.ASTC_6X6_UNORM_SRGB]: { width: 6, height: 6 },
        [TextureFormat.ASTC_8X5_UNORM]: { width: 8, height: 5 },
        [TextureFormat.ASTC_8X5_UNORM_SRGB]: { width: 8, height: 5 },
        [TextureFormat.ASTC_8X6_UNORM]: { width: 8, height: 6 },
        [TextureFormat.ASTC_8X6_UNORM_SRGB]: { width: 8, height: 6 },
        [TextureFormat.ASTC_8X8_UNORM]: { width: 8, height: 8 },
        [TextureFormat.ASTC_8X8_UNORM_SRGB]: { width: 8, height: 8 },
        [TextureFormat.ASTC_10X5_UNORM]: { width: 10, height: 5 },
        [TextureFormat.ASTC_10X5_UNORM_SRGB]: { width: 10, height: 5 },
        [TextureFormat.ASTC_10X6_UNORM]: { width: 10, height: 6 },
        [TextureFormat.ASTC_10X6_UNORM_SRGB]: { width: 10, height: 6 },
        [TextureFormat.ASTC_10X8_UNORM]: { width: 10, height: 8 },
        [TextureFormat.ASTC_10X8_UNORM_SRGB]: { width: 10, height: 8 },
        [TextureFormat.ASTC_10X10_UNORM]: { width: 10, height: 10 },
        [TextureFormat.ASTC_10X10_UNORM_SRGB]: { width: 10, height: 10 },
        [TextureFormat.ASTC_12X10_UNORM]: { width: 12, height: 10 },
        [TextureFormat.ASTC_12X10_UNORM_SRGB]: { width: 12, height: 10 },
        [TextureFormat.ASTC_12X12_UNORM]: { width: 12, height: 12 },
        [TextureFormat.ASTC_12X12_UNORM_SRGB]: { width: 12, height: 12 },
    };

    /** ASTC VkFormat (LDR UNORM/SRGB and HDR SFLOAT) → block size in texels. */
    private static readonly _astcVkBlockSize: { [key: number]: { width: number; height: number } } = {
        [VkFormat.ASTC_4X4_UNORM_BLOCK]: { width: 4, height: 4 },
        [VkFormat.ASTC_4X4_SRGB_BLOCK]: { width: 4, height: 4 },
        [VkFormat.ASTC_4X4_SFLOAT_BLOCK]: { width: 4, height: 4 },
        [VkFormat.ASTC_5X4_UNORM_BLOCK]: { width: 5, height: 4 },
        [VkFormat.ASTC_5X4_SRGB_BLOCK]: { width: 5, height: 4 },
        [VkFormat.ASTC_5X4_SFLOAT_BLOCK]: { width: 5, height: 4 },
        [VkFormat.ASTC_5X5_UNORM_BLOCK]: { width: 5, height: 5 },
        [VkFormat.ASTC_5X5_SRGB_BLOCK]: { width: 5, height: 5 },
        [VkFormat.ASTC_5X5_SFLOAT_BLOCK]: { width: 5, height: 5 },
        [VkFormat.ASTC_6X5_UNORM_BLOCK]: { width: 6, height: 5 },
        [VkFormat.ASTC_6X5_SRGB_BLOCK]: { width: 6, height: 5 },
        [VkFormat.ASTC_6X5_SFLOAT_BLOCK]: { width: 6, height: 5 },
        [VkFormat.ASTC_6X6_UNORM_BLOCK]: { width: 6, height: 6 },
        [VkFormat.ASTC_6X6_SRGB_BLOCK]: { width: 6, height: 6 },
        [VkFormat.ASTC_6X6_SFLOAT_BLOCK]: { width: 6, height: 6 },
        [VkFormat.ASTC_8X5_UNORM_BLOCK]: { width: 8, height: 5 },
        [VkFormat.ASTC_8X5_SRGB_BLOCK]: { width: 8, height: 5 },
        [VkFormat.ASTC_8X5_SFLOAT_BLOCK]: { width: 8, height: 5 },
        [VkFormat.ASTC_8X6_UNORM_BLOCK]: { width: 8, height: 6 },
        [VkFormat.ASTC_8X6_SRGB_BLOCK]: { width: 8, height: 6 },
        [VkFormat.ASTC_8X6_SFLOAT_BLOCK]: { width: 8, height: 6 },
        [VkFormat.ASTC_8X8_UNORM_BLOCK]: { width: 8, height: 8 },
        [VkFormat.ASTC_8X8_SRGB_BLOCK]: { width: 8, height: 8 },
        [VkFormat.ASTC_8X8_SFLOAT_BLOCK]: { width: 8, height: 8 },
        [VkFormat.ASTC_10X5_UNORM_BLOCK]: { width: 10, height: 5 },
        [VkFormat.ASTC_10X5_SRGB_BLOCK]: { width: 10, height: 5 },
        [VkFormat.ASTC_10X5_SFLOAT_BLOCK]: { width: 10, height: 5 },
        [VkFormat.ASTC_10X6_UNORM_BLOCK]: { width: 10, height: 6 },
        [VkFormat.ASTC_10X6_SRGB_BLOCK]: { width: 10, height: 6 },
        [VkFormat.ASTC_10X6_SFLOAT_BLOCK]: { width: 10, height: 6 },
        [VkFormat.ASTC_10X8_UNORM_BLOCK]: { width: 10, height: 8 },
        [VkFormat.ASTC_10X8_SRGB_BLOCK]: { width: 10, height: 8 },
        [VkFormat.ASTC_10X8_SFLOAT_BLOCK]: { width: 10, height: 8 },
        [VkFormat.ASTC_10X10_UNORM_BLOCK]: { width: 10, height: 10 },
        [VkFormat.ASTC_10X10_SRGB_BLOCK]: { width: 10, height: 10 },
        [VkFormat.ASTC_10X10_SFLOAT_BLOCK]: { width: 10, height: 10 },
        [VkFormat.ASTC_12X10_UNORM_BLOCK]: { width: 12, height: 10 },
        [VkFormat.ASTC_12X10_SRGB_BLOCK]: { width: 12, height: 10 },
        [VkFormat.ASTC_12X10_SFLOAT_BLOCK]: { width: 12, height: 10 },
        [VkFormat.ASTC_12X12_UNORM_BLOCK]: { width: 12, height: 12 },
        [VkFormat.ASTC_12X12_SRGB_BLOCK]: { width: 12, height: 12 },
        [VkFormat.ASTC_12X12_SFLOAT_BLOCK]: { width: 12, height: 12 },
    };

    /** ASTC HDR (SFLOAT) VkFormats. */
    private static readonly _astcHdrVkFormats: number[] = [
        VkFormat.ASTC_4X4_SFLOAT_BLOCK,
        VkFormat.ASTC_5X4_SFLOAT_BLOCK,
        VkFormat.ASTC_5X5_SFLOAT_BLOCK,
        VkFormat.ASTC_6X5_SFLOAT_BLOCK,
        VkFormat.ASTC_6X6_SFLOAT_BLOCK,
        VkFormat.ASTC_8X5_SFLOAT_BLOCK,
        VkFormat.ASTC_8X6_SFLOAT_BLOCK,
        VkFormat.ASTC_8X8_SFLOAT_BLOCK,
        VkFormat.ASTC_10X5_SFLOAT_BLOCK,
        VkFormat.ASTC_10X6_SFLOAT_BLOCK,
        VkFormat.ASTC_10X8_SFLOAT_BLOCK,
        VkFormat.ASTC_10X10_SFLOAT_BLOCK,
        VkFormat.ASTC_12X10_SFLOAT_BLOCK,
        VkFormat.ASTC_12X12_SFLOAT_BLOCK,
    ];

    /**
     * Checks whether a format is one of the PVRTC 1 formats.
     * WebGL only allows them on `TEXTURE_2D`, and they need power-of-two square sizes.
     * @param format The texture format.
     * @returns True for `PVRTC1_RGBA_4BPP_UNORM`, `PVRTC1_RGB_4BPP_UNORM`, `PVRTC1_RGBA_2BPP_UNORM` and `PVRTC1_RGB_2BPP_UNORM`.
     */
    public static isPvrtcFormat(format: TextureFormat): boolean {
        return format == TextureFormat.PVRTC1_RGBA_4BPP_UNORM
            || format == TextureFormat.PVRTC1_RGB_4BPP_UNORM
            || format == TextureFormat.PVRTC1_RGBA_2BPP_UNORM
            || format == TextureFormat.PVRTC1_RGB_2BPP_UNORM;
    }

    /**
     * Checks if the given texture format is a compressed texture format.
     * @param format - The texture format to check.
     * @returns true if a texture format is a compressed texture format.
     */
    public static isCompressedTextureFormat(format: TextureFormat): boolean {
        return this._compressedTextureFormats.indexOf(format) !== -1;
    }

    /**
     * Gets the number of mip levels for the given width and height.
     * This is the full chain down to 1x1: `floor(log2(max(width, height))) + 1`.
     * @param width The width.
     * @param height The height.
     * @returns The number of mip levels.
     */
    public static mipLevels(width: number, height: number): number {
        return Math.floor(Math.log2(Math.max(width, height))) + 1;
    }

    /**
     * Gets the number of mip levels, base included, halving the smaller side with `floor`
     * until it is at or below `minSize`. Returns `1` for non-positive or invalid sizes.
     * @param width The width.
     * @param height The height.
     * @param minSize The size at which the chain stops. `4` for Basis block formats, `1` otherwise.
     * @returns The number of mip levels.
     * @ai-generated
     */
    public static mipLevelCount(width: number, height: number, minSize: number = 1): number {
        let size = Math.floor(Math.min(width, height));
        let levels = 1;
        while (size > minSize) {
            size = Math.floor(size / 2);
            levels++;
        }
        return levels;
    }

    /**
     * Inspects data array which contains layers and mipmap levels and finds maximum number of mipmaps.
     * Maximum number is maximum mip levels of inspected layers.
     * @param data The data per layer per mip level.
     * @returns The largest mip count of any layer, at least `1`. `1` when there is no data.
     */
    public static maxMipLevels(data?: Uint8Array[][] | HTMLImageElement[][]) {
        if(!data) {
            return 1;
        }

        let maxMipLevels = 1;
        for (const layer of data) {
            maxMipLevels = Math.max(maxMipLevels, layer?.length ?? 0);
        }
        return maxMipLevels;
    }

    /**
     * Gets the approximate VRAM size of one mip level of the given format and size. Compressed sizes are aligned to the block size.
     *
     * @param textureFormat The texture format.
     * @param width Texture width in pixels.
     * @param height Texture height in pixels.
     * @returns The size in bytes.
     * @throws Error when the format has no known VkFormat mapping.
     */
    public static getVRamSize( textureFormat: TextureFormat, width: number, height: number): number {
        const bytesPerPixel = this._bytesPerPixel[textureFormat];
        if (bytesPerPixel) {
            return width * height * bytesPerPixel;
        }

        let vkFormat = this._textureFormatVkFormat[textureFormat];
        if (!vkFormat) {
            throw new Error(`TextureUtilities.getVRamSize: Not implemented: ${textureFormat} (no VkFormat mapping).`);
        }

        const texInfo = TextureFormatInfo.fromVkFormat(vkFormat);

        if(texInfo.blockWidth > 1){
            width = AlignUtilities.align(width, texInfo.blockWidth);
        }
        if(texInfo.blockHeight > 1){
            height = AlignUtilities.align(height, texInfo.blockHeight);
        }

        return width * height * texInfo.pixelSize;
    }

    /**
     * Converts the VkFormat to TextureFormat.
     * @param vkFormat The VK format.
     * @returns The texture format.
     * @throws Error when the VkFormat has no texture format mapping.
     */
    public static convertVkFormatToTextureFormat(vkFormat: VkFormat): TextureFormat {
        const format = this._vkFormatTextureFormat[vkFormat];
        if (!format) {
            throw new Error(`TextureUtilities.convertVkFormatToTextureFormat: Not implemented: ${vkFormat} (no texture format mapping).`);
        }
        return format;
    }

    /**
     * Maps the Texture Format to Ktx Transcode Format.
     * @param textureFormat The texture format.
     * @returns The Ktx Transcode Format.
     * @throws Error when the texture format is not a KTX2 transcode target.
     */
    public static convertTextureFormatToKtxTranscodeFormat(textureFormat: TextureFormat): KtxTranscodeFormat {
        const format = this._mapTextureFormatKtxTranscodeFormat[textureFormat];
        // ETC1_RGB is 0, so only a missing entry counts as unmapped.
        if (format === undefined) {
            throw new Error(`TextureUtilities.convertTextureFormatToKtxTranscodeFormat: Not implemented: ${textureFormat} (not a KTX2 transcode target).`);
        }
        return format;
    }

    /**
     * Converts the Ktx Transcode Format to VkFormat.
     * @param transcodeFormat The KTX transcode format.
     * @returns The VkFormat.
     * @throws Error when the transcode format has no VkFormat mapping.
     */
    public static convertKtxTranscodeFormatToVkFormat(transcodeFormat: KtxTranscodeFormat): VkFormat {
        const format = this._mapKtxTranscodeFormatVkFormat[transcodeFormat];
        if (!format) {
            throw new Error(`TextureUtilities.convertKtxTranscodeFormatToVkFormat: Not implemented: ${transcodeFormat} (no VkFormat mapping).`);
        }
        return format;
    }

    /**
     * Maps the linear format to the srgb variant.
     * @param textureFormat The linear format.
     * @return The srgb variant, or the format itself if it is already sRGB or has no sRGB variant (e.g. PVRTC).
     */
    public static convertToSrgbVariant(textureFormat: TextureFormat) : TextureFormat {
        return this._srgbVariant[textureFormat] ?? textureFormat;
    }

    /**
     * Maps the srgb format to the linear variant.
     * @param textureFormat The srgb format.
     * @return The linear variant, or the format itself if it is already linear.
     */
    public static convertToLinearVariant(textureFormat: TextureFormat) : TextureFormat {
        return this._linearVariant[textureFormat] ?? textureFormat;
    }

    /**
     * Checks whether the texture format is an sRGB format.
     * @param textureFormat The texture format to check.
     * @return True if srgb texture format.
     */
    public static isSrgbFormat(textureFormat: TextureFormat) : boolean {
        return this._srgbFormats.includes(textureFormat);
    }
    /**
     * Gets the channel layout of a format.
     * @param format The texture format.
     * @returns The layout; `"other"` for depth, stencil and undefined.
     * @ai-generated
     */
    public static channelLayout(format: TextureFormat): TextureChannelLayout {
        const layout = this._channelLayout[format];
        if (layout === undefined) {
            throw new Error(`TextureUtilities.channelLayout: unknown texture format '${format}'.`);
        }
        return layout;
    }

    /**
     * Gets the number of color channels of a format.
     * @param format The texture format.
     * @returns 4, 3, 2 or 1; 0 for depth, stencil and undefined.
     * @ai-generated
     */
    public static channelCount(format: TextureFormat): number {
        return this._layoutChannelCount[this.channelLayout(format)];
    }

    /**
     * Checks whether a format is part of an sRGB/linear pair. True for both sides of the pair.
     * @param format The texture format.
     * @ai-generated
     */
    public static hasSrgbVariant(format: TextureFormat): boolean {
        return this._srgbVariant[format] !== undefined || this._linearVariant[format] !== undefined;
    }

    /**
     * Gets the variant of a format for a color space.
     * @param format The texture format.
     * @param colorSpace The color space.
     * @returns The sRGB or linear variant, or the format itself if it has no variant.
     * @ai-generated
     */
    public static forColorSpace(format: TextureFormat, colorSpace: ColorSpace): TextureFormat {
        switch (colorSpace) {
            case ColorSpace.SRGB:
                return this.convertToSrgbVariant(format);
            case ColorSpace.LINEAR:
                return this.convertToLinearVariant(format);
            default:
                throw new Error(`TextureUtilities.forColorSpace: unknown color space '${colorSpace}'.`);
        }
    }

    /**
     * Gets the color space of a format.
     * @param format The texture format.
     * @returns `ColorSpace.SRGB` for sRGB formats, otherwise `ColorSpace.LINEAR`.
     * @ai-generated
     */
    public static colorSpaceOfFormat(format: TextureFormat): ColorSpace {
        return this.isSrgbFormat(format) ? ColorSpace.SRGB : ColorSpace.LINEAR;
    }

    /**
     * Checks whether the framework can generate mipmaps for a format.
     * @param format The texture format.
     * @returns True for `RGBA8_UNORM` and `RGBA8_UNORM_SRGB`.
     * @ai-generated
     */
    public static supportsMipmapGeneration(format: TextureFormat): boolean {
        return this._mipmapGenerationFormats.includes(format);
    }

    /**
     * Checks whether a format is an ASTC format.
     * @param format The texture format.
     * @ai-generated
     */
    public static isAstcFormat(format: TextureFormat): boolean {
        return this._astcBlockSize[format] !== undefined;
    }

    /**
     * Gets the ASTC block size of a {@link TextureFormat} or a ris-ktx2 `VkFormat` (LDR and HDR).
     * @param format The texture format or VkFormat number.
     * @returns The block size, or null if the format is not ASTC.
     * @ai-generated
     */
    public static astcBlockSize(format: TextureFormat | number): { width: number; height: number } | null {
        const size = typeof format === "number" ? this._astcVkBlockSize[format] : this._astcBlockSize[format];
        return size ? { ...size } : null;
    }

    /**
     * Checks whether a ris-ktx2 `VkFormat` is an ASTC HDR (SFLOAT) format.
     * @param vkFormat The VkFormat number.
     * @ai-generated
     */
    public static isAstcHdr(vkFormat: number): boolean {
        return this._astcHdrVkFormats.includes(vkFormat);
    }
}
