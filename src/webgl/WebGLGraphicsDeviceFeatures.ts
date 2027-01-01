import { TextureFormat } from "../api/index.ts";
import { AGraphicsDeviceFeatures } from "../core/rendering/AGraphicsDeviceFeatures.ts";

/**
 * WebGL graphics device features.
 * Features are detected from the WebGL2 extensions; enabling an extension happens on `getExtension`.
 */
export class WebGlGraphicsDeviceFeatures extends AGraphicsDeviceFeatures {


    private readonly _webgl: WebGL2RenderingContext;

    /**
     * Creates a new instance of WebGLGraphicsDeviceFeatures.
     * @param webgl The WebGL2RenderingContext.
     */
    public constructor(webgl: WebGL2RenderingContext) {
        super();
        this._webgl = webgl;
        this._initialize();
    }

    /** @inheritDoc */
    protected _detectFeatures(): void {
        const webgl = this._webgl;

        // The ASTC extension includes the sRGB variants of all block sizes.
        this.astcExtension = webgl.getExtension("WEBGL_compressed_texture_astc") ?? undefined;
        this._supportsTextureCompressionASTC = !!this.astcExtension;

        // BPTC holds BC6H/BC7 (linear and sRGB).
        this.bptcExtension = webgl.getExtension("EXT_texture_compression_bptc") ?? undefined;
        this._supportsTextureCompressionBC = !!this.bptcExtension;

        // RGTC holds BC4/BC5.
        this.rgtcExtension = webgl.getExtension("EXT_texture_compression_rgtc") ?? undefined;
        this._supportsTextureCompressionRGTC = !!this.rgtcExtension;

        // The ETC extension includes the sRGB variants.
        this.etcExtension = webgl.getExtension("WEBGL_compressed_texture_etc") ?? undefined;
        this._supportsTextureCompressionETC2 = !!this.etcExtension;

        this.s3tcExtension = webgl.getExtension("WEBGL_compressed_texture_s3tc") ?? undefined;
        this._supportsTextureCompressionS3TC = !!this.s3tcExtension;

        this.s3tcSrgbExtension = webgl.getExtension("WEBGL_compressed_texture_s3tc_srgb") ?? undefined;
        this._supportsTextureCompressionS3TCSrgb = !!this.s3tcSrgbExtension;

        this.pvrtcExtension = webgl.getExtension("WEBGL_compressed_texture_pvrtc") ?? undefined;
        this._supportsTextureCompressionPVRTC = !!this.pvrtcExtension;

        // WebGL2 has no texture views; textures are used directly.
        this._supportsTextureView = false;
    }

    /**
     * Every uncompressed sized internal format WebGL2 can create textures with, including the RGB ones and the depth formats the enum models.
     * @ai-generated
     */
    protected override _getUncompressedTextureFormats(): TextureFormat[] {
        return [
            TextureFormat.RGBA8_UNORM,
            TextureFormat.RGBA8_UNORM_SRGB,
            TextureFormat.R8_UNORM,
            TextureFormat.RG8_UNORM,
            TextureFormat.R32_FLOAT,
            TextureFormat.R8_SNORM,
            TextureFormat.R8_UINT,
            TextureFormat.R8_SINT,
            TextureFormat.RG8_SNORM,
            TextureFormat.RG8_UINT,
            TextureFormat.RG8_SINT,
            TextureFormat.RGBA8_SNORM,
            TextureFormat.RGBA8_UINT,
            TextureFormat.RGBA8_SINT,
            TextureFormat.R16_UINT,
            TextureFormat.R16_SINT,
            TextureFormat.R16_FLOAT,
            TextureFormat.RG16_UINT,
            TextureFormat.RG16_SINT,
            TextureFormat.RG16_FLOAT,
            TextureFormat.RGBA16_UINT,
            TextureFormat.RGBA16_SINT,
            TextureFormat.RGBA16_FLOAT,
            TextureFormat.R32_UINT,
            TextureFormat.R32_SINT,
            TextureFormat.RG32_UINT,
            TextureFormat.RG32_SINT,
            TextureFormat.RG32_FLOAT,
            TextureFormat.RGBA32_UINT,
            TextureFormat.RGBA32_SINT,
            TextureFormat.RGBA32_FLOAT,
            TextureFormat.RGB10A2_UNORM,
            TextureFormat.RGB10A2_UINT,
            TextureFormat.RG11B10_UFLOAT,
            TextureFormat.RGB9E5_UFLOAT,
            TextureFormat.RGB8_UNORM,
            TextureFormat.RGB8_UNORM_SRGB,
            TextureFormat.RGB8_SNORM,
            TextureFormat.RGB8_UINT,
            TextureFormat.RGB8_SINT,
            TextureFormat.RGB16_UINT,
            TextureFormat.RGB16_SINT,
            TextureFormat.RGB16_FLOAT,
            TextureFormat.RGB32_UINT,
            TextureFormat.RGB32_SINT,
            TextureFormat.RGB32_FLOAT,
            TextureFormat.RGB565_UNORM,
            TextureFormat.RGBA4_UNORM,
            TextureFormat.RGB5A1_UNORM,
            TextureFormat.DEPTH24_PLUS_STENCIL8,
            TextureFormat.DEPTH32_FLOAT,
        ];
    }

    /** The WEBGL_compressed_texture_astc extension. Undefined if not supported. */
    public astcExtension?: WEBGL_compressed_texture_astc;

    /** The EXT_texture_compression_bptc extension. Undefined if not supported. */
    public bptcExtension?: EXT_texture_compression_bptc;

    /** The EXT_texture_compression_rgtc extension. Undefined if not supported. */
    public rgtcExtension?: EXT_texture_compression_rgtc;

    /** The WEBGL_compressed_texture_etc extension. Undefined if not supported. */
    public etcExtension?: WEBGL_compressed_texture_etc;

    /** The WEBGL_compressed_texture_pvrtc extension. Undefined if not supported. */
    public pvrtcExtension?: WEBGL_compressed_texture_pvrtc;

    /** The WEBGL_compressed_texture_s3tc extension. Undefined if not supported. */
    public s3tcExtension?: WEBGL_compressed_texture_s3tc;

    /** The WEBGL_compressed_texture_s3tc_srgb extension. Undefined if not supported. */
    public s3tcSrgbExtension?: WEBGL_compressed_texture_s3tc_srgb;

     /** @inheritdoc */
    public readonly supportsComputePipeline: boolean = false;
}
