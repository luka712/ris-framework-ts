import { TextureFormat } from "../api/index.ts";
import { AGraphicsDeviceFeatures } from "../core/rendering/AGraphicsDeviceFeatures.ts";

/**
 * The WebGPU graphics device features, read from the adapter's supported features.
 * The detected compression features are listed in {@link deviceRequiredFeatures}, which must be requested
 * when creating the device, as WebGPU only enables requested features.
 * @internal
 */
export class WebGpuGraphicsDeviceFeatures extends AGraphicsDeviceFeatures {

    private readonly _features: GPUSupportedFeatures;

    /**
     * The constructor.
     * @param features The adapter's (or device's) supported features.
     */
    public constructor(features: GPUSupportedFeatures) {
        super();
        this._features = features;
        this._initialize();
    }

    /** The features to request when creating the device. By default, empty. */
    public readonly deviceRequiredFeatures: GPUFeatureName[] = [];

    /** @inheritDoc */
    protected _detectFeatures(): void {
        const features = this._features;
        this.deviceRequiredFeatures.length = 0;

        this._supportsTextureCompressionBC = features.has("texture-compression-bc");
        // S3TC (BC1-BC3), including sRGB, is part of the WebGPU BC feature.
        this._supportsTextureCompressionS3TC = this._supportsTextureCompressionBC;
        this._supportsTextureCompressionS3TCSrgb = this._supportsTextureCompressionBC;
        // BC4/BC5 (RGTC) are part of the WebGPU BC feature.
        this._supportsTextureCompressionRGTC = this._supportsTextureCompressionBC;
        this._supportsTextureCompressionETC2 = features.has("texture-compression-etc2");
        this._supportsTextureCompressionASTC = features.has("texture-compression-astc");
        // WebGPU has no PVRTC.
        this._supportsTextureCompressionPVRTC = false;
        // Native GPUTexture.createView.
        this._supportsTextureView = true;

        if (this._supportsTextureCompressionBC) {
            this.deviceRequiredFeatures.push("texture-compression-bc");
        }
        if (this._supportsTextureCompressionETC2) {
            this.deviceRequiredFeatures.push("texture-compression-etc2");
        }
        if (this._supportsTextureCompressionASTC) {
            this.deviceRequiredFeatures.push("texture-compression-astc");
        }
    }

    /**
     * Every uncompressed format WebGPU supports without extra features (no RGB formats, no 16-bit normalized formats), and the depth formats the enum models.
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
            TextureFormat.BGRA8_UNORM,
            TextureFormat.BGRA8_UNORM_SRGB,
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
            TextureFormat.DEPTH24_PLUS_STENCIL8,
            TextureFormat.DEPTH32_FLOAT,
        ];
    }

    /** @inheritdoc */
    public readonly supportsComputePipeline: boolean = true;
}
