import {WebGlConstants} from "./WebGlConstants.ts";
import {Culling} from "../../api/gpu/rendering/enums.ts";
import {BlendFactor, BlendOperation} from "../../core/rendering/blending/enums";
import {VertexFormat} from "../../api/geometry/VertexFormat.ts";
import {
    BufferUsage,
    CullMode,
    FrontFace,
    MipMapSamplerFilter,
    PrimitiveTopology,
    SamplerAddressMode,
    SamplerFilter,
    TextureFormat
} from "../../api/index.ts";

/**
 * Converts framework enums (topology, culling, blending, texture and vertex formats, sampler states) to WebGL2 enums.
 * Every converter throws for a value that has no WebGL2 mapping yet.
 */
export class WebGlConverter {

    /**
     * Converts PrimitiveTopology to WebGL enum.
     * @param topology The PrimitiveTopology.
     * @returns The WebGL enum.
     */
    public static convertPrimitiveType(topology: PrimitiveTopology): number {

        switch (topology) {
            case PrimitiveTopology.TRIANGLE_LIST:
                return WebGL2RenderingContext.TRIANGLES;
            case PrimitiveTopology.LINE_LIST:
                return WebGL2RenderingContext.LINES;
            case PrimitiveTopology.LINE_STRIP:
                return WebGL2RenderingContext.LINE_STRIP;
            case PrimitiveTopology.POINT_LIST:
                return WebGL2RenderingContext.POINTS;
            case PrimitiveTopology.TRIANGLE_STRIP:
                return WebGL2RenderingContext.TRIANGLE_STRIP;
            default:
                throw new Error(`WebGlConverter.convertPrimitiveType: primitive topology ${topology} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts CullMode to WebGL enum.
     * @param cullFace The CullMode.
     * @return The WebGL enum.
     */
    public static convertCullFace(cullFace: CullMode): number {

        switch (cullFace) {
            case CullMode.NONE:
                return WebGL2RenderingContext.NONE;
            case CullMode.BACK:
                return WebGL2RenderingContext.BACK;
            case CullMode.FRONT:
                return WebGL2RenderingContext.FRONT;
            default:
                throw new Error(`WebGlConverter.convertCullFace: cull mode ${cullFace} is not implemented for WebGL2.`);
        }

    }

    /**
     * Converts FrontFace to WebGL enum.
     * @param frontFace The FrontFace.
     * @return The WebGL enum.
     */
    public static convertFrontFace(frontFace: FrontFace): number {
        switch (frontFace) {
            case FrontFace.CW:
                return WebGL2RenderingContext.CW;
            case FrontFace.CCW:
                return WebGL2RenderingContext.CCW;
            default:
                throw new Error(`WebGlConverter.convertFrontFace: front face ${frontFace} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts BufferUsage to WebGL enum.
     * @param usage The BufferUsage.
     * @return The WebGL enum.
     */
    public static convertBufferUsage(usage: BufferUsage): GLenum {

        let bufferUsage: number = WebGL2RenderingContext.STATIC_DRAW;

        if ((usage & BufferUsage.COPY_DST) == BufferUsage.COPY_DST) {
            bufferUsage = WebGL2RenderingContext.DYNAMIC_DRAW;
        }

        return bufferUsage;
    }

    /**
     * Converts BlendOperation to WebGL enum.
     * @param gl The WebGL2RenderingContext.
     * @param blendOperation The BlendOperation.
     * @return The WebGL enum.
     */
    public static convertBlendOperation(
        gl: WebGL2RenderingContext,
        blendOperation: BlendOperation,
    ): GLenum {
        switch (blendOperation) {
            case BlendOperation.ADD:
                return gl.FUNC_ADD;
            case BlendOperation.SUBTRACT:
                return gl.FUNC_SUBTRACT;
            case BlendOperation.REVERSE_SUBTRACT:
                return gl.FUNC_REVERSE_SUBTRACT;
            case BlendOperation.MIN:
                return gl.MIN;
            case BlendOperation.MAX:
                return gl.MAX;
            default:
                throw new Error(`WebGlConverter.convertBlendOperation: blend operation ${blendOperation} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts BlendFactor to WebGL enum.
     * @param gl The WebGL2RenderingContext.
     * @param blendingFactor The BlendFactor.
     * @returns The WebGL enum.
     */
    public static convertBlendFactor(
        gl: WebGL2RenderingContext,
        blendingFactor: BlendFactor,
    ): number {
        switch (blendingFactor) {
            // case BlendFactor.ZERO:
            //     return gl.ZERO;
            case BlendFactor.ONE:
                return gl.ONE;
            // case BlendFactor.SRC_COLOR:
            //     return gl.SRC_COLOR;
            case BlendFactor.SRC_ALPHA:
                return gl.SRC_ALPHA;
            case BlendFactor.ONE_MINUS_SRC_ALPHA:
                return gl.ONE_MINUS_SRC_ALPHA;
            // case BlendFactor.DST_ALPHA:
            //     return gl.DST_ALPHA;
            // case BlendFactor.ONE_MINUS_DST_ALPHA:
            //     return gl.ONE_MINUS_DST_ALPHA;
            default:
                throw new Error(`WebGlConverter.convertBlendFactor: blend factor ${blendingFactor} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts Culling to WebGL enum.
     * @param gl The WebGL2RenderingContext.
     * @param culling The Culling.
     * @returns The WebGL enum.
     */
    public static convertCulling(gl: WebGL2RenderingContext, culling: Culling): number {
        switch (culling) {
            case Culling.Front:
                return gl.FRONT;
            case Culling.Back:
                return gl.BACK;
            case Culling.None:
                return gl.NONE;
            default:
                throw new Error(`WebGlConverter.convertCulling: culling ${culling} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts TextureFormat to the WebGL internal (sized) format, e.g. `RGBA8` or a compressed format enum.
     * @param gl The WebGL2RenderingContext.
     * @param textureFormat The TextureFormat.
     * @returns The WebGL internal format.
     */
    public static convertInternalFormat(gl: WebGL2RenderingContext, textureFormat: TextureFormat): number {
        switch (textureFormat) {
            // Same format regardless.
            case TextureFormat.RGBA8_UNORM:
                return gl.RGBA8;
            case TextureFormat.RGBA8_UNORM_SRGB:
                return gl.SRGB8_ALPHA8;
            case TextureFormat.R8_SNORM:
                return gl.R8_SNORM;
            case TextureFormat.R8_UINT:
                return gl.R8UI;
            case TextureFormat.R8_SINT:
                return gl.R8I;
            case TextureFormat.RG8_SNORM:
                return gl.RG8_SNORM;
            case TextureFormat.RG8_UINT:
                return gl.RG8UI;
            case TextureFormat.RG8_SINT:
                return gl.RG8I;
            case TextureFormat.RGBA8_SNORM:
                return gl.RGBA8_SNORM;
            case TextureFormat.RGBA8_UINT:
                return gl.RGBA8UI;
            case TextureFormat.RGBA8_SINT:
                return gl.RGBA8I;
            case TextureFormat.R16_UINT:
                return gl.R16UI;
            case TextureFormat.R16_SINT:
                return gl.R16I;
            case TextureFormat.R16_FLOAT:
                return gl.R16F;
            case TextureFormat.RG16_UINT:
                return gl.RG16UI;
            case TextureFormat.RG16_SINT:
                return gl.RG16I;
            case TextureFormat.RG16_FLOAT:
                return gl.RG16F;
            case TextureFormat.RGBA16_UINT:
                return gl.RGBA16UI;
            case TextureFormat.RGBA16_SINT:
                return gl.RGBA16I;
            case TextureFormat.RGBA16_FLOAT:
                return gl.RGBA16F;
            case TextureFormat.R32_UINT:
                return gl.R32UI;
            case TextureFormat.R32_SINT:
                return gl.R32I;
            case TextureFormat.RG32_UINT:
                return gl.RG32UI;
            case TextureFormat.RG32_SINT:
                return gl.RG32I;
            case TextureFormat.RG32_FLOAT:
                return gl.RG32F;
            case TextureFormat.RGBA32_UINT:
                return gl.RGBA32UI;
            case TextureFormat.RGBA32_SINT:
                return gl.RGBA32I;
            case TextureFormat.RGBA32_FLOAT:
                return gl.RGBA32F;
            case TextureFormat.RGB10A2_UNORM:
                return gl.RGB10_A2;
            case TextureFormat.RGB10A2_UINT:
                return gl.RGB10_A2UI;
            case TextureFormat.RG11B10_UFLOAT:
                return gl.R11F_G11F_B10F;
            case TextureFormat.RGB9E5_UFLOAT:
                return gl.RGB9_E5;
            case TextureFormat.RGB8_UNORM:
                return gl.RGB8;
            case TextureFormat.RGB8_UNORM_SRGB:
                return gl.SRGB8;
            case TextureFormat.RGB8_SNORM:
                return gl.RGB8_SNORM;
            case TextureFormat.RGB8_UINT:
                return gl.RGB8UI;
            case TextureFormat.RGB8_SINT:
                return gl.RGB8I;
            case TextureFormat.RGB16_UINT:
                return gl.RGB16UI;
            case TextureFormat.RGB16_SINT:
                return gl.RGB16I;
            case TextureFormat.RGB16_FLOAT:
                return gl.RGB16F;
            case TextureFormat.RGB32_UINT:
                return gl.RGB32UI;
            case TextureFormat.RGB32_SINT:
                return gl.RGB32I;
            case TextureFormat.RGB32_FLOAT:
                return gl.RGB32F;
            case TextureFormat.RGB565_UNORM:
                return gl.RGB565;
            case TextureFormat.RGBA4_UNORM:
                return gl.RGBA4;
            case TextureFormat.RGB5A1_UNORM:
                return gl.RGB5_A1;
            case TextureFormat.R32_FLOAT:
                return gl.R32F;
            case TextureFormat.R8_UNORM:
                return gl.R8;
            case TextureFormat.RG8_UNORM:
                return gl.RG8;
            case TextureFormat.DEPTH32_FLOAT:
                return gl.DEPTH_COMPONENT32F;
            case TextureFormat.DEPTH24_PLUS_STENCIL8:
                return gl.DEPTH24_STENCIL8;
            case TextureFormat.BC3_RGBA_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_S3TC_DXT5_EXT;
            case TextureFormat.ETC2_RGBA8_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA8_ETC2_EAC;
            case TextureFormat.BC7_RGBA_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_BPTC_UNORM;
            case TextureFormat.BC7_RGBA_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB_ALPHA_BPTC_UNORM;
            case TextureFormat.BC3_RGBA_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
            case TextureFormat.BC1_RGB_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGB_S3TC_DXT1_EXT;
            case TextureFormat.BC1_RGB_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB_S3TC_DXT1_EXT;
            case TextureFormat.ETC2_RGBA8_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ETC2_EAC;
            case TextureFormat.ETC2_RGB8_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGB8_ETC2;
            case TextureFormat.ETC2_RGB8_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ETC2;
            case TextureFormat.BC4_R_UNORM:
                return WebGlConstants.GL_COMPRESSED_RED_RGTC1_EXT;
            case TextureFormat.BC5_RG_UNORM:
                return WebGlConstants.GL_COMPRESSED_RED_GREEN_RGTC2_EXT;
            case TextureFormat.EAC_R11_UNORM:
                return WebGlConstants.GL_COMPRESSED_R11_EAC;
            case TextureFormat.EAC_RG11_UNORM:
                return WebGlConstants.GL_COMPRESSED_RG11_EAC;

            case TextureFormat.BC1_RGBA_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_S3TC_DXT1_EXT;
            case TextureFormat.BC1_RGBA_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
            case TextureFormat.BC2_RGBA_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_S3TC_DXT3_EXT;
            case TextureFormat.BC2_RGBA_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
            case TextureFormat.BC4_R_SNORM:
                return WebGlConstants.GL_COMPRESSED_SIGNED_RED_RGTC1_EXT;
            case TextureFormat.BC5_RG_SNORM:
                return WebGlConstants.GL_COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
            case TextureFormat.BC6H_RGB_UFLOAT:
                return WebGlConstants.GL_COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT;
            case TextureFormat.BC6H_RGB_FLOAT:
                return WebGlConstants.GL_COMPRESSED_RGB_BPTC_SIGNED_FLOAT;
            case TextureFormat.ETC2_RGB8A1_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGB8_PUNCHTHROUGH_ALPHA1_ETC2;
            case TextureFormat.ETC2_RGB8A1_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_PUNCHTHROUGH_ALPHA1_ETC2;
            case TextureFormat.EAC_R11_SNORM:
                return WebGlConstants.GL_COMPRESSED_SIGNED_R11_EAC;
            case TextureFormat.EAC_RG11_SNORM:
                return WebGlConstants.GL_COMPRESSED_SIGNED_RG11_EAC;

            // ASTC
            case TextureFormat.ASTC_4X4_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_4x4_KHR;
            case TextureFormat.ASTC_4X4_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR;
            case TextureFormat.ASTC_5X4_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_5x4_KHR;
            case TextureFormat.ASTC_5X4_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR;
            case TextureFormat.ASTC_5X5_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_5x5_KHR;
            case TextureFormat.ASTC_5X5_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR;
            case TextureFormat.ASTC_6X5_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_6x5_KHR;
            case TextureFormat.ASTC_6X5_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR;
            case TextureFormat.ASTC_6X6_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_6x6_KHR;
            case TextureFormat.ASTC_6X6_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR;
            case TextureFormat.ASTC_8X5_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_8x5_KHR;
            case TextureFormat.ASTC_8X5_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR;
            case TextureFormat.ASTC_8X6_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_8x6_KHR;
            case TextureFormat.ASTC_8X6_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR;
            case TextureFormat.ASTC_8X8_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_8x8_KHR;
            case TextureFormat.ASTC_8X8_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR;
            case TextureFormat.ASTC_10X5_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_10x5_KHR;
            case TextureFormat.ASTC_10X5_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR;
            case TextureFormat.ASTC_10X6_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_10x6_KHR;
            case TextureFormat.ASTC_10X6_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR;
            case TextureFormat.ASTC_10X8_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_10x8_KHR;
            case TextureFormat.ASTC_10X8_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR;
            case TextureFormat.ASTC_10X10_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_10x10_KHR;
            case TextureFormat.ASTC_10X10_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR;
            case TextureFormat.ASTC_12X10_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_12x10_KHR;
            case TextureFormat.ASTC_12X10_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR;
            case TextureFormat.ASTC_12X12_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_ASTC_12x12_KHR;
            case TextureFormat.ASTC_12X12_UNORM_SRGB:
                return WebGlConstants.GL_COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR;

            // PVRTC
            case TextureFormat.PVRTC1_RGBA_4BPP_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
            case TextureFormat.PVRTC1_RGB_4BPP_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGB_PVRTC_4BPPV1_IMG;

            case TextureFormat.PVRTC1_RGBA_2BPP_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
            case TextureFormat.PVRTC1_RGB_2BPP_UNORM:
                return WebGlConstants.GL_COMPRESSED_RGB_PVRTC_2BPPV1_IMG;

            default:
                throw new Error(`WebGlConverter.convertInternalFormat: texture format ${textureFormat} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts TextureFormat to WebGL format.
     * @param gl The WebGL2RenderingContext.
     * @param textureFormat The TextureFormat.
     * @returns The WebGL format.
     */
    public static convertToPixelFormat(gl: WebGL2RenderingContext, textureFormat: TextureFormat): number {
        switch (textureFormat) {
            case TextureFormat.RGBA8_UNORM:
            case TextureFormat.RGBA8_UNORM_SRGB:
                return gl.RGBA;
            case TextureFormat.R8_UNORM:
                return gl.RED;
            case TextureFormat.RG8_UNORM:
                return gl.RG;
            case TextureFormat.R8_SNORM:
            case TextureFormat.R16_FLOAT:
            case TextureFormat.R32_FLOAT:
                return gl.RED;
            case TextureFormat.R8_UINT:
            case TextureFormat.R8_SINT:
            case TextureFormat.R16_UINT:
            case TextureFormat.R16_SINT:
            case TextureFormat.R32_UINT:
            case TextureFormat.R32_SINT:
                return gl.RED_INTEGER;
            case TextureFormat.RG8_SNORM:
            case TextureFormat.RG16_FLOAT:
            case TextureFormat.RG32_FLOAT:
                return gl.RG;
            case TextureFormat.RG8_UINT:
            case TextureFormat.RG8_SINT:
            case TextureFormat.RG16_UINT:
            case TextureFormat.RG16_SINT:
            case TextureFormat.RG32_UINT:
            case TextureFormat.RG32_SINT:
                return gl.RG_INTEGER;
            case TextureFormat.RGBA8_SNORM:
            case TextureFormat.RGBA16_FLOAT:
            case TextureFormat.RGBA32_FLOAT:
            case TextureFormat.RGB10A2_UNORM:
            case TextureFormat.RGBA4_UNORM:
            case TextureFormat.RGB5A1_UNORM:
                return gl.RGBA;
            case TextureFormat.RGBA8_UINT:
            case TextureFormat.RGBA8_SINT:
            case TextureFormat.RGBA16_UINT:
            case TextureFormat.RGBA16_SINT:
            case TextureFormat.RGBA32_UINT:
            case TextureFormat.RGBA32_SINT:
            case TextureFormat.RGB10A2_UINT:
                return gl.RGBA_INTEGER;
            case TextureFormat.RG11B10_UFLOAT:
            case TextureFormat.RGB9E5_UFLOAT:
            case TextureFormat.RGB8_UNORM:
            case TextureFormat.RGB8_UNORM_SRGB:
            case TextureFormat.RGB8_SNORM:
            case TextureFormat.RGB16_FLOAT:
            case TextureFormat.RGB32_FLOAT:
            case TextureFormat.RGB565_UNORM:
                return gl.RGB;
            case TextureFormat.RGB8_UINT:
            case TextureFormat.RGB8_SINT:
            case TextureFormat.RGB16_UINT:
            case TextureFormat.RGB16_SINT:
            case TextureFormat.RGB32_UINT:
            case TextureFormat.RGB32_SINT:
                return gl.RGB_INTEGER;
            case TextureFormat.DEPTH32_FLOAT:
                return gl.DEPTH_COMPONENT;
            case TextureFormat.DEPTH24_PLUS_STENCIL8:
                return gl.DEPTH_STENCIL;
            default:
                throw new Error(`WebGlConverter.convertToPixelFormat: texture format ${textureFormat} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts TextureFormat to WebGL texture type.
     * @param gl The WebGL2RenderingContext.
     * @param textureFormat The TextureFormat.
     * @returns The WebGL texture type.
     */
    public static convertToTextureType(gl: WebGL2RenderingContext, textureFormat: TextureFormat): number {
        switch (textureFormat) {
            case TextureFormat.RGBA8_UNORM:
            case TextureFormat.RGBA8_UNORM_SRGB:
            case TextureFormat.R8_UNORM:
            case TextureFormat.RG8_UNORM:
                return gl.UNSIGNED_BYTE;
            case TextureFormat.R8_SNORM:
            case TextureFormat.R8_SINT:
            case TextureFormat.RG8_SNORM:
            case TextureFormat.RG8_SINT:
            case TextureFormat.RGBA8_SNORM:
            case TextureFormat.RGBA8_SINT:
            case TextureFormat.RGB8_SNORM:
            case TextureFormat.RGB8_SINT:
                return gl.BYTE;
            case TextureFormat.R8_UINT:
            case TextureFormat.RG8_UINT:
            case TextureFormat.RGBA8_UINT:
            case TextureFormat.RGB8_UNORM:
            case TextureFormat.RGB8_UNORM_SRGB:
            case TextureFormat.RGB8_UINT:
                return gl.UNSIGNED_BYTE;
            case TextureFormat.R16_UINT:
            case TextureFormat.RG16_UINT:
            case TextureFormat.RGBA16_UINT:
            case TextureFormat.RGB16_UINT:
                return gl.UNSIGNED_SHORT;
            case TextureFormat.R16_SINT:
            case TextureFormat.RG16_SINT:
            case TextureFormat.RGBA16_SINT:
            case TextureFormat.RGB16_SINT:
                return gl.SHORT;
            case TextureFormat.R16_FLOAT:
            case TextureFormat.RG16_FLOAT:
            case TextureFormat.RGBA16_FLOAT:
            case TextureFormat.RGB16_FLOAT:
                return gl.HALF_FLOAT;
            case TextureFormat.R32_UINT:
            case TextureFormat.RG32_UINT:
            case TextureFormat.RGBA32_UINT:
            case TextureFormat.RGB32_UINT:
                return gl.UNSIGNED_INT;
            case TextureFormat.R32_SINT:
            case TextureFormat.RG32_SINT:
            case TextureFormat.RGBA32_SINT:
            case TextureFormat.RGB32_SINT:
                return gl.INT;
            case TextureFormat.RGB10A2_UNORM:
            case TextureFormat.RGB10A2_UINT:
                return gl.UNSIGNED_INT_2_10_10_10_REV;
            case TextureFormat.RG11B10_UFLOAT:
                return gl.UNSIGNED_INT_10F_11F_11F_REV;
            case TextureFormat.RGB9E5_UFLOAT:
                return gl.UNSIGNED_INT_5_9_9_9_REV;
            case TextureFormat.RGB565_UNORM:
                return gl.UNSIGNED_SHORT_5_6_5;
            case TextureFormat.RGBA4_UNORM:
                return gl.UNSIGNED_SHORT_4_4_4_4;
            case TextureFormat.RGB5A1_UNORM:
                return gl.UNSIGNED_SHORT_5_5_5_1;
            case TextureFormat.RG32_FLOAT:
            case TextureFormat.RGBA32_FLOAT:
            case TextureFormat.RGB32_FLOAT:
            case TextureFormat.R32_FLOAT:
            case TextureFormat.DEPTH32_FLOAT:
                return gl.FLOAT;
            case TextureFormat.DEPTH24_PLUS_STENCIL8:
                return gl.UNSIGNED_INT_24_8;
            default:
                throw new Error(`WebGlConverter.convertToTextureType: texture format ${textureFormat} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts VertexFormat to the number of components for WebGL vertex attribute pointer.
     * @param vertexFormat The VertexFormat.
     * @returns The number of components for WebGL vertex attribute pointer.
     */
    public static convertVertexFormat(vertexFormat: VertexFormat): number {
        switch (vertexFormat) {
            case VertexFormat.FLOAT_32:
                return 1;
            case VertexFormat.FLOAT_32X2:
                return 2;
            case VertexFormat.FLOAT_32X3:
                return 3;
            case VertexFormat.FLOAT_32X4:
                return 4;
            case VertexFormat.FLOAT_32X16:
                return 16;
            default:
                throw new Error(`WebGlConverter.convertVertexFormat: vertex format ${vertexFormat} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts VertexFormat to the number of components for WebGL vertex attribute pointer.
     * @param vertexFormat The VertexFormat.
     * @returns The number of components for WebGL vertex attribute pointer.
     */
    public static convertGlEnumToVertexFormat(gl: WebGL2RenderingContext, value: number): number {
        switch (value) {
            case gl.FLOAT:
                return VertexFormat.FLOAT_32;
            case gl.FLOAT_VEC2:
                return VertexFormat.FLOAT_32X2;
            case gl.FLOAT_VEC3:
                return VertexFormat.FLOAT_32X3;
            case gl.FLOAT_VEC4:
                return VertexFormat.FLOAT_32X4;
            default:
                throw new Error(`WebGlConverter.convertVertexFormat: vertex format ${value} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts SamplerFilter to the WebGL magnification filter enum.
     * @param gl The WebGL2RenderingContext.
     * @param filter The SamplerFilter.
     * @returns The WebGL enum.
     */
    public static convertMagFilter(gl: WebGL2RenderingContext, filter: SamplerFilter): number {
        switch (filter) {
            case SamplerFilter.NEAREST:
                return gl.NEAREST;
            case SamplerFilter.LINEAR:
                return gl.LINEAR;
            default:
                throw new Error(`WebGlConverter.convertMagFilter: sampler filter ${filter} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts SamplerFilter and MipmapSamplerFilter to WebGL enum for minification filter.
     * @param gl The WebGL2RenderingContext.
     * @param filter The SamplerFilter.
     * @param mipMapFilter The MipmapSamplerFilter.
     * @returns The WebGL enum.
     */
    public static convertMinFilter(gl: WebGL2RenderingContext, filter: SamplerFilter, mipMapFilter: MipMapSamplerFilter): number {

        if (mipMapFilter == MipMapSamplerFilter.NONE) {
            return this.convertMagFilter(gl, filter);
        }
        switch (filter) {
            case SamplerFilter.NEAREST:
                switch (mipMapFilter) {
                    case MipMapSamplerFilter.NEAREST:
                        return gl.NEAREST_MIPMAP_NEAREST;
                    case MipMapSamplerFilter.LINEAR:
                        return gl.NEAREST_MIPMAP_LINEAR;
                    default:
                        throw new Error(`WebGlConverter.convertMinFilter: sampler filter ${filter} with mipmap filter ${mipMapFilter} is not implemented for WebGL2.`);
                }
            case SamplerFilter.LINEAR:
                switch (mipMapFilter) {
                    case MipMapSamplerFilter.NEAREST:
                        return gl.LINEAR_MIPMAP_NEAREST;
                    case MipMapSamplerFilter.LINEAR:
                        return gl.LINEAR_MIPMAP_LINEAR;
                    default:
                        throw new Error(`WebGlConverter.convertMinFilter: sampler filter ${filter} with mipmap filter ${mipMapFilter} is not implemented for WebGL2.`);
                }
            default:
                throw new Error(`WebGlConverter.convertMinFilter: sampler filter ${filter} with mipmap filter ${mipMapFilter} is not implemented for WebGL2.`);
        }
    }

    /**
     * Converts SamplerAddressMode to WebGL enum.
     * @param gl The WebGL2RenderingContext.
     * @param addressMode The SamplerAddressMode.
     * @returns The WebGL enum.
     */
    public static convertAddressMode(gl: WebGL2RenderingContext, addressMode: SamplerAddressMode): number {
        switch (addressMode) {
            case SamplerAddressMode.CLAMP_TO_EDGE:
                return gl.CLAMP_TO_EDGE;
            case SamplerAddressMode.REPEAT:
                return gl.REPEAT;
            case SamplerAddressMode.MIRROR_REPEAT:
                return gl.MIRRORED_REPEAT;
            case SamplerAddressMode.CLAMP_TO_BORDER:
                // WebGL2 has no clamp-to-border wrap mode. Clamp to edge is the closest match.
                return gl.CLAMP_TO_EDGE;
            default:
                throw new Error(`WebGlConverter.convertAddressMode: sampler address mode ${addressMode} is not implemented for WebGL2.`);
        }
    }

}