import {
    GeometryFormat,
    type IBlendState,
    type IFramework,
    type IIndexBuffer,
    type IPrimitiveState,
    type IRenderPipeline,
    type IVertexBuffer,
    State,
    TextureFormat,
} from "../../api/index.ts";
import type { VertexBufferLayout } from "../../core/rendering/vertex-buffer-layout.ts";
import type { WebGpuGraphicsDevice } from "../WebGpuGraphicsDevice.ts";
import type { WebGpuBlendState } from "../blending/WebGpuBlendState.ts";
import type { WebGpuPrimitiveState } from "../primitive/WebGpuPrimitiveState.ts";
import type { WebGpuSampler } from "../sampler/WebGpuSampler.ts";
import { WebGpuConverter } from "../utilities/WebGpuConverter.ts";
import { WebGpuUtilities } from "../utilities/WebGpuUtilities.ts";
import { WebGpuRenderPass } from "../render-pass/WebGpuRenderPass.ts";

/** What a `GPURenderPipeline` was built from, so it can be built again for another color format. */
interface GpuPipelineSource {
    label: string;
    module: GPUShaderModule;
    depthStencilFormat?: TextureFormat;
}

/**
 * The base WebGPU render pipeline. Holds the device, the states and the vertex layouts,
 * and builds the `GPURenderPipeline` from them.
 * @internal
 */
export abstract class AWebGpuRenderPipeline implements IRenderPipeline {

    protected readonly _framework: IFramework;
    protected readonly _graphicsDevice: WebGpuGraphicsDevice;
    protected _state = State.CREATED;
    protected readonly _defaultTextureSampler: WebGpuSampler;
    protected _blendState: WebGpuBlendState;
    protected _gpuPipeline: GPURenderPipeline | null = null;
    protected _pipelineLayout: GPUPipelineLayout | null = null;
    private _gpuPipelineSource: GpuPipelineSource | null = null;
    /** One `GPURenderPipeline` per color attachment format it was built for. */
    private readonly _gpuPipelinesByColorFormat = new Map<TextureFormat, GPURenderPipeline>();

    /**
     * The constructor.
     * @param framework The framework.
     * @param primitiveState The optional primitive state; defaults to the device's.
     */
    protected constructor(framework: IFramework, primitiveState?: IPrimitiveState) {
        this._framework = framework;
        this._graphicsDevice = framework.graphicsDevice as WebGpuGraphicsDevice;
        this._blendState = this._graphicsDevice.defaultBlendState as WebGpuBlendState;
        this._defaultTextureSampler = this._graphicsDevice.defaultTextureSampler as WebGpuSampler;
        this.primitiveState = (primitiveState ?? this._graphicsDevice.defaultPrimitiveState) as WebGpuPrimitiveState;
    }

    /** @readonly */
    public get state(): State {
        return this._state;
    }

    /** @inheritDoc */
    public abstract readonly geometryFormat: GeometryFormat;

    /** @inheritDoc */
    public get blendState(): IBlendState {
        return this._blendState;
    }

    /** @inheritDoc */
    public readonly primitiveState: WebGpuPrimitiveState;

    /** @inheritDoc */
    public vertexBufferLayouts: VertexBufferLayout[] = null!;

    /** @inheritDoc */
    public abstract initialize(): void;

    /** @inheritDoc */
    public abstract render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer, indicesCount?: number, indicesOffset?: number): void;

    /**
     * Creates the pipeline layout and the render pipeline for `colorFormat`.
     * The pipeline for another color format is built on demand by {@link _useGpuPipelineForCurrentPass}.
     * @param label The label.
     * @param module The WGSL module with `main_vs` and `main_fs`.
     * @param bindGroupLayouts The bind group layouts, in group order.
     * @param colorFormat The color target format.
     * @param depthStencilFormat The depth format, or undefined when the pass has no depth attachment.
     */
    protected _createGpuPipeline(
        label: string,
        module: GPUShaderModule,
        bindGroupLayouts: GPUBindGroupLayout[],
        colorFormat: TextureFormat,
        depthStencilFormat?: TextureFormat): void {

        if (!this.vertexBufferLayouts || this.vertexBufferLayouts.length === 0) {
            throw new Error(`AWebGpuRenderPipeline '${label}': vertexBufferLayouts is empty; at least one vertex buffer layout must be provided for the render pipeline.`);
        }
        const device = this._graphicsDevice.device;
        if (!this._pipelineLayout) {
            this._pipelineLayout = WebGpuUtilities.pipelineLayout.create(device, bindGroupLayouts, `${label} layout`);
        }
        this._gpuPipelineSource = {label, module, depthStencilFormat};
        this._gpuPipeline = this._getOrCreateGpuPipeline(colorFormat);
    }

    private _getOrCreateGpuPipeline(colorFormat: TextureFormat): GPURenderPipeline {
        const cached = this._gpuPipelinesByColorFormat.get(colorFormat);
        if (cached) {
            return cached;
        }
        const source = this._gpuPipelineSource;
        if (!source || !this._pipelineLayout) {
            throw new Error("AWebGpuRenderPipeline: the GPU pipeline is not created yet; call initialize() first.");
        }
        const pipeline = WebGpuUtilities.renderPipeline.create(this._graphicsDevice.device, {
            label: `${source.label} (${colorFormat})`,
            layout: this._pipelineLayout,
            module: source.module,
            vertexBufferLayouts: this.vertexBufferLayouts.map(l => WebGpuConverter.convertVertexBufferLayout(l)),
            colorFormat: WebGpuConverter.convertTextureFormat(colorFormat),
            blend: this._blendState.gpuBlendState,
            primitive: this.primitiveState.gpuPrimitiveState,
            // Depth compare is less-equal, matching the WebGL backend's LEQUAL.
            depthStencilFormat: source.depthStencilFormat !== undefined ? WebGpuConverter.convertTextureFormat(source.depthStencilFormat) : undefined,
        });
        this._gpuPipelinesByColorFormat.set(colorFormat, pipeline);
        return pipeline;
    }

    /**
     * Selects the `GPURenderPipeline` built for the color format of the current render pass' first color attachment,
     * building it if this pipeline has not been used with that format yet. The main render target is
     * `RGBA8_UNORM_SRGB` for SRGB output and `RGBA8_UNORM` otherwise, and is recreated when the output color space
     * changes, so a pipeline built for one format must not be used with the other.
     * @throws Error when there is no current WebGPU render pass, or the GPU pipeline is not created yet.
     * @ai-generated
     */
    protected _useGpuPipelineForCurrentPass(): void {
        const pass = this._graphicsDevice.currentRenderPass;
        if (!(pass instanceof WebGpuRenderPass)) {
            throw new Error(`${this._gpuPipelineSource?.label ?? "AWebGpuRenderPipeline"}: no current WebGPU render pass; begin a render pass before drawing.`);
        }
        this._gpuPipeline = this._getOrCreateGpuPipeline(pass.getColorAttachmentFormat(0));
    }

    /** @inheritDoc */
    public dispose(): void {

        if (this._state == State.DISPOSED) {
            return;
        }

        // Pipelines and layouts have no destroy() in WebGPU.
        this._gpuPipeline = null;
        this._pipelineLayout = null;
        this._gpuPipelineSource = null;
        this._gpuPipelinesByColorFormat.clear();
        this._state = State.DISPOSED;
    }
}
