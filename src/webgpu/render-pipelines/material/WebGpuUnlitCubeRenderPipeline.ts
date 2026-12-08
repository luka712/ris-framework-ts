import {
    GeometryFormat,
    type ICubeTexture,
    type IFramework,
    type IIndexBuffer,
    type IPrimitiveState,
    type ISampler,
    type IUniformBuffer,
    type IUnlitCubeRenderPipeline,
    type IVertexBuffer,
    State,
} from "../../../api/index.ts";
import {VertexBufferLayout} from "../../../core/rendering/vertex-buffer-layout.ts";
import {AWebGpuRenderPipeline} from "../AWebGpuRenderPipeline.ts";
import {WebGpuCubeTexture} from "../../texture/WebGpuCubeTexture.ts";
import type {WebGpuSampler} from "../../sampler/WebGpuSampler.ts";
import type {WebGpuUniformBuffer} from "../../buffers/WebGpuUniformBuffer.ts";
import type {WebGpuVertexBuffer} from "../../buffers/WebGpuVertexBuffer.ts";
import type {WebGpuIndexBuffer} from "../../buffers/WebGpuIndexBuffer.ts";
import type {WebGpuShaderModule} from "../../shader/WebGpuShaderModule.ts";
import {WebGpuTextureFactory} from "../../texture/WebGpuTextureFactory.ts";
import {WebGpuUtilities} from "../../utilities/WebGpuUtilities.ts";

const SHADER_ID = "unlit_cube_material";

/**
 * The WebGPU unlit cube pipeline (`unlit_cube_material.wgsl`).
 * Group 0: projection-view (0), model (1). Group 1: cube texture (0), sampler (1). Group 2: material (2).
 * @internal
 */
export class WebGpuUnlitCubeRenderPipeline extends AWebGpuRenderPipeline implements IUnlitCubeRenderPipeline {

    private _projectionViewBuffer: IUniformBuffer;
    private _modelBuffer: IUniformBuffer;
    private _materialBuffer: IUniformBuffer;
    private _texture: WebGpuCubeTexture | null = null;
    private _sampler?: WebGpuSampler;

    private _cameraGroupLayout: GPUBindGroupLayout = null!;
    private _textureGroupLayout: GPUBindGroupLayout = null!;
    private _materialGroupLayout: GPUBindGroupLayout = null!;
    private _cameraBindGroup: GPUBindGroup | null = null;
    private _cameraBindGroupBuffers: GPUBuffer[] = [];
    private _materialBindGroup: GPUBindGroup | null = null;
    private _materialBindGroupBuffer: GPUBuffer | null = null;
    private _textureBindGroup: GPUBindGroup | null = null;
    private _textureBindGroupKey = "";

    /**
     * The constructor.
     * @param framework The framework.
     * @param projectionViewBuffer The projection-view buffer.
     * @param modelBuffer The model buffer.
     * @param materialBuffer The material buffer.
     * @param primitiveState The optional primitive state.
     * @ai-generated
     */
    public constructor(framework: IFramework,
                       projectionViewBuffer: IUniformBuffer,
                       modelBuffer: IUniformBuffer,
                       materialBuffer: IUniformBuffer,
                       primitiveState?: IPrimitiveState) {
        if (!modelBuffer) {
            throw new Error("WebGpuUnlitCubeRenderPipeline: modelBuffer is required (the mesh's model buffer, mat4).");
        }
        super(framework, primitiveState);
        this._projectionViewBuffer = projectionViewBuffer;
        this._modelBuffer = modelBuffer;
        this._materialBuffer = materialBuffer;
        this.vertexBufferLayouts = [VertexBufferLayout.createFloat3Float4Float2Layout()];
    }

    /** @inheritDoc */
    public readonly geometryFormat = GeometryFormat.POS3_COLOR4_TEXTURECOORDS2;

    /** @inheritDoc */
    public get projectionViewBuffer(): IUniformBuffer {
        return this._projectionViewBuffer;
    }

    public set projectionViewBuffer(value: IUniformBuffer) {
        this._projectionViewBuffer = value;
        this._cameraBindGroup = null;
    }

    /** @inheritDoc */
    public get modelBuffer(): IUniformBuffer {
        return this._modelBuffer;
    }

    public set modelBuffer(value: IUniformBuffer) {
        if (!value) {
            throw new Error("WebGpuUnlitCubeRenderPipeline: modelBuffer is required (the mesh's model buffer, mat4).");
        }
        this._modelBuffer = value;
        this._cameraBindGroup = null;
    }

    /** @inheritDoc */
    public get materialBuffer(): IUniformBuffer {
        return this._materialBuffer;
    }

    public set materialBuffer(value: IUniformBuffer) {
        this._materialBuffer = value;
        this._materialBindGroup = null;
    }

    /** @inheritDoc */
    public get diffuseTexture(): ICubeTexture {
        return this._texture ?? (this._framework.textureFactory as WebGpuTextureFactory).getOrCreateDefaultCubeTexture();
    }

    public set diffuseTexture(value: ICubeTexture) {
        if (value && !(value instanceof WebGpuCubeTexture)) {
            throw new Error(`WebGpuUnlitCubeRenderPipeline.diffuseTexture: expected a WebGpuCubeTexture, got ${value?.constructor?.name ?? value}.`);
        }
        this._texture = (value as WebGpuCubeTexture) ?? null;
        this._textureBindGroup = null;
    }

    /** @inheritDoc */
    public get diffuseTextureSampler(): ISampler | undefined {
        return this._sampler;
    }

    public set diffuseTextureSampler(value: ISampler | undefined) {
        this._sampler = value as WebGpuSampler | undefined;
        this._textureBindGroup = null;
    }

    /**
     * @inheritDoc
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

        this._materialGroupLayout = WebGpuUtilities.bindGroupLayout.create(device, [
            entries.createUniformBufferBindGroupLayoutEntry(2, GPUShaderStage.FRAGMENT),
        ], `${SHADER_ID} group 2 layout`);

        this._createGpuPipeline(
            `${SHADER_ID} pipeline`,
            module.shader!,
            [this._cameraGroupLayout, this._textureGroupLayout, this._materialGroupLayout],
            this._framework.renderer.preferredTextureFormat,
            this._framework.renderer.preferredDepthStencilFormat);

        this._state = State.INITIALIZED;
    }

    private _getCameraBindGroup(): GPUBindGroup {
        const buffers = [
            (this._projectionViewBuffer as WebGpuUniformBuffer).gpuBuffer,
            (this._modelBuffer as WebGpuUniformBuffer).gpuBuffer,
        ];
        if (!this._cameraBindGroup || buffers.some((buffer, i) => buffer !== this._cameraBindGroupBuffers[i])) {
            this._cameraBindGroup = WebGpuUtilities.bindGroup.create(this._graphicsDevice.device, this._cameraGroupLayout,
                buffers.map((buffer, binding) => ({binding, resource: {buffer, offset: 0, size: buffer.size}})),
                `${SHADER_ID} group 0`);
            this._cameraBindGroupBuffers = buffers;
        }
        return this._cameraBindGroup;
    }

    private _getMaterialBindGroup(): GPUBindGroup {
        const buffer = (this._materialBuffer as WebGpuUniformBuffer).gpuBuffer;
        if (!this._materialBindGroup || buffer !== this._materialBindGroupBuffer) {
            this._materialBindGroup = WebGpuUtilities.bindGroup.create(this._graphicsDevice.device, this._materialGroupLayout, [
                {binding: 2, resource: {buffer, offset: 0, size: buffer.size}},
            ], `${SHADER_ID} group 2`);
            this._materialBindGroupBuffer = buffer;
        }
        return this._materialBindGroup;
    }

    private _resolvedTexture(): WebGpuCubeTexture {
        const texture = (this._texture && this._texture.state !== State.DISPOSED)
            ? this._texture
            : (this._framework.textureFactory as WebGpuTextureFactory).getOrCreateDefaultCubeTexture();
        return texture;
    }

    private _getTextureBindGroup(): GPUBindGroup {
        const texture = this._resolvedTexture();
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
     * @inheritDoc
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
        encoder.setIndexBuffer(ib.gpuBuffer, ib.gpuIndexFormat, 0, ib.paddedByteSize);
        encoder.setBindGroup(0, this._getCameraBindGroup());
        encoder.setBindGroup(1, this._getTextureBindGroup());
        encoder.setBindGroup(2, this._getMaterialBindGroup());

        const count = indicesCount < 0 ? ib.indicesCount - indicesOffset : indicesCount;
        encoder.drawIndexed(count, 1, indicesOffset);
    }

    /**
     * @inheritDoc
     * @ai-generated
     */
    public override dispose(): void {
        if (this._state == State.DISPOSED) {
            return;
        }
        this._cameraBindGroup = null;
        this._cameraBindGroupBuffers = [];
        this._materialBindGroup = null;
        this._materialBindGroupBuffer = null;
        this._textureBindGroup = null;
        this._textureBindGroupKey = "";
        super.dispose();
    }
}
