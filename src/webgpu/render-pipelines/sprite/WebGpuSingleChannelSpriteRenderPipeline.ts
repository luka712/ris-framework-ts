import {
    GeometryFormat,
    type IFramework,
    type ISampler,
    type ISingleChannelSpriteRenderPipeline,
    type ITexture2D,
    type IUniformBuffer,
    type IIndexBuffer,
    type IVertexBuffer,
    State,
} from "../../../api/index.ts";
import {VertexBufferLayout} from "../../../core/rendering/vertex-buffer-layout.ts";
import {AWebGpuRenderPipeline} from "../AWebGpuRenderPipeline.ts";
import {WebGpuTexture2D} from "../../texture/WebGpuTexture2D.ts";
import type {WebGpuSampler} from "../../sampler/WebGpuSampler.ts";
import type {WebGpuUniformBuffer} from "../../buffers/WebGpuUniformBuffer.ts";
import type {WebGpuVertexBuffer} from "../../buffers/WebGpuVertexBuffer.ts";
import type {WebGpuIndexBuffer} from "../../buffers/WebGpuIndexBuffer.ts";
import type {WebGpuShaderModule} from "../../shader/WebGpuShaderModule.ts";
import {WebGpuUtilities} from "../../utilities/WebGpuUtilities.ts";
import { WebGpuTextureFactory } from "../../texture/WebGpuTextureFactory.ts";
import type {IWebGpuUniformGroup, UniformGroupState} from "../IWebGpuUniformGroup.ts";

/**
 * The WebGPU single channel sprite pipeline (`sprite_single_channel.wgsl`), mirroring the WebGL one.
 * @ai-generated
 * Group 0: projection-view (0). Group 1: texture (0), sampler (1).
 * Uniform groups use dirty checks; the texture + sampler group is cached per texture and sampler id.
 * A 1x1 white texture is used when no texture is set.
 * @internal
 */
export class WebGpuSingleChannelSpriteRenderPipeline extends AWebGpuRenderPipeline implements ISingleChannelSpriteRenderPipeline {

    private _uniformGroups: UniformGroupState[] = [];
    private _textureGroupLayout: GPUBindGroupLayout = null!;
    private readonly _textureBindGroups = new Map<string, GPUBindGroup>();
    private readonly _watchedTextures = new Set<ITexture2D>();
    private readonly _onTextureDisposed = (texture: ITexture2D) => this._forgetTexture(texture);

    protected _texture: WebGpuTexture2D | null = null;
    protected _sampler?: WebGpuSampler;

    private _projectionViewBuffer: IUniformBuffer;

    /**
     * The constructor.
     * @param framework The framework.
     * @param projectionViewBuffer The projection-view buffer.
     */
    public constructor(framework: IFramework, projectionViewBuffer: IUniformBuffer) {
        super(framework);
        this._projectionViewBuffer = projectionViewBuffer;
        this.vertexBufferLayouts = [VertexBufferLayout.createFloat3Float4Float2Layout()];
    }

    /** @inheritDoc */
    public readonly geometryFormat = GeometryFormat.POS3_COLOR4_TEXTURECOORDS2;

    /** @inheritDoc */
    public get projectionViewBuffer(): IUniformBuffer {
        return this._projectionViewBuffer;
    }

    /** @inheritDoc */
    public set projectionViewBuffer(value: IUniformBuffer) {
        this._projectionViewBuffer = value;
    }

    /** @inheritDoc */
    public get spriteTexture(): ITexture2D {
        return this.diffuseTexture;
    }

    /** @inheritDoc */
    public set spriteTexture(value: ITexture2D) {
        this.diffuseTexture = value;
    }

    /** @inheritDoc */
    public get textureSampler(): ISampler | undefined {
        return this.diffuseTextureSampler;
    }

    /** @inheritDoc */
    public set textureSampler(value: ISampler | undefined) {
        this.diffuseTextureSampler = value;
    }

    /** @inheritDoc */
    public get diffuseTexture(): ITexture2D {
        return this._texture ?? (this._framework.textureFactory as WebGpuTextureFactory).getOrCreateDefaultTexture2D();
    }

    /** @inheritDoc */
    public set diffuseTexture(value: ITexture2D) {
        this._texture = (value as WebGpuTexture2D) ?? null;
    }

    /** @inheritDoc */
    public get diffuseTextureSampler(): ISampler | undefined {
        return this._sampler;
    }

    /** @inheritDoc */
    public set diffuseTextureSampler(value: ISampler | undefined) {
        this._sampler = value as WebGpuSampler | undefined;
    }

    /** @inheritDoc */
    public initialize(): void {
        const device = this._graphicsDevice.device;
        const module = this._framework.content.loadShaderModule("sprite_single_channel") as WebGpuShaderModule;

        this._textureGroupLayout = WebGpuUtilities.bindGroupLayout.create(device, [
            WebGpuUtilities.bindGroupLayoutEntry.createTextureBindGroupLayoutEntry(0, GPUShaderStage.FRAGMENT),
            WebGpuUtilities.bindGroupLayoutEntry.createSamplerBindGroupLayoutEntry(1, GPUShaderStage.FRAGMENT),
        ], "sprite_single_channel texture group layout");

        const uniformGroups: IWebGpuUniformGroup[] = [
            {
                group: 0, bindings: [
                    {binding: 0, visibility: GPUShaderStage.VERTEX, buffer: () => this._projectionViewBuffer},
                ],
            },
        ];

        this._uniformGroups = uniformGroups.map(descriptor => ({
            descriptor,
            layout: WebGpuUtilities.bindGroupLayout.create(device,
                descriptor.bindings.map(b => WebGpuUtilities.bindGroupLayoutEntry.createUniformBufferBindGroupLayoutEntry(b.binding, b.visibility)),
                `sprite_single_channel group ${descriptor.group} layout`),
            bindGroup: null,
            lastBuffers: [],
        }));

        const groupCount = Math.max(1, ...this._uniformGroups.map(g => g.descriptor.group)) + 1;
        const layouts: GPUBindGroupLayout[] = [];
        for (let i = 0; i < groupCount; i++) {
            const layout = i === 1
                ? this._textureGroupLayout
                : this._uniformGroups.find(g => g.descriptor.group === i)?.layout;
            if (!layout) {
                throw new Error(`sprite_single_channel: bind group ${i} has no layout.`);
            }
            layouts.push(layout);
        }

        // Built for the current main render target format; other formats are built on demand when drawing.
        this._createGpuPipeline(
            "sprite_single_channel pipeline",
            module.shader!,
            layouts,
            this._framework.renderer.preferredTextureFormat,
            this._framework.renderer.preferredDepthStencilFormat);

        this._state = State.INITIALIZED;
    }

    private _getUniformBindGroup(state: UniformGroupState): GPUBindGroup {
        const buffers = state.descriptor.bindings.map(b => (b.buffer() as WebGpuUniformBuffer).gpuBuffer);
        const dirty = !state.bindGroup
            || buffers.length !== state.lastBuffers.length
            || buffers.some((buffer, i) => buffer !== state.lastBuffers[i]);
        if (dirty) {
            state.bindGroup = WebGpuUtilities.bindGroup.create(this._graphicsDevice.device, state.layout,
                state.descriptor.bindings.map((b, i) => ({
                    binding: b.binding,
                    resource: {buffer: buffers[i], offset: 0, size: buffers[i].size},
                })),
                `sprite_single_channel group ${state.descriptor.group}`);
            state.lastBuffers = buffers;
        }
        return state.bindGroup!;
    }

    private _getTextureBindGroup(): GPUBindGroup {
        const texture = (this._texture && this._texture.textureState !== State.DISPOSED)
            ? this._texture
            : (this._framework.textureFactory as WebGpuTextureFactory).getOrCreateDefaultTexture2D();
        const sampler = this._sampler ?? this._defaultTextureSampler;
        const key = `${texture.id}:${sampler.id}`;
        let bindGroup = this._textureBindGroups.get(key);
        if (!bindGroup) {
            bindGroup = WebGpuUtilities.bindGroup.create(this._graphicsDevice.device, this._textureGroupLayout, [
                {binding: 0, resource: texture.gpuDefaultView},
                {binding: 1, resource: sampler.gpuSampler},
            ], `sprite_single_channel texture group ${key}`);
            this._textureBindGroups.set(key, bindGroup);
            if (!this._watchedTextures.has(texture)) {
                this._watchedTextures.add(texture);
                texture.addOnDisposedListener(this._onTextureDisposed);
            }
        }
        return bindGroup;
    }

    private _forgetTexture(texture: ITexture2D): void {
        const prefix = `${texture.id}:`;
        for (const key of [...this._textureBindGroups.keys()]) {
            if (key.startsWith(prefix)) {
                this._textureBindGroups.delete(key);
            }
        }
        this._watchedTextures.delete(texture);
    }

    /** @inheritDoc */
    public render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer, indicesCount: number = -1, indicesOffset: number = 0): void {
        if (indicesCount == 0 || this._state != State.INITIALIZED) {
            return;
        }
        this._useGpuPipelineForCurrentPass();
        const vb = vertexBuffer as WebGpuVertexBuffer;
        const ib = indexBuffer as WebGpuIndexBuffer;
        const encoder = this._graphicsDevice.gpuRenderPassEncoder;

        encoder.setPipeline(this._gpuPipeline!);
        encoder.setVertexBuffer(0, vb.gpuBuffer, 0, vb.byteSize);
        // The index buffer was allocated padded to 4 bytes; bind the padded size.
        encoder.setIndexBuffer(ib.gpuBuffer, ib.gpuIndexFormat, 0, ib.paddedByteSize);

        for (const state of this._uniformGroups) {
            encoder.setBindGroup(state.descriptor.group, this._getUniformBindGroup(state));
        }
        encoder.setBindGroup(1, this._getTextureBindGroup());

        // Range draws: firstIndex is the index offset, count defaults to the rest of the buffer.
        const count = indicesCount < 0 ? ib.indicesCount - indicesOffset : indicesCount;
        encoder.drawIndexed(count, 1, indicesOffset);
    }

    /** @inheritDoc */
    public override dispose(): void {

        if (this._state == State.DISPOSED) {
            return;
        }

        for (const texture of this._watchedTextures) {
            texture.removeOnDisposedListener(this._onTextureDisposed);
        }
        this._watchedTextures.clear();
        this._textureBindGroups.clear();
        for (const state of this._uniformGroups) {
            state.bindGroup = null;
        }
        super.dispose();
    }
}
