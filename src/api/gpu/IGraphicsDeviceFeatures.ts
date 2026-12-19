import type {TextureFormat} from "../_export";

/**
 * Represents the texture compression capabilities of a graphics device.
 */
export interface IGraphicsDeviceFeatures {

    /** Supports S3TC / DXT (BC1–BC3) texture compression. */
    readonly supportsTextureCompressionS3TC: boolean;

    /**
     * Supports the sRGB variants of S3TC / DXT (BC1 - BC3).
     * In WebGL2 this needs WEBGL_compressed_texture_s3tc_srgb; in WebGPU it is part of texture-compression-bc.
     */
    readonly supportsTextureCompressionS3TCSrgb: boolean;

    /**
     * Supports the complete BC texture compression family (BC1 - BC7).
     * Includes S3TC (BC1 - BC3), RGTC (BC4 - BC5), and BPTC (BC6H - BC7).
     *
     * WebGL2: requires S3TC, RGTC, and BPTC extensions.
     * WebGPU: requires texture-compression-bc.
     */
    readonly supportsTextureCompressionBC: boolean;

    /**
     * Supports RGTC (BC4 red, BC5 red-green) texture compression.
     * In WebGL2 this needs EXT_texture_compression_rgtc; in WebGPU it is part of texture-compression-bc.
     */
    readonly supportsTextureCompressionRGTC: boolean;

    /** Supports ETC2 / EAC texture compression (OpenGL/ES and Vulkan standard). */
    readonly supportsTextureCompressionETC2: boolean;

    /**
     * Supports ASTC (Adaptive Scalable Texture Compression) — LDR and HDR profiles.
     */
    readonly supportsTextureCompressionASTC: boolean;

    /**
     * Supports PVRTC (PowerVR Texture Compression) 1.
     * PVRTC 2 is not supported by either WebGL2 or WebGPU context.
     */
    readonly supportsTextureCompressionPVRTC: boolean;

    /** All texture formats this graphics device supports (uncompressed and compressed). */
    readonly supportedTextureFormats: TextureFormat[];

    /**
     * Whether the backend supports texture views ({@link ITextureView2D} / `getTextureView`).
     * WebGPU: true (native `GPUTexture.createView`). WebGL2: false (textures are used directly; requesting a view throws).
     */
    readonly supportsTextureView: boolean;

    /**
     * Does a graphics device support compute pipeline?
     * This depends more on the API than a device itself as WebGPU supports compute shaders, but WebGL does not.
     */
    readonly supportsComputePipeline: boolean;

    /**
     * Checks if this graphics device supports a given texture format.
     * @param format The texture format.
     * @returns True if the format can be used to create textures on this device.
     */
    supportsTextureFormat(format: TextureFormat): boolean;
}
