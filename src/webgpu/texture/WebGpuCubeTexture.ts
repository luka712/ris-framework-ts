import {
    type IFramework,
    State,
    TextureUsage,
    TextureUtilities,
    TextureViewDimension,
    type ITextureView2D,
    type ITextureViewDescriptor,
    type ITextureDescriptor,
    TextureFormat,
} from "../../api/index.ts";
import {ACubeTexture} from "../../api/gpu/texture/ACubeTexture.ts";
import type {WebGpuGraphicsDevice} from "../WebGpuGraphicsDevice.ts";
import {WebGpuTextureView} from "./WebGpuTextureView.ts";
import {WebGpuUtilities} from "../utilities/WebGpuUtilities.ts";
import type {WebGpuTexture2D} from "./WebGpuTexture2D.ts";

/** The number of cube faces (array layers), in order +X, -X, +Y, -Y, +Z, -Z. */
const FACES = 6;

/**
 * The WebGPU cube texture: a `GPUTexture` with `dimension: "2d"` and 6 array layers (one per face),
 * sampled in WGSL as `texture_cube<f32>` through a `cube` view.
 *
 * Every face and mip level of {@link ITextureDescriptor.dataCube} is uploaded with `GPUQueue.writeTexture`
 * (`origin.z` is the face). Supports uncompressed and block-compressed data.
 * `generateMipmaps` works like {@link WebGpuTexture2DArray}: compute, `RGBA8_UNORM` and `RGBA8_UNORM_SRGB` only.
 * @internal
 */
export class WebGpuCubeTexture extends ACubeTexture {

    private readonly _framework: IFramework;
    declare protected readonly _graphicsDevice: WebGpuGraphicsDevice;
    private _gpuTexture: GPUTexture | null = null;

    /**
     * The constructor.
     * @param framework The framework.
     * @param descriptor The texture descriptor, with `dataCube`. By default, the label is `WebGpuCubeTexture <id>`.
     * @ai-generated
     */
    public constructor(framework: IFramework, descriptor: ITextureDescriptor) {
        const graphicsDevice = framework.graphicsDevice as WebGpuGraphicsDevice;
        super(graphicsDevice, descriptor);
        this._framework = framework;

        if (!this._label) {
            this._label = `WebGpuCubeTexture ${this.id}`;
        }
    }

    /**
     * The WebGPU texture. Throws when the texture is not initialized or is disposed.
     * @ai-generated
     */
    public get gpuTexture(): GPUTexture {
        if (!this._gpuTexture) {
            throw new Error(`WebGpuCubeTexture.gpuTexture: '${this.label ?? this.id}' is not initialized or is disposed.`);
        }
        return this._gpuTexture;
    }

    /**
     * The default WebGPU `cube` view of every mip level, in the texture's own format.
     * Throws when the texture is not initialized or is disposed.
     * @ai-generated
     */
    public get gpuDefaultView(): GPUTextureView {
        if (!this._gpuTexture) {
            throw new Error(`WebGpuCubeTexture.gpuDefaultView: '${this.label ?? this.id}' is not initialized or is disposed.`);
        }
        return (this.defaultTextureView as WebGpuTextureView).gpuTextureView;
    }

    /**
     * Creates the GPU texture and uploads every face and mip level.
     * @throws Error when the texture is already initialized or disposed,
     * or mipmap generation is requested for an unsupported format.
     * @ai-generated
     */
    public initialize(): void {
        this._validateState();

        const name = this.label ?? this.id;

        let mipLevelCount = this._mipLevels;
        if (this._generateMipmaps) {
            if (this.textureFormat != TextureFormat.RGBA8_UNORM && this.textureFormat != TextureFormat.RGBA8_UNORM_SRGB) {
                throw new Error(
                    `WebGpuCubeTexture.initialize: '${name}' has format ${this.textureFormat}; ` +
                    `mipmaps can only be generated for RGBA8_UNORM and RGBA8_UNORM_SRGB.`);
            }
            mipLevelCount = TextureUtilities.mipLevels(this.size[0], this.size[1]);
            if (this.textureFormat == TextureFormat.RGBA8_UNORM_SRGB && !this.viewFormats.includes(TextureFormat.RGBA8_UNORM)) {
                this.viewFormats.push(TextureFormat.RGBA8_UNORM);
            }
        }

        // dataCube is per mip level, per face; the 2D-array upload wants per layer (face), per mip level.
        const data = this._data;
        const perFace: Uint8Array[][] | undefined = data
            ? [0, 1, 2, 3, 4, 5].map(face => data.map(level => [
                level.positiveX, level.negativeX, level.positiveY, level.negativeY, level.positiveZ, level.negativeZ,
            ][face]))
            : undefined;

        const result = TextureUtilities.isCompressedTextureFormat(this.textureFormat)
            ? WebGpuUtilities.texture.create2DArrayCompressed(
                this._graphicsDevice.device,
                this._baseSize,
                FACES,
                this._blockSize,
                this.textureFormat,
                this.textureUsage,
                perFace,
                this.label,
                this.viewFormats)
            : WebGpuUtilities.texture.create2DArray(
                this._graphicsDevice.device,
                this._baseSize,
                FACES,
                this.textureFormat,
                this.textureUsage,
                perFace,
                this.label,
                this.viewFormats,
                mipLevelCount);

        this._gpuTexture = result.texture;
        this._nativeObject = this._gpuTexture;

        if (this._generateMipmaps) {
            this._mipLevels = mipLevelCount;
            this._framework.dispatcher.addNextUpdateFrameAction(() => this._fillMipmapsAsync());
        }

        this._state = State.INITIALIZED;

        let width = this.size[0];
        let height = this.size[1];
        this._vramSize = 0;
        for (let i = 0; i < this.mipLevels; i++) {
            this._vramSize += TextureUtilities.getVRamSize(this.textureFormat, width, height) * FACES;
            width = Math.max(1, Math.floor(width / 2));
            height = Math.max(1, Math.floor(height / 2));
        }
    }

    /**
     * Creates a native view; by default a `cube` view (see {@link ACubeTexture.getTextureView}).
     * @inheritDoc
     * @ai-generated
     */
    protected _createTextureView(descriptor: ITextureViewDescriptor): ITextureView2D {
        return new WebGpuTextureView(this._framework, this, descriptor);
    }

    /**
     * Generates the mip chain of every face from mip level 0, as {@link WebGpuTexture2DArray} does per layer.
     * @ai-generated
     */
    private async _fillMipmapsAsync(): Promise<void> {

        const pipeline = await this._framework.computePipelineFactory!.createDownsampleTexturePipelineAsync();

        // The texture (or the pipeline) may have been disposed while the pipeline was being created.
        if (this._state != State.INITIALIZED || pipeline.state != State.INITIALIZED) {
            console.warn("Canceling creation of texture mipmaps. The texture or a downsample pipeline is not initialized.");
            pipeline.dispose();
            return;
        }

        const prepEncoder = this._graphicsDevice.createCommandEncoder("Prepare encoder");
        prepEncoder.start();

        const stagingTexture = this._framework.textureFactory.create({
            commandEncoder: prepEncoder,
            width: this.size[0],
            height: this.size[1],
            label: "StagingTexture",
            textureFormat: TextureFormat.RGBA8_UNORM,
            textureUsage: TextureUsage.STORAGE_BINDING | TextureUsage.COPY_SRC,
            mipmapLevels: this.mipLevels
        }) as WebGpuTexture2D;

        prepEncoder.submit();
        prepEncoder.dispose();

        const workgroupSize = 8;

        for (let face = 0; face < FACES; face++) {
            for (let mipLevel = 0; mipLevel < this.mipLevels - 1; mipLevel++) {

                const nextMipLevel = mipLevel + 1;
                const encoder = this._graphicsDevice.createCommandEncoder(`Create mip level encoder: face ${face}, mip ${nextMipLevel}`);

                const computePass = this._framework.computeContext!.createComputePass({
                    commandEncoder: encoder,
                    label: "Downsample Pass"
                });

                encoder.start();
                computePass.beginPass();

                const source = this._createTextureView({
                    viewFormat: this.textureFormat,
                    dimension: TextureViewDimension.DIMENSION_2D,
                    baseMipLevel: mipLevel,
                    mipLevelCount: 1,
                    baseArrayLayer: face,
                    arrayLayerCount: 1,
                });

                const destination = stagingTexture.createView({
                    viewFormat: TextureFormat.RGBA8_UNORM,
                    baseMipLevel: nextMipLevel,
                    mipLevelCount: 1,
                });

                pipeline.source = source;
                pipeline.target = destination;

                pipeline.dispatchWorkgroup(
                    Math.ceil(destination.size[0] / workgroupSize),
                    Math.ceil(destination.size[1] / workgroupSize),
                    1);

                computePass.endPass();
                encoder.copyTextureToTexture(
                    {texture: stagingTexture, mipLevel: nextMipLevel},
                    {texture: this, mipLevel: nextMipLevel, arrayLayer: face});
                encoder.submit();

                encoder.dispose();
                computePass.dispose();
                source.dispose();
                destination.dispose();
            }
        }

        pipeline.dispose();
        stagingTexture.dispose();
    }

    /**
     * Destroys the GPU texture.
     * @inheritDoc
     * @ai-generated
     */
    protected _dispose(): void {
        WebGpuUtilities.texture.dispose(this._gpuTexture);
        this._gpuTexture = null;
    }
}
