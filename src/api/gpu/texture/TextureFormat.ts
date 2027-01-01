/**
 * The texture format.
 */
export enum TextureFormat {
    /**
     * Default value.
     For unknown texture format.
     */
    UNDEFINED = "undefined",

    /**
     * Red, green, blue, and alpha channels.
     * 8-bit integer per channel.
     * [0, 255] converted to/from float [0, 1] in shader.
     * */
    RGBA8_UNORM = "rgba8-unorm",

    /**
     * Red, green, blue, and alpha channels.
     * 8-bit integer per channel.
     * Srgb-color [0, 255] converted to/from linear-color float [0, 1] in shader.
     */
    RGBA8_UNORM_SRGB = "rgba8-unorm-srgb",

    /** Red channel, 8-bit unsigned normalized. */
    R8_UNORM = "r8-unorm",

    /** Red and green channels, 8-bit unsigned normalized per channel. */
    RG8_UNORM = "rg8-unorm",

    /**
     * Depth 24 and stencil 8.
     */
    DEPTH24_PLUS_STENCIL8 = "depth24-plus-stencil8",

    /**
     * The depth 32 float.
     */
    DEPTH32_FLOAT = "depth32-float",

    R32_FLOAT = "r32-float",
    /**
     * The 32-bit float format with one red component. It is typeless.

     Valid only for D3D11.
     */
    R32_TYPELESS = "r32-typeless",
    /**
     * The BC7 compressed format with four 8-bit normalized unsigned integer components in RGBA order.
     */
    BC7_RGBA_UNORM = "bc7-rgba-unorm",
    /**
     * The BC3 compressed format with four 8-bit normalized unsigned integer components in RGBA order.
     */
    BC3_RGBA_UNORM = "bc3-rgba-unorm",
    /**
     * The ETC2 compressed format with four 8-bit normalized unsigned integer components in RGBA order.
     */
    ETC2_RGBA8_UNORM = "etc2-rgba8-unorm",

    /** BC7 RGBA, sRGB. Requires EXT_texture_compression_bptc (WebGL) or texture-compression-bc (WebGPU). */
    BC7_RGBA_UNORM_SRGB = "bc7-rgba-unorm-srgb",

    /** BC3 (DXT5) RGBA, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL) or texture-compression-bc (WebGPU). */
    BC3_RGBA_UNORM_SRGB = "bc3-rgba-unorm-srgb",

    /** BC1 (DXT1) RGB. Requires WEBGL_compressed_texture_s3tc (WebGL) or texture-compression-bc (WebGPU). */
    BC1_RGB_UNORM = "bc1-rgb-unorm",

    /** BC1 (DXT1) RGB, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL). WebGPU only has BC1 RGBA, which is used instead. */
    BC1_RGB_UNORM_SRGB = "bc1-rgb-unorm-srgb",

    /** BC4 (RGTC1) red. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC4_R_UNORM = "bc4-r-unorm",

    /** BC5 (RGTC2) red and green. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC5_RG_UNORM = "bc5-rg-unorm",

    /** ETC2 RGBA8 with EAC alpha, sRGB. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGBA8_UNORM_SRGB = "etc2-rgba8-unorm-srgb",

    /** ETC2 RGB8. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8_UNORM = "etc2-rgb8-unorm",

    /** ETC2 RGB8, sRGB. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8_UNORM_SRGB = "etc2-rgb8-unorm-srgb",

    /** EAC R11 red. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_R11_UNORM = "eac-r11-unorm",

    /** EAC RG11 red and green. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_RG11_UNORM = "eac-rg11-unorm",


    /** The ASTC 4x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_4X4_UNORM = "astc-4x4-unorm",

    /** The ASTC 4x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_4X4_UNORM_SRGB = "astc-4x4-unorm-srgb",

    /** The ASTC 5x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_5X4_UNORM = "astc-5x4-unorm",

    /** The ASTC 5x4 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_5X4_UNORM_SRGB = "astc-5x4-unorm-srgb",

    /** The ASTC 5x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_5X5_UNORM = "astc-5x5-unorm",

    /** The ASTC 5x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_5X5_UNORM_SRGB = "astc-5x5-unorm-srgb",

    /** The ASTC 6x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_6X5_UNORM = "astc-6x5-unorm",

    /** The ASTC 6x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_6X5_UNORM_SRGB = "astc-6x5-unorm-srgb",

    /** The ASTC 6x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_6X6_UNORM = "astc-6x6-unorm",

    /** The ASTC 6x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_6X6_UNORM_SRGB = "astc-6x6-unorm-srgb",

    /** The ASTC 8x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_8X5_UNORM = "astc-8x5-unorm",

    /** The ASTC 8x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_8X5_UNORM_SRGB = "astc-8x5-unorm-srgb",

    /** The ASTC 8x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_8X6_UNORM = "astc-8x6-unorm",

    /** The ASTC 8x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_8X6_UNORM_SRGB = "astc-8x6-unorm-srgb",

    /** The ASTC 8x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_8X8_UNORM = "astc-8x8-unorm",

    /** The ASTC 8x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_8X8_UNORM_SRGB = "astc-8x8-unorm-srgb",

    /** The ASTC 10x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X5_UNORM = "astc-10x5-unorm",

    /** The ASTC 10x5 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X5_UNORM_SRGB = "astc-10x5-unorm-srgb",

    /** The ASTC 10x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X6_UNORM = "astc-10x6-unorm",

    /** The ASTC 10x6 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X6_UNORM_SRGB = "astc-10x6-unorm-srgb",

    /** The ASTC 10x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X8_UNORM = "astc-10x8-unorm",

    /** The ASTC 10x8 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X8_UNORM_SRGB = "astc-10x8-unorm-srgb",

    /** The ASTC 10x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_10X10_UNORM = "astc-10x10-unorm",

    /** The ASTC 10x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_10X10_UNORM_SRGB = "astc-10x10-unorm-srgb",

    /** The ASTC 12x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_12X10_UNORM = "astc-12x10-unorm",

    /** The ASTC 12x10 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_12X10_UNORM_SRGB = "astc-12x10-unorm-srgb",

    /** The ASTC 12x12 compressed format with four 8-bit normalized unsigned integer components in RGBA order. */
    ASTC_12X12_UNORM = "astc-12x12-unorm",

    /** The ASTC 12x12 compressed format with four 8-bit normalized unsigned integer components in RGBA order, sRGB-encoded color. */
    ASTC_12X12_UNORM_SRGB = "astc-12x12-unorm-srgb",

    /** The PVRTC1 compressed format at 4 bits per pixel with RGBA components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGBA_4BPP_UNORM = "pvrtc1-rgba-4bpp-unorm",

    /** The PVRTC1 compressed format at 4 bits per pixel with RGB components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGB_4BPP_UNORM = "pvrtc1-rgb-4bpp-unorm",

    /** The PVRTC1 compressed format at 2 bits per pixel with RGBA components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGBA_2BPP_UNORM = "pvrtc1-rgba-2bpp-unorm",

    /** The PVRTC1 compressed format at 2 bits per pixel with RGB components. Requires WEBGL_compressed_texture_pvrtc. */
    PVRTC1_RGB_2BPP_UNORM = "pvrtc1-rgb-2bpp-unorm",

    // One, two and four channel uncompressed formats.

    /** Red, 8-bit signed normalized. */
    R8_SNORM = "r8-snorm",

    /** Red, 8-bit unsigned integer. */
    R8_UINT = "r8-uint",

    /** Red, 8-bit signed integer. */
    R8_SINT = "r8-sint",

    /** Red and green, 8-bit signed normalized. */
    RG8_SNORM = "rg8-snorm",

    /** Red and green, 8-bit unsigned integer. */
    RG8_UINT = "rg8-uint",

    /** Red and green, 8-bit signed integer. */
    RG8_SINT = "rg8-sint",

    /** RGBA, 8-bit signed normalized. */
    RGBA8_SNORM = "rgba8-snorm",

    /** RGBA, 8-bit unsigned integer. */
    RGBA8_UINT = "rgba8-uint",

    /** RGBA, 8-bit signed integer. */
    RGBA8_SINT = "rgba8-sint",

    /** Blue, green, red, alpha, 8-bit unsigned normalized. WebGPU only. */
    BGRA8_UNORM = "bgra8-unorm",

    /** Blue, green, red, alpha, 8-bit, sRGB. WebGPU only. */
    BGRA8_UNORM_SRGB = "bgra8-unorm-srgb",

    /** Red, 16-bit unsigned integer. */
    R16_UINT = "r16-uint",

    /** Red, 16-bit signed integer. */
    R16_SINT = "r16-sint",

    /** Red, 16-bit float. */
    R16_FLOAT = "r16-float",

    /** Red and green, 16-bit unsigned integer. */
    RG16_UINT = "rg16-uint",

    /** Red and green, 16-bit signed integer. */
    RG16_SINT = "rg16-sint",

    /** Red and green, 16-bit float. */
    RG16_FLOAT = "rg16-float",

    /** RGBA, 16-bit unsigned integer. */
    RGBA16_UINT = "rgba16-uint",

    /** RGBA, 16-bit signed integer. */
    RGBA16_SINT = "rgba16-sint",

    /** RGBA, 16-bit float. */
    RGBA16_FLOAT = "rgba16-float",

    /** Red, 32-bit unsigned integer. */
    R32_UINT = "r32-uint",

    /** Red, 32-bit signed integer. */
    R32_SINT = "r32-sint",

    /** Red and green, 32-bit unsigned integer. */
    RG32_UINT = "rg32-uint",

    /** Red and green, 32-bit signed integer. */
    RG32_SINT = "rg32-sint",

    /** Red and green, 32-bit float. */
    RG32_FLOAT = "rg32-float",

    /** RGBA, 32-bit unsigned integer. */
    RGBA32_UINT = "rgba32-uint",

    /** RGBA, 32-bit signed integer. */
    RGBA32_SINT = "rgba32-sint",

    /** RGBA, 32-bit float. */
    RGBA32_FLOAT = "rgba32-float",

    /** RGB 10-bit and alpha 2-bit, unsigned normalized. */
    RGB10A2_UNORM = "rgb10a2-unorm",

    /** RGB 10-bit and alpha 2-bit, unsigned integer. */
    RGB10A2_UINT = "rgb10a2-uint",

    /** Packed unsigned float, 11-bit red and green, 10-bit blue. */
    RG11B10_UFLOAT = "rg11b10-ufloat",

    /** Shared exponent unsigned float, 9-bit RGB and 5-bit exponent. */
    RGB9E5_UFLOAT = "rgb9e5-ufloat",

    // WebGL-only uncompressed formats. WebGPU has no RGB formats.

    /** RGB, 8-bit unsigned normalized. WebGL only. */
    RGB8_UNORM = "rgb8-unorm",

    /** RGB, 8-bit, sRGB. WebGL only. */
    RGB8_UNORM_SRGB = "rgb8-unorm-srgb",

    /** RGB, 8-bit signed normalized. WebGL only. */
    RGB8_SNORM = "rgb8-snorm",

    /** RGB, 8-bit unsigned integer. WebGL only. */
    RGB8_UINT = "rgb8-uint",

    /** RGB, 8-bit signed integer. WebGL only. */
    RGB8_SINT = "rgb8-sint",

    /** RGB, 16-bit unsigned integer. WebGL only. */
    RGB16_UINT = "rgb16-uint",

    /** RGB, 16-bit signed integer. WebGL only. */
    RGB16_SINT = "rgb16-sint",

    /** RGB, 16-bit float. WebGL only. */
    RGB16_FLOAT = "rgb16-float",

    /** RGB, 32-bit unsigned integer. WebGL only. */
    RGB32_UINT = "rgb32-uint",

    /** RGB, 32-bit signed integer. WebGL only. */
    RGB32_SINT = "rgb32-sint",

    /** RGB, 32-bit float. WebGL only. */
    RGB32_FLOAT = "rgb32-float",

    /** Packed RGB, 5-6-5 bits. WebGL only. */
    RGB565_UNORM = "rgb565-unorm",

    /** Packed RGBA, 4 bits each. WebGL only. */
    RGBA4_UNORM = "rgba4-unorm",

    /** Packed RGB 5 bits each and alpha 1 bit. WebGL only. */
    RGB5A1_UNORM = "rgb5a1-unorm",

    // More compressed formats.

    /** BC1 (DXT1) RGBA. Requires WEBGL_compressed_texture_s3tc (WebGL) or texture-compression-bc (WebGPU). */
    BC1_RGBA_UNORM = "bc1-rgba-unorm",

    /** BC1 (DXT1) RGBA, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL) or texture-compression-bc (WebGPU). */
    BC1_RGBA_UNORM_SRGB = "bc1-rgba-unorm-srgb",

    /** BC2 (DXT3) RGBA. Requires WEBGL_compressed_texture_s3tc (WebGL) or texture-compression-bc (WebGPU). */
    BC2_RGBA_UNORM = "bc2-rgba-unorm",

    /** BC2 (DXT3) RGBA, sRGB. Requires WEBGL_compressed_texture_s3tc_srgb (WebGL) or texture-compression-bc (WebGPU). */
    BC2_RGBA_UNORM_SRGB = "bc2-rgba-unorm-srgb",

    /** BC4 (RGTC1) red, signed. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC4_R_SNORM = "bc4-r-snorm",

    /** BC5 (RGTC2) red and green, signed. Requires EXT_texture_compression_rgtc (WebGL) or texture-compression-bc (WebGPU). */
    BC5_RG_SNORM = "bc5-rg-snorm",

    /** BC6H RGB, unsigned float. Requires EXT_texture_compression_bptc (WebGL) or texture-compression-bc (WebGPU). */
    BC6H_RGB_UFLOAT = "bc6h-rgb-ufloat",

    /** BC6H RGB, signed float. Requires EXT_texture_compression_bptc (WebGL) or texture-compression-bc (WebGPU). */
    BC6H_RGB_FLOAT = "bc6h-rgb-float",

    /** ETC2 RGB8 with 1-bit alpha. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8A1_UNORM = "etc2-rgb8a1-unorm",

    /** ETC2 RGB8 with 1-bit alpha, sRGB. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    ETC2_RGB8A1_UNORM_SRGB = "etc2-rgb8a1-unorm-srgb",

    /** EAC R11 red, signed. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_R11_SNORM = "eac-r11-snorm",

    /** EAC RG11 red and green, signed. Requires WEBGL_compressed_texture_etc (WebGL) or texture-compression-etc2 (WebGPU). */
    EAC_RG11_SNORM = "eac-rg11-snorm",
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