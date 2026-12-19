/**
 * The texture format.
 */
export enum TextureFormat {
    /**
     * Default value.
     For unknown texture format.
     */
    UNDEFINED = "UNDEFINED",

    /**
     * Red, green, blue, and alpha channels.
     * 8-bit integer per channel.
     * [0, 255] converted to/from float [0, 1] in shader.
     * */
    RGBA8_UNORM = "RGBA8_UNORM",

    /**
     * Red, green, blue, and alpha channels.
     * 8-bit integer per channel.
     * Srgb-color [0, 255] converted to/from linear-color float [0, 1] in shader.
     */
    RGBA8_UNORM_SRGB = "RGBA8_UNORM_SRGB",

    /** Red channel, 8-bit unsigned normalized. */
    R8_UNORM = "R8_UNORM",

    /** Red and green channels, 8-bit unsigned normalized per channel. */
    RG8_UNORM = "RG8_UNORM",

    /**
     * Depth 24 and stencil 8.
     */
    DEPTH24_PLUS_STENCIL8 = "DEPTH24_PLUS_STENCIL8",

    /**
     * The depth 32 float.
     */
    DEPTH32_FLOAT = "DEPTH32_FLOAT",

    R32_FLOAT = "R32_FLOAT",
    /**
     * The 32-bit float format with one red component. It is typeless.

     Valid only for D3D11.
     */
    R32_TYPELESS = "R32_TYPELESS",
    /**
     * The BC7 compressed format with four 8-bit normalized unsigned integer components in RGBA order.
     */
    BC7_RGBA_UNORM = "BC7_RGBA_UNORM",
    /**
     * The BC3 compressed format with four 8-bit normalized unsigned integer components in RGBA order.
     */
    BC3_RGBA_UNORM = "BC3_RGBA_UNORM",
    /**
     * The ETC2 compressed format with four 8-bit normalized unsigned integer components in RGBA order.
     */
    ETC2_RGBA8_UNORM = "ETC2_RGBA8_UNORM",

    /** BC7 RGBA, sRGB. Requires EXT_texture_compression_bptc (WebGL) or texture-compression-bc (WebGPU). */
    BC7_RGBA_UNORM_SRGB = "BC7_RGBA_UNORM_SRGB",

    /** BC3 (DXT5) RGBA, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL) or texture-compression-bc (WebGPU). */
    BC3_RGBA_UNORM_SRGB = "BC3_RGBA_UNORM_SRGB",

    /** BC1 (DXT1) RGB. Requires WEBGL_compressed_texture_s3tc (WebGL) or texture-compression-bc (WebGPU). */
    BC1_RGB_UNORM = "BC1_RGB_UNORM",

    /** BC1 (DXT1) RGB, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL). WebGPU only has BC1 RGBA, which is used instead. */
    BC1_RGB_UNORM_SRGB = "BC1_RGB_UNORM_SRGB",

    /** BC4 (RGTC1) red. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC4_R_UNORM = "BC4_R_UNORM",

    /** BC5 (RGTC2) red and green. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC5_RG_UNORM = "BC5_RG_UNORM",

    /** ETC2 RGBA8 with EAC alpha, sRGB. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGBA8_UNORM_SRGB = "ETC2_RGBA8_UNORM_SRGB",

    /** ETC2 RGB8. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8_UNORM = "ETC2_RGB8_UNORM",

    /** ETC2 RGB8, sRGB. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8_UNORM_SRGB = "ETC2_RGB8_UNORM_SRGB",

    /** EAC R11 red. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_R11_UNORM = "EAC_R11_UNORM",

    /** EAC RG11 red and green. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_RG11_UNORM = "EAC_RG11_UNORM",


    /** The ASTC 4x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_4X4_UNORM = "ASTC_4X4_UNORM",

    /** The ASTC 4x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_4X4_UNORM_SRGB = "ASTC_4X4_UNORM_SRGB",

    /** The ASTC 5x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_5X4_UNORM = "ASTC_5X4_UNORM",

    /** The ASTC 5x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_5X4_UNORM_SRGB = "ASTC_5X4_UNORM_SRGB",

    /** The ASTC 5x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_5X5_UNORM = "ASTC_5X5_UNORM",

    /** The ASTC 5x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_5X5_UNORM_SRGB = "ASTC_5X5_UNORM_SRGB",

    /** The ASTC 6x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_6X5_UNORM = "ASTC_6X5_UNORM",

    /** The ASTC 6x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_6X5_UNORM_SRGB = "ASTC_6X5_UNORM_SRGB",

    /** The ASTC 6x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_6X6_UNORM = "ASTC_6X6_UNORM",

    /** The ASTC 6x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_6X6_UNORM_SRGB = "ASTC_6X6_UNORM_SRGB",

    /** The ASTC 8x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_8X5_UNORM = "ASTC_8X5_UNORM",

    /** The ASTC 8x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_8X5_UNORM_SRGB = "ASTC_8X5_UNORM_SRGB",

    /** The ASTC 8x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_8X6_UNORM = "ASTC_8X6_UNORM",

    /** The ASTC 8x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_8X6_UNORM_SRGB = "ASTC_8X6_UNORM_SRGB",

    /** The ASTC 8x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_8X8_UNORM = "ASTC_8X8_UNORM",

    /** The ASTC 8x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_8X8_UNORM_SRGB = "ASTC_8X8_UNORM_SRGB",

    /** The ASTC 10x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X5_UNORM = "ASTC_10X5_UNORM",

    /** The ASTC 10x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X5_UNORM_SRGB = "ASTC_10X5_UNORM_SRGB",

    /** The ASTC 10x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X6_UNORM = "ASTC_10X6_UNORM",

    /** The ASTC 10x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X6_UNORM_SRGB = "ASTC_10X6_UNORM_SRGB",

    /** The ASTC 10x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X8_UNORM = "ASTC_10X8_UNORM",

    /** The ASTC 10x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X8_UNORM_SRGB = "ASTC_10X8_UNORM_SRGB",

    /** The ASTC 10x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X10_UNORM = "ASTC_10X10_UNORM",

    /** The ASTC 10x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X10_UNORM_SRGB = "ASTC_10X10_UNORM_SRGB",

    /** The ASTC 12x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_12X10_UNORM = "ASTC_12X10_UNORM",

    /** The ASTC 12x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_12X10_UNORM_SRGB = "ASTC_12X10_UNORM_SRGB",

    /** The ASTC 12x12 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_12X12_UNORM = "ASTC_12X12_UNORM",

    /** The ASTC 12x12 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_12X12_UNORM_SRGB = "ASTC_12X12_UNORM_SRGB",

    /** The PVRTC1 compressed format at 4 bits per pixel with RGBA components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGBA_4BPP_UNORM = "PVRTC1_RGBA_4BPP_UNORM",

    /** The PVRTC1 compressed format at 4 bits per pixel with RGB components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGB_4BPP_UNORM = "PVRTC1_RGB_4BPP_UNORM",

    /** The PVRTC1 compressed format at 2 bits per pixel with RGBA components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGBA_2BPP_UNORM = "PVRTC1_RGBA_2BPP_UNORM",

    /** The PVRTC1 compressed format at 2 bits per pixel with RGB components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGB_2BPP_UNORM = "PVRTC1_RGB_2BPP_UNORM",

    // One, two and four channel uncompressed formats.

    /** Red, 8-bit signed normalized. */
    R8_SNORM = "R8_SNORM",

    /** Red, 8-bit unsigned integer. */
    R8_UINT = "R8_UINT",

    /** Red, 8-bit signed integer. */
    R8_SINT = "R8_SINT",

    /** Red and green, 8-bit signed normalized. */
    RG8_SNORM = "RG8_SNORM",

    /** Red and green, 8-bit unsigned integer. */
    RG8_UINT = "RG8_UINT",

    /** Red and green, 8-bit signed integer. */
    RG8_SINT = "RG8_SINT",

    /** RGBA, 8-bit signed normalized. */
    RGBA8_SNORM = "RGBA8_SNORM",

    /** RGBA, 8-bit unsigned integer. */
    RGBA8_UINT = "RGBA8_UINT",

    /** RGBA, 8-bit signed integer. */
    RGBA8_SINT = "RGBA8_SINT",

    /** Blue, green, red, alpha, 8-bit unsigned normalized. WebGPU only. */
    BGRA8_UNORM = "BGRA8_UNORM",

    /** Blue, green, red, alpha, 8-bit, sRGB. WebGPU only. */
    BGRA8_UNORM_SRGB = "BGRA8_UNORM_SRGB",

    /** Red, 16-bit unsigned integer. */
    R16_UINT = "R16_UINT",

    /** Red, 16-bit signed integer. */
    R16_SINT = "R16_SINT",

    /** Red, 16-bit float. */
    R16_FLOAT = "R16_FLOAT",

    /** Red and green, 16-bit unsigned integer. */
    RG16_UINT = "RG16_UINT",

    /** Red and green, 16-bit signed integer. */
    RG16_SINT = "RG16_SINT",

    /** Red and green, 16-bit float. */
    RG16_FLOAT = "RG16_FLOAT",

    /** RGBA, 16-bit unsigned integer. */
    RGBA16_UINT = "RGBA16_UINT",

    /** RGBA, 16-bit signed integer. */
    RGBA16_SINT = "RGBA16_SINT",

    /** RGBA, 16-bit float. */
    RGBA16_FLOAT = "RGBA16_FLOAT",

    /** Red, 32-bit unsigned integer. */
    R32_UINT = "R32_UINT",

    /** Red, 32-bit signed integer. */
    R32_SINT = "R32_SINT",

    /** Red and green, 32-bit unsigned integer. */
    RG32_UINT = "RG32_UINT",

    /** Red and green, 32-bit signed integer. */
    RG32_SINT = "RG32_SINT",

    /** Red and green, 32-bit float. */
    RG32_FLOAT = "RG32_FLOAT",

    /** RGBA, 32-bit unsigned integer. */
    RGBA32_UINT = "RGBA32_UINT",

    /** RGBA, 32-bit signed integer. */
    RGBA32_SINT = "RGBA32_SINT",

    /** RGBA, 32-bit float. */
    RGBA32_FLOAT = "RGBA32_FLOAT",

    /** RGB 10-bit and alpha 2-bit, unsigned normalized. */
    RGB10A2_UNORM = "RGB10A2_UNORM",

    /** RGB 10-bit and alpha 2-bit, unsigned integer. */
    RGB10A2_UINT = "RGB10A2_UINT",

    /** Packed unsigned float, 11-bit red and green, 10-bit blue. */
    RG11B10_UFLOAT = "RG11B10_UFLOAT",

    /** Shared exponent unsigned float, 9-bit RGB and 5-bit exponent. */
    RGB9E5_UFLOAT = "RGB9E5_UFLOAT",

    // WebGL-only uncompressed formats. WebGPU has no RGB formats.

    /** RGB, 8-bit unsigned normalized. WebGL only. */
    RGB8_UNORM = "RGB8_UNORM",

    /** RGB, 8-bit, sRGB. WebGL only. */
    RGB8_UNORM_SRGB = "RGB8_UNORM_SRGB",

    /** RGB, 8-bit signed normalized. WebGL only. */
    RGB8_SNORM = "RGB8_SNORM",

    /** RGB, 8-bit unsigned integer. WebGL only. */
    RGB8_UINT = "RGB8_UINT",

    /** RGB, 8-bit signed integer. WebGL only. */
    RGB8_SINT = "RGB8_SINT",

    /** RGB, 16-bit unsigned integer. WebGL only. */
    RGB16_UINT = "RGB16_UINT",

    /** RGB, 16-bit signed integer. WebGL only. */
    RGB16_SINT = "RGB16_SINT",

    /** RGB, 16-bit float. WebGL only. */
    RGB16_FLOAT = "RGB16_FLOAT",

    /** RGB, 32-bit unsigned integer. WebGL only. */
    RGB32_UINT = "RGB32_UINT",

    /** RGB, 32-bit signed integer. WebGL only. */
    RGB32_SINT = "RGB32_SINT",

    /** RGB, 32-bit float. WebGL only. */
    RGB32_FLOAT = "RGB32_FLOAT",

    /** Packed RGB, 5-6-5 bits. WebGL only. */
    RGB565_UNORM = "RGB565_UNORM",

    /** Packed RGBA, 4 bits each. WebGL only. */
    RGBA4_UNORM = "RGBA4_UNORM",

    /** Packed RGB 5 bits each and alpha 1 bit. WebGL only. */
    RGB5A1_UNORM = "RGB5A1_UNORM",

    // More compressed formats.

    /** BC1 (DXT1) RGBA. Requires WEBGL_compressed_texture_s3tc (WebGL) or texture-compression-bc (WebGPU). */
    BC1_RGBA_UNORM = "BC1_RGBA_UNORM",

    /** BC1 (DXT1) RGBA, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL) or texture-compression-bc (WebGPU). */
    BC1_RGBA_UNORM_SRGB = "BC1_RGBA_UNORM_SRGB",

    /** BC2 (DXT3) RGBA. Requires WEBGL_compressed_texture_s3tc (WebGL) or texture-compression-bc (WebGPU). */
    BC2_RGBA_UNORM = "BC2_RGBA_UNORM",

    /** BC2 (DXT3) RGBA, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL) or texture-compression-bc (WebGPU). */
    BC2_RGBA_UNORM_SRGB = "BC2_RGBA_UNORM_SRGB",

    /** BC4 (RGTC1) red, signed. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC4_R_SNORM = "BC4_R_SNORM",

    /** BC5 (RGTC2) red and green, signed. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC5_RG_SNORM = "BC5_RG_SNORM",

    /** BC6H RGB, unsigned float. Requires EXT_texture_compression_bptc (WebGL) or texture-compression-bc (WebGPU). */
    BC6H_RGB_UFLOAT = "BC6H_RGB_UFLOAT",

    /** BC6H RGB, signed float. Requires EXT_texture_compression_bptc (WebGL) or texture-compression-bc (WebGPU). */
    BC6H_RGB_FLOAT = "BC6H_RGB_FLOAT",

    /** ETC2 RGB8 with 1-bit alpha. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8A1_UNORM = "ETC2_RGB8A1_UNORM",

    /** ETC2 RGB8 with 1-bit alpha, sRGB. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8A1_UNORM_SRGB = "ETC2_RGB8A1_UNORM_SRGB",

    /** EAC R11 red, signed. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_R11_SNORM = "EAC_R11_SNORM",

    /** EAC RG11 red and green, signed. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_RG11_SNORM = "EAC_RG11_SNORM",
}

/** Every ASTC texture format (linear and sRGB). They require `WEBGL_compressed_texture_astc` on WebGL2 and `texture-compression-astc` on WebGPU. */
export const ASTC_TEXTURE_FORMATS = [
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
]