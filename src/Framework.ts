import { WebGlLightsFactory } from "./webgl/lights/WebGlLightsFactory.ts";
import { GeometryBuilder } from "./api/geometry/GeometryBuilder.ts";
import { ContentManager } from "./api/content/ContentManager.ts";
import { ObjLoader } from "./api/loaders/ObjLoader.ts";
import { WebGlRenderer } from "./webgl/WebGlRenderer.ts";
import { WebGlGraphicsDevice } from "./webgl/WebGlGraphicsDevice.ts";
import { WebGlBuffersFactory } from "./webgl/buffers/WebGlBuffersFactory.ts";
import {
    type LightsFactory,
    CameraFactory,
    CpuImageProcessor,
    GameTime,
    type IBufferFactory,
    type ICameraFactory,
    type IContentManager,
    type IFramework,
    IFrameworkConfiguration,
    type IGeometryBuilder,
    type IComputeContext,
    type IGraphicsDevice,
    type IImageLoader,
    type IImageProcessor,
    type IInputManager,
    ImageLoader,
    type IMaterialFactory,
    type IMeshFactory,
    type IRenderer,
    type IRendererConfiguration,
    type IRenderPipelineFactory,
    type IComputePipelineFactory,
    type ISpriteBatch,
    type ISpriteBatchDescriptor,
    type ITextureFactory,
    type ITimeManager,
    type ICanvasManager,
    MaterialFactory,
    MeshFactory,
    GpuBackend,
    TimeManager,
    State
} from "./api/index.ts";
import type { IDisposable } from "./api/core/IDisposable.ts";
import { WebGlShaderModuleLoader } from "./webgl/shader/WebGlShaderModuleLoader.ts";
import { TextureSamplerFilteringPreset } from "./core/rendering/enums.ts";
import { SpriteBatch } from "./api/sprites/SpriteBatch.ts";
import { WebGlTextureFactory } from "./webgl/texture/WebGlTextureFactory.ts";
import { WebGlRenderPipelineFactory } from "./webgl/render-pipelines/WebGlRenderPipelineFactory.ts";
import { InputManager } from "./api/input/InputManager.ts";
import { Ktx2Factory } from "ris-ktx2";
import { PowerPreferenceType } from "./api/gpu/PowerPreference.ts";
import { vec2 } from "gl-matrix";
import { WebGpuRenderer } from "./webgpu/WebGpuRenderer.ts";
import { WebGpuGraphicsDevice } from "./webgpu/WebGpuGraphicsDevice.ts";
import { WebGpuTextureFactory } from "./webgpu/texture/WebGpuTextureFactory.ts";
import { WebGpuRenderPipelineFactory } from "./webgpu/render-pipelines/WebGpuRenderPipelineFactory.ts";
import { WebGpuShaderModuleLoader } from "./webgpu/shader/WebGpuShaderModuleLoader.ts";
import { WebGpuBuffersFactory } from "./webgpu/buffers/WebGpuBuffersFactory.ts";
import { WebGpuComputeContext } from "./webgpu/compute/WebGpuComputeContext.ts";
import { OutputColorSpace } from "./api/gpu/rendering/enums.ts";
import { CanvasManager } from "./api/canvas/CanvasManager.ts";
import type { IDispatcher } from "./api/dispatcher/IDispatcher.ts";
import { Dispatcher } from "./api/dispatcher/Dispatcher.ts";
import { WebGpuComputePipelineFactory } from "./webgpu/compute/pipelines/WebGpuComputePipelineFactory.ts";

/**
 * The Ris framework.
 *
 * @example
 * ```ts
 * const framework = new Framework({canvas: document.querySelector<HTMLCanvasElement>("#game-canvas")!});
 * framework.addOnLoadContentListener(async () => {
 *     // load content
 * });
 * framework.addOnRenderListener(() => {
 *     // draw
 * });
 * await framework.initializeAsync();
 * ```
 */
export class Framework implements IFramework {

    private readonly _onLoadContentListeners: (() => void)[] = [];
    private readonly _onInitializeListeners: (() => void)[] = [];
    private readonly _onUpdateListeners: ((gameTime: GameTime) => void)[] = [];
    private readonly _onRenderListeners: (() => void)[] = [];
    private readonly _onFrameEndListeners: (() => void)[] = [];

    private _state = State.CREATED;
    private _configuration: IFrameworkConfiguration;
    private _textureFactory: ITextureFactory & IDisposable = null!;
    private _buffersFactory: IBufferFactory = null!;
    private _contentManager: IContentManager = null!;
    private readonly _rendererConfiguration: IRendererConfiguration = null!;
    private _graphicsDevice: IGraphicsDevice = null!;
    private _computeContext: IComputeContext | null = null;
    private _renderer: IRenderer = null!;
    private readonly _geometryBuilder: IGeometryBuilder;
    private readonly _meshFactory: IMeshFactory;
    private _disposed = false;

    /**
     * The constructor for the Framework class.
     * @param configuration The optional framework configuration. When omitted, a default `FrameworkConfiguration` is used.
     */
    constructor(configuration?: IFrameworkConfiguration) {

        this._configuration = configuration ?? {}

        if (!this._configuration.backBufferSize) {
            this._configuration.backBufferSize = vec2.fromValues(800, 600);
        }

        // Without a canvas, CanvasManager creates one and appends it to document.body.
        if (!this._configuration.canvas) {
            console.warn("Canvas not provided. Creating canvas and appending it to document.body.")
        }
        this._configuration.backBufferSize = this._configuration.backBufferSize ?? vec2.fromValues(800, 600);

        this.canvasManager = new CanvasManager(this._configuration.canvas ?? null);

        // Services are created here and get their dependencies through their constructors.
        this._rendererConfiguration = {
            backBufferSize: this._configuration.backBufferSize,
            textureFiltering: this._configuration.textureFiltering ?? TextureSamplerFilteringPreset.BILINEAR,
            alpha: this._configuration.alpha ?? false,
            powerPreference: this._configuration.powerPreference ?? PowerPreferenceType.DEFAULT,
            outputColorSpace: this._configuration.outputColorSpace ?? OutputColorSpace.NONE
        };


        // The renderer, texture, pipeline, shader and buffer services depend on the backend.
        let backend = this._configuration.gpuBackend ?? GpuBackend.WEB_GL;
        if (backend === GpuBackend.DEFAULT) {
            backend = GpuBackend.WEB_GL;
        }
        this._setupBackendServices(backend);

        this._geometryBuilder = new GeometryBuilder();
        this._meshFactory = new MeshFactory(this);
        this.materialFactory = new MaterialFactory(this);
        this.lightsFactory = new WebGlLightsFactory(this);

        this.spriteBatch = new SpriteBatch(this, {});
        this.cameraFactory = new CameraFactory(this);
        this.timeManager = new TimeManager();
        this.input = new InputManager(this);
        this.imageProcessor = new CpuImageProcessor();
        this.imageLoader = new ImageLoader(this);

        if (this._configuration.useKtx2) {
            this.ktx2Factory = new Ktx2Factory();
        }
    }

    /** @inheritdoc */
    public get state(): State {
        return this._state;
    }

    /** @inheritdoc */
    public readonly dispatcher: IDispatcher = new Dispatcher();

    /** @inheritDoc */
    public readonly imageLoader: IImageLoader;


    /** @inheritDoc */
    public readonly imageProcessor: IImageProcessor;

    /** @inheritDoc */
    public get renderer(): IRenderer {
        return this._renderer;
    }

    /**
     * Creates the backend-specific services for the given backend.
     * @param backend WEB_GL or WEB_GPU.
     */
    private _setupBackendServices(backend: GpuBackend): void {
        const deviceDescriptor = {
            samplerFilteringPreset: this._rendererConfiguration.textureFiltering,
            alpha: this._rendererConfiguration.alpha,
            powerPreference: this._rendererConfiguration.powerPreference,
        };
        if (backend === GpuBackend.WEB_GPU) {
            const graphicsDevice = new WebGpuGraphicsDevice(this.canvasManager, deviceDescriptor);
            this._graphicsDevice = graphicsDevice;
            this._renderer = new WebGpuRenderer(this, this._rendererConfiguration, graphicsDevice);
            this._textureFactory = new WebGpuTextureFactory(this);
            this.renderPipelineFactory = new WebGpuRenderPipelineFactory(this);
            this._contentManager = new ContentManager(this, new WebGpuShaderModuleLoader(this));
            this._buffersFactory = new WebGpuBuffersFactory(this);
            this.computePipelineFactory = new WebGpuComputePipelineFactory(this);
            this._computeContext = new WebGpuComputeContext(this);
        } else {
            this._graphicsDevice = new WebGlGraphicsDevice(this.canvasManager, deviceDescriptor);
            this._renderer = new WebGlRenderer(this, this._rendererConfiguration, this._graphicsDevice);
            this._textureFactory = new WebGlTextureFactory(this);
            this.renderPipelineFactory = new WebGlRenderPipelineFactory(this);
            this._contentManager = new ContentManager(this, new WebGlShaderModuleLoader(this));
            this._buffersFactory = new WebGlBuffersFactory(this);
            this._computeContext = null;
        }
    }

    /** @inheritDoc */
    public readonly spriteBatch: ISpriteBatch;

    /** @inheritDoc */
    public cameraFactory: ICameraFactory;

    /** @inheritDoc */
    public ktx2Factory?: Ktx2Factory;

    /** @inheritDoc */
    public addOnInitializedListener(event: () => void): void {
        this._onInitializeListeners.push(event);
    }

    /** @inheritDoc */
    public removeOnInitializedListener(event: () => void): void {
        Framework._removeListener(this._onInitializeListeners, event);
    }

    /** @inheritdoc */
    public addOnLoadContentListener(event: () => void): void {
        this._onLoadContentListeners.push(event);
    }

    /** @inheritdoc */
    public removeOnLoadContentListener(event: () => void): void {
        Framework._removeListener(this._onLoadContentListeners, event);
    }

    /** @inheritdoc */
    public addOnUpdateListener(event: (gameTime: GameTime) => void): void {
        this._onUpdateListeners.push(event);
    }

    /** @inheritdoc */
    public removeOnUpdateListener(event: (gameTime: GameTime) => void): void {
        Framework._removeListener(this._onUpdateListeners, event);
    }

    /** @inheritdoc */
    public addOnRenderListener(event: () => void): void {
        this._onRenderListeners.push(event);
    }

    /** @inheritdoc */
    public removeOnRenderListener(event: () => void): void {
        Framework._removeListener(this._onRenderListeners, event);
    }

    /**
     * @ai-generated
     * @inheritdoc
     */
    public addOnFrameEndListener(event: () => void): void {
        this._onFrameEndListeners.push(event);
    }

    /**
     * @ai-generated
     * @inheritdoc
     */
    public removeOnFrameEndListener(event: () => void): void {
        Framework._removeListener(this._onFrameEndListeners, event);
    }

    /**
     * Removes a listener if it is registered. An unknown listener is ignored,
     * instead of `splice(-1, 1)` removing the last registered one.
     */
    private static _removeListener<T>(listeners: T[], listener: T): void {
        const index = listeners.indexOf(listener);
        if (index >= 0) {
            listeners.splice(index, 1);
        }
    }

    /**
     * The graphics device.
     * @inheritdoc
     */
    public get graphicsDevice(): IGraphicsDevice {
        return this._graphicsDevice;
    }

    /**
     * The compute context. null on WebGL (compute not supported).
     * @inheritdoc
     */
    public get computeContext(): IComputeContext | null {
        return this._computeContext;
    }

    /** @inheritdoc */
    public renderPipelineFactory: IRenderPipelineFactory = null!;

    /** @inheritdoc */
    public computePipelineFactory?: IComputePipelineFactory;

    /** @inheritdoc */
    get geometryBuilder(): IGeometryBuilder {
        return this._geometryBuilder;
    }

    /** @inheritdoc */
    public readonly canvasManager: ICanvasManager;

    /** @inheritdoc */
    public get textureFactory(): ITextureFactory {
        return this._textureFactory;
    }

    /** @inheritdoc */
    public get bufferFactory(): IBufferFactory {
        return this._buffersFactory;
    }

    /** @inheritdoc */
    public get content(): IContentManager {
        return this._contentManager;
    }

    /** @inheritdoc */
    public get meshFactory(): IMeshFactory {
        return this._meshFactory;
    }

    /** @inheritDoc */
    public readonly objLoader: ObjLoader = new ObjLoader(this);

    /** @inheritDoc */
    public readonly materialFactory: IMaterialFactory;

    /** @inheritDoc */
    public readonly lightsFactory: LightsFactory;

    /** @inheritDoc */
    public readonly timeManager: ITimeManager;

    /** @inheritDoc */
    public readonly input: IInputManager;


    /** @inheritDoc */
    public async initializeAsync(): Promise<void> {

        await this._graphicsDevice.initializeAsync();

        // dispose() ran while the device was initializing; do not start the loop on a disposed framework.
        if (this._disposed) {
            return;
        }

        this._computeContext?.initialize();
        await this.renderer.initializeAsync();

        // dispose() ran while the renderer was initializing; do not start the loop on a disposed framework.
        if (this._disposed) {
            return;
        }

        if (this.ktx2Factory) {
            await this.ktx2Factory.initializeAsync();

            // dispose() ran while the KTX2 factory was initializing; do not start the loop on a disposed framework.
            if (this._disposed) {
                return;
            }
        }

        this._initializeCore();
    }

    private _initializeCore(): void {
        this.spriteBatch.initialize();
        this.input.initialize();

        this.timeManager.prepareStart();

        // Initialize callbacks.
        for (const listener of this._onInitializeListeners) {
            listener();
        }

        // Load content events.
        for (const listener of this._onLoadContentListeners) {
            listener();
        }

        this.renderer.afterInitialize();

        this._state = State.INITIALIZED;

        this.canvasManager.addUpdateListener(() => {

            if (this._state != State.INITIALIZED) {
                return;
            }

            // Update logic here
            this.timeManager.frameStart();
            this.graphicsDevice.frameStart();
            this.dispatcher.currentFrame = this.timeManager.currentFrame;
            this.input.update();

            const computeContext = this._computeContext;
            if (computeContext) {
                computeContext.beginComputePass();
            }

            this.dispatcher.runUpdateActions(this.timeManager.time);

            for (const listener of this._onUpdateListeners) {
                listener(this.timeManager.time);
            }

            this.input.afterUpdate();

            if (computeContext) {
                computeContext.endComputePass();
            }
        });
        this.canvasManager.addRenderListener(() => {

            if (this._state != State.INITIALIZED) {
                return;
            }

            this.renderer.beginRenderPass();

            // Invoke render listeners.
            for (const listener of this._onRenderListeners) {
                listener();
            }

            for (const listener of this._onFrameEndListeners) {
                listener();
            }
            this.renderer.endRenderPass();
            const computeContext = this._computeContext;
            if (computeContext) {
                computeContext.frameEnd();
            }
            this.graphicsDevice.frameEnd();
        });
        this.canvasManager.runEventLoop();
    }

    /** @inheritDoc */
    public dispose(): void {
        if (this._disposed) {
            return;
        }

        this._state = State.DISPOSED;

        this.canvasManager.stopEventLoop();
        this._disposed = true;

        this.canvasManager.dispose();
        (this.input as Partial<IDisposable>).dispose?.();

        this._onLoadContentListeners.length = 0;
        this._onInitializeListeners.length = 0;
        this._onUpdateListeners.length = 0;
        this._onRenderListeners.length = 0;
        this._onFrameEndListeners.length = 0;

        if (this.spriteBatch.state === State.INITIALIZED) {
            this.spriteBatch.dispose();
        }

        // Texture factory before the device.
        this._textureFactory.dispose();
        (this._contentManager as Partial<IDisposable>).dispose?.();
        this._computeContext?.dispose();
        this._renderer?.dispose();
        // Device last.
        this.graphicsDevice.dispose();
    }

    /** @inheritDoc */
    public createSpriteBatch(descriptor: ISpriteBatchDescriptor): ISpriteBatch {
        const spriteBatch = new SpriteBatch(this, descriptor);
        spriteBatch.initialize();
        return spriteBatch;
    }
}
