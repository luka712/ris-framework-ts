import {
    ASTC_TEXTURE_FORMATS,
    type IGraphicsDeviceFeatures,
    TextureFormat,
} from "../../api/index.ts";

/**
 * The backend-independent part of {@link IGraphicsDeviceFeatures}.
 *
 * Holds the feature flags and builds the list of supported texture formats from them.
 * Subclasses only detect the flags in {@link _detectFeatures}, and must call {@link _initialize}
 * at the end of their constructor (not from here, as subclass fields are not yet set during `super()`).
 */
export abstract class AGraphicsDeviceFeatures implements IGraphicsDeviceFeatures {

    private readonly _supportedTextureFormats: TextureFormat[] = [];

    /** Whether S3TC (BC1-BC3) is supported. By default, false. */
    protected _supportsTextureCompressionS3TC = false;

    /** Whether sRGB S3TC is supported. By default, false. */
    protected _supportsTextureCompressionS3TCSrgb = false;

    /** Whether BC (BC7 here) is supported. By default, false. */
    protected _supportsTextureCompressionBC = false;

    /** Whether RGTC (BC4, BC5) is supported. By default, false. */
    protected _supportsTextureCompressionRGTC = false;

    /** Whether ETC2 / EAC is supported. By default, false. */
    protected _supportsTextureCompressionETC2 = false;

    /** Whether ASTC is supported. By default, false. */
    protected _supportsTextureCompressionASTC = false;

    /** Whether PVRTC 1 is supported. By default, false. */
    protected _supportsTextureCompressionPVRTC = false;

    /** Whether texture views are supported. By default, false. Backends set this in {@link _detectFeatures}. */
    protected _supportsTextureView = false;

    /**
     * Detects the features and sets the protected `_supports*` flags. Called from {@link _initialize}.
     */
    protected abstract _detectFeatures(): void;

    /**
     * The uncompressed formats this backend supports (the backend's real list, not a common subset).
     */
    protected abstract _getUncompressedTextureFormats(): TextureFormat[];

    /**
     * Detects the features and builds the supported format list. Call once, at the end of the subclass constructor.
     */
    protected _initialize(): void {
        this._detectFeatures();

        const formats = this._supportedTextureFormats;
        formats.push(...this._getUncompressedTextureFormats());

        if (this._supportsTextureCompressionS3TC) {
            formats.push(TextureFormat.BC1_RGB_UNORM);
            formats.push(TextureFormat.BC1_RGBA_UNORM);
            formats.push(TextureFormat.BC2_RGBA_UNORM);
            formats.push(TextureFormat.BC3_RGBA_UNORM);
        }
        if (this._supportsTextureCompressionS3TCSrgb) {
            formats.push(TextureFormat.BC1_RGB_UNORM_SRGB);
            formats.push(TextureFormat.BC1_RGBA_UNORM_SRGB);
            formats.push(TextureFormat.BC2_RGBA_UNORM_SRGB);
            formats.push(TextureFormat.BC3_RGBA_UNORM_SRGB);
        }
        if (this._supportsTextureCompressionRGTC) {
            formats.push(TextureFormat.BC4_R_UNORM);
            formats.push(TextureFormat.BC4_R_SNORM);
            formats.push(TextureFormat.BC5_RG_UNORM);
            formats.push(TextureFormat.BC5_RG_SNORM);
        }
        if (this._supportsTextureCompressionBC) {
            formats.push(TextureFormat.BC6H_RGB_UFLOAT);
            formats.push(TextureFormat.BC6H_RGB_FLOAT);
            formats.push(TextureFormat.BC7_RGBA_UNORM);
            formats.push(TextureFormat.BC7_RGBA_UNORM_SRGB);
        }
        if (this._supportsTextureCompressionETC2) {
            formats.push(TextureFormat.ETC2_RGB8_UNORM);
            formats.push(TextureFormat.ETC2_RGB8_UNORM_SRGB);
            formats.push(TextureFormat.ETC2_RGB8A1_UNORM);
            formats.push(TextureFormat.ETC2_RGB8A1_UNORM_SRGB);
            formats.push(TextureFormat.ETC2_RGBA8_UNORM);
            formats.push(TextureFormat.ETC2_RGBA8_UNORM_SRGB);
            formats.push(TextureFormat.EAC_R11_UNORM);
            formats.push(TextureFormat.EAC_R11_SNORM);
            formats.push(TextureFormat.EAC_RG11_UNORM);
            formats.push(TextureFormat.EAC_RG11_SNORM);
        }
        if (this._supportsTextureCompressionASTC) {
            formats.push(...ASTC_TEXTURE_FORMATS);
        }
        if (this._supportsTextureCompressionPVRTC) {
            formats.push(TextureFormat.PVRTC1_RGBA_4BPP_UNORM);
            formats.push(TextureFormat.PVRTC1_RGB_4BPP_UNORM);
            formats.push(TextureFormat.PVRTC1_RGBA_2BPP_UNORM);
            formats.push(TextureFormat.PVRTC1_RGB_2BPP_UNORM);
        }
    }

    /** @inheritDoc */
    public get supportsTextureCompressionS3TC(): boolean {
        return this._supportsTextureCompressionS3TC;
    }

    /** @inheritDoc */
    public get supportsTextureCompressionS3TCSrgb(): boolean {
        return this._supportsTextureCompressionS3TCSrgb;
    }

    /** @inheritDoc */
    public get supportsTextureCompressionBC(): boolean {
        return this._supportsTextureCompressionBC;
    }

    /** @inheritDoc */
    public get supportsTextureCompressionRGTC(): boolean {
        return this._supportsTextureCompressionRGTC;
    }

    /** @inheritDoc */
    public get supportsTextureCompressionETC2(): boolean {
        return this._supportsTextureCompressionETC2;
    }

    /** @inheritDoc */
    public get supportsTextureCompressionASTC(): boolean {
        return this._supportsTextureCompressionASTC;
    }

    /** @inheritDoc */
    public get supportsTextureCompressionPVRTC(): boolean {
        return this._supportsTextureCompressionPVRTC;
    }

    /** @inheritDoc */
    public get supportsTextureView(): boolean {
        return this._supportsTextureView;
    }

    /** @inheritDoc */
    public get supportedTextureFormats(): TextureFormat[] {
        return this._supportedTextureFormats;
    }

    /** @inheritDoc */
    public supportsTextureFormat(format: TextureFormat): boolean {
        return this._supportedTextureFormats.includes(format);
    }

    /** @inheritdoc */
    public abstract get supportsComputePipeline(): boolean;
}
