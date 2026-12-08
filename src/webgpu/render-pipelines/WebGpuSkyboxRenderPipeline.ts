import {
    GeometryFormat,
    type ICubeTexture,
    type IFramework,
    type IIndexBuffer,
    type ISampler,
    type ISkyboxRenderPipeline,
    type IUniformBuffer,
    type IVertexBuffer,
    State,
} from "../../api/index.ts";
import {VertexBufferLayout} from "../../core/rendering/vertex-buffer-layout.ts";
import {AWebGpuRenderPipeline} from "./AWebGpuRenderPipeline.ts";
import {WebGpuCubeTexture} from "../texture/WebGpuCubeTexture.ts";
import type {WebGpuSampler} from "../sampler/WebGpuSampler.ts";
import type {WebGpuUniformBuffer} from "../buffers/WebGpuUniformBuffer.ts";
import type {WebGpuVertexBuffer} from "../buffers/WebGpuVertexBuffer.ts";
import type {WebGpuIndexBuffer} from "../buffers/WebGpuIndexBuffer.ts";
import type {WebGpuShaderModule} from "../shader/WebGpuShaderModule.ts";
import {WebGpuUtilities} from "../utilities/WebGpuUtilities.ts";

const SHADER_ID = "skybox";

/**
 * {@link ISkyboxRenderPipeline} for WebGPU, mirroring the WebGL one. Uses the `skybox` WGSL shader:
 * vertex positions are the cube-map directions, translation is stripped from the view and depth is forced to the far plane.
 *
 * Group 0: projection (0), view (1), vertex. Group 1: cube texture (0), sampler (1), fragment.
 * @internal
 */
export class WebGpuSkyboxRenderPipeline extends AWebGpuRenderPipeline implements ISkyboxRenderPipeline {

    private _texture: WebGpuCubeTexture | null = null;
    private _sampler?: WebGpuSampler;
    private _projectionBuffer: IUniformBuffer;
    private _viewBuffer: IUniformBuffer;

    private _cameraGroupLayout: GPUBindGroupLayout = null!;
    private _textureGroupLayout: GPUBindGroupLayout = null!;

    /** Rebuilt when the projection or view buffer changes. */
    private _cameraBindGroup: GPUBindGroup | null = null;
    private _cameraBindGroupBuffers: GPUBuffer[] = [];
    /** Rebuilt when the texture or sampler changes. */
    private _textureBindGroup: GPUBindGroup | null = null;
    private _textureBindGroupKey = "";

    /**
     * The constructor.
     * @param framework The framework.
     * @param projectionBuffer The projection buffer (one `mat4`), e.g. `camera.projectionBuffer`.
     * @param viewBuffer The view buffer (one `mat4`), e.g. `camera.viewBuffer`.
     * @ai-generated
     */
    public constructor(framework: IFramework, projectionBuffer: IUniformBuffer, viewBuffer: IUniformBuffer) {
        super(framework);
        this._projectionBuffer = projectionBuffer;
        this._viewBuffer = viewBuffer;
        this.vertexBufferLayouts = [VertexBufferLayout.createFloat3Float4Layout()];
    }

    /** @inheritDoc */
    public readonly geometryFormat = GeometryFormat.POS3_COLOR4;

    /** @inheritDoc */
    public get projectionBuffer(): IUniformBuffer {
        return this._projectionBuffer;
    }

    /** @inheritDoc */
    public set projectionBuffer(value: IUniformBuffer) {
        this._projectionBuffer = value;
    }

    /** @inheritDoc */
    public get viewBuffer(): IUniformBuffer {
        return this._viewBuffer;
    }

    /** @inheritDoc */
    public set viewBuffer(value: IUniformBuffer) {
        this._viewBuffer = value;
    }

    /**
     * @inheritDoc
     * @throws Error when no texture was set.
     */
    public get skyboxTexture(): ICubeTexture {
        if (!this._texture) {
            throw new Error("WebGpuSkyboxRenderPipeline.skyboxTexture: no cube texture is set.");
        }
        return this._texture;
    }

    /**
     * @inheritDoc
     * @throws Error when the texture is not a WebGPU cube texture.
     */
    public set skyboxTexture(value: ICubeTexture) {
        if (!(value instanceof WebGpuCubeTexture)) {
            throw new Error(`WebGpuSkyboxRenderPipeline.skyboxTexture: expected a WebGpuCubeTexture, got ${value?.constructor?.name ?? value}.`);
        }
        this._texture = value;
    }

    /** @inheritDoc */
    public get textureSampler(): ISampler | undefined {
        return this._sampler;
    }

    /** @inheritDoc */
    public set textureSampler(value: ISampler | undefined) {
        this._sampler = value as WebGpuSampler | undefined;
    }

    /**
     * Loads the `skybox` WGSL module, creates the bind group layouts and the render pipeline.
     * @ai-generated
     */
    public initialize(): void {
        const device = this._graphicsDevice.device;
        const module = this._framework.content.loadShaderModule(SHADER_ID) as WebGpuShaderModule;
        const entries = WebGpuUtilities.bindGroupLayoutEntry;

        this._cameraGroupLayout = WebGpuUtilities.bindGroupLayout.create(device, [
            entries.createUniformBufferBindGroupLayoutEntry(0, GPUShaderStage.VERTEX),
            entries.createUniformBufferBindGroupLayoutEntry(1, GPUShaderStage.VERTEX),
        ], `${SHADER_ID} group 0 layout`);

        this._textureGroupLayout = WebGpuUtilities.bindGroupLayout.create(device, [
            entries.createTextureBindGroupLayoutEntry(0, GPUShaderStage.FRAGMENT, "float", "cube"),
            entries.createSamplerBindGroupLayoutEntry(1, GPUShaderStage.FRAGMENT),
        ], `${SHADER_ID} texture group layout`);

        // Built for the current main render target format; other formats are built on demand when drawing.
        this._createGpuPipeline(
            `${SHADER_ID} pipeline`,
            module.shader!,
            [this._cameraGroupLayout, this._textureGroupLayout],
            this._framework.renderer.preferredTextureFormat,
            this._framework.renderer.preferredDepthStencilFormat);

        this._state = State.INITIALIZED;
    }

    /** Returns the group 0 bind group, rebuilding it when the projection or view buffer changed. */
    private _getCameraBindGroup(): GPUBindGroup {
        const buffers = [
            (this._projectionBuffer as WebGpuUniformBuffer).gpuBuffer,
            (this._viewBuffer as WebGpuUniformBuffer).gpuBuffer,
        ];
        if (!this._cameraBindGroup || buffers.some((buffer, i) => buffer !== this._cameraBindGroupBuffers[i])) {
            this._cameraBindGroup = WebGpuUtilities.bindGroup.create(this._graphicsDevice.device, this._cameraGroupLayout,
                buffers.map((buffer, binding) => ({binding, resource: {buffer, offset: 0, size: buffer.size}})),
                `${SHADER_ID} group 0`);
            this._cameraBindGroupBuffers = buffers;
        }
        return this._cameraBindGroup;
    }

    /** Returns the group 1 bind group, rebuilding it when the texture or sampler changed. */
    private _getTextureBindGroup(): GPUBindGroup {
        const texture = this.skyboxTexture as WebGpuCubeTexture;
        if (texture.textureState === State.DISPOSED) {
            throw new Error(`WebGpuSkyboxRenderPipeline.render: the cube texture '${texture.label ?? texture.id}' is disposed.`);
        }
        const sampler = this._sampler ?? this._defaultTextureSampler;
        const key = `${texture.id}:${sampler.id}`;
        if (!this._textureBindGroup || key !== this._textureBindGroupKey) {
            this._textureBindGroup = WebGpuUtilities.bindGroup.create(this._graphicsDevice.device, this._textureGroupLayout, [
                {binding: 0, resource: texture.gpuDefaultView},
                {binding: 1, resource: sampler.gpuSampler},
            ], `${SHADER_ID} texture group ${key}`);
            this._textureBindGroupKey = key;
        }
        return this._textureBindGroup;
    }

    /**
     * Draws indexed geometry into the current render pass.
     * @param vertexBuffer The vertex buffer, in {@link geometryFormat}.
     * @param indexBuffer The index buffer.
     * @param indicesCount The number of indices to draw. By default, -1 (the rest of the index buffer).
     * @param indicesOffset The first index to draw. By default, 0.
     * @ai-generated
     */
    public render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer, indicesCount: number = -1, indicesOffset: number = 0): void {
        if (indicesCount == 0 || this._state != State.INITIALIZED) {
            return;
        }
        const vb = vertexBuffer as WebGpuVertexBuffer;
        const ib = indexBuffer as WebGpuIndexBuffer;
        const encoder = this._graphicsDevice.gpuRenderPassEncoder;

        this._useGpuPipelineForCurrentPass();
        encoder.setPipeline(this._gpuPipeline!);
        encoder.setVertexBuffer(0, vb.gpuBuffer, 0, vb.byteSize);
        // The index buffer was allocated padded to 4 bytes; bind the padded size.
        encoder.setIndexBuffer(ib.gpuBuffer, ib.gpuIndexFormat, 0, ib.paddedByteSize);
        encoder.setBindGroup(0, this._getCameraBindGroup());
        encoder.setBindGroup(1, this._getTextureBindGroup());

        const count = indicesCount < 0 ? ib.indicesCount - indicesOffset : indicesCount;
        encoder.drawIndexed(count, 1, indicesOffset);
    }

    /**
     * Releases the bind groups. The buffers, texture and sampler are not disposed.
     * @ai-generated
     */
    public override dispose(): void {
        if (this._state == State.DISPOSED) {
            return;
        }
        this._cameraBindGroup = null;
        this._cameraBindGroupBuffers = [];
        this._textureBindGroup = null;
        this._textureBindGroupKey = "";
        super.dispose();
    }
}
