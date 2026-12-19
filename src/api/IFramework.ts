import {GpuBackend} from "./gpu/GpuBackend.ts";
import type { ISpriteBatch } from "./sprites/ISpriteBatch.ts";
import type { ISpriteBatchDescriptor } from "./sprites/ISpriteBatchDescriptor.ts";
import type { IRenderer } from "./gpu/rendering/IRenderer.ts";
import type { IGraphicsDevice } from "./gpu/IGraphicsDevice.ts";
import type { IComputeContext } from "./gpu/compute/IComputeContext.ts";
import type { IRenderPipelineFactory } from "./gpu/rendering/render-pipelines/IRenderPipelineFactory.ts";
import type { IBufferFactory } from "./gpu/buffers/IBufferFactory.ts";
import type { IGeometryBuilder } from "./geometry/IGeometryBuilder.ts";
import type { ICameraFactory } from "./camera/ICameraFactory.ts";
import type { ITextureFactory } from "./gpu/texture/ITextureFactory.ts";
import type { ObjLoader } from "./loaders/ObjLoader.ts";
import type { IContentManager } from "./content/IContentManager.ts";
import type { IImageLoader } from "./loaders/IImageLoader.ts";
import type { IMeshFactory } from "./meshes/IMeshFactory.ts";
import type { IMaterialFactory } from "./material/IMaterialFactory.ts";
import type { LightsFactory } from "./lights/LightsFactory.ts";
import type { ITimeManager } from "./time/ITimeManager.ts";
import type { IInputManager } from "./input/IInputManager.ts";
import type { ICanvasManager } from "./canvas/ICanvasManager.ts";
import {GameTime} from "./time/GameTime.ts";
import type { IImageProcessor } from "./image/IImageProcessor.ts";
import type { IKtx2Factory } from "ris-ktx2";
import type { IDisposable } from "./core/IDisposable.ts";
import type {vec2} from "gl-matrix";
import type {TextureSamplerFilteringPreset} from "../core/rendering/enums.ts";
import type {PowerPreferenceType} from "./gpu/PowerPreference.ts";
import type {OutputColorSpace} from "./gpu/rendering/enums.ts";
import type { IComputePipelineFactory } from "./gpu/compute/pipelines/IComputePipelineFactory.ts";
import type { IDispatcher } from "./dispatcher/IDispatcher.ts";
import type { State } from "./data/State.ts";


/**
 * The configuration for the framework.
 * @public
 **/
export class IFrameworkConfiguration {

    /** If true, creates and makes the KTX2 factory available. */
    useKtx2?: boolean;

    /** The size of back buffer. By default, if not specified (800, 600). */
    backBufferSize?: vec2;

    /** The texture filtering to configure */
    textureFiltering?: TextureSamplerFilteringPreset;

    /**
     * The renderer's output color space. By default, {@link OutputColorSpace.NONE}: no color management, values are written to the screen as-is.
     * Use {@link OutputColorSpace.SRGB} to encode linear shader output to sRGB once at present. Material shaders never convert gamma in either mode.
     */
    outputColorSpace?: OutputColorSpace;

     /**
     * The HTMLCanvasElement to use for rendering.
     * If null, a new canvas will be created and added to the document body.
     */
    canvas?: HTMLCanvasElement;

    /** Should back buffer use alpha. */
    alpha?: boolean;

    /** The preference when it comes to selecting GPU device. Only makes sense to set on multi-GPU devices. */
    powerPreference ?: PowerPreferenceType;

    /**
     * The GPU backend. Defaults to WebGL.
     * WebGPU requires `Framework.initializeAsync()`. There is no fallback: when `navigator.gpu` is missing
     * or no device is available, initialization throws.
     */
    gpuBackend?: GpuBackend;
}

/** The framework: owns the GPU device, the factories and the frame loop. */
export interface IFramework extends IDisposable {

    /** The lifecycle state: created, initialized or disposed. */
    readonly state: State;

    /** Loads images from URLs. */
    readonly imageLoader: IImageLoader;

    /** The framework's own sprite batch. Use {@link createSpriteBatch} for one with its own settings. */
    readonly spriteBatch: ISpriteBatch;

    /** The renderer that owns the back buffer and the render pass. */
    readonly renderer: IRenderer;

    /** The graphics device for the selected GPU backend. */
    readonly graphicsDevice: IGraphicsDevice;

    /** The compute context. Null on WebGL, which has no compute shaders. */
    readonly computeContext: IComputeContext | null;

    /**
     * Creates render pipelines.
     * A pipeline holds everything needed to draw some geometry, so it works much like a material.
     */
    readonly renderPipelineFactory: IRenderPipelineFactory;

    /** Creates compute pipelines. Undefined on WebGL, which has no compute shaders. */
    readonly computePipelineFactory?: IComputePipelineFactory;

    /** Creates GPU buffers. */
    readonly bufferFactory: IBufferFactory;

    /** Builds geometry such as quads, cubes and spheres. */
    readonly geometryBuilder: IGeometryBuilder;

    /** Creates textures. */
    readonly textureFactory: ITextureFactory;

    /** Creates and transcodes KTX2 textures. Only set when KTX2 is enabled with `useKtx2` or loaded. */
    readonly ktx2Factory?: IKtx2Factory;

    /** Creates cameras. */
    readonly cameraFactory: ICameraFactory;

    /** Loads content such as shader modules and meshes. */
    readonly content: IContentManager;

    /** Creates meshes. */
    readonly meshFactory: IMeshFactory;

    /** Loads OBJ models: `objLoader.loadAsync(path, blinnPhongDescriptor | subMesh => material)`. */
    readonly objLoader: ObjLoader;

    /** Creates materials. */
    readonly materialFactory: IMaterialFactory;

    /** Creates lights. */
    readonly lightsFactory: LightsFactory;

    /** Tracks frame time and the frame count. */
    readonly timeManager: ITimeManager;

    /** Reads keyboard, mouse, gamepad and touch input. */
    readonly input: IInputManager;

    /** Runs the event loop on the canvas and reports its resizes. */
    readonly canvasManager: ICanvasManager;

    /** Resizes images and generates mipmaps. */
    readonly imageProcessor: IImageProcessor;

    /** Schedules actions to run in later frames. */
    readonly dispatcher: IDispatcher;

    /**
     * Adds a listener that runs once after the initialized listeners and before the frame loop starts.
     * Load content here.
     */
    addOnLoadContentListener(event: () => void): void;

    /** Removes a load content listener. */
    removeOnLoadContentListener(event: () => void): void;

    /** Adds a listener that runs once when the framework is initialized, before the load content listeners. */
    addOnInitializedListener(event: () => void): void;

    /** Removes an initialized listener. */
    removeOnInitializedListener(event: () => void): void;

    /** Adds a listener that runs every frame before rendering. Put game logic here. */
    addOnUpdateListener(event: (gameTime: GameTime) => void): void;

    /** Removes an update listener. */
    removeOnUpdateListener(event: (gameTime: GameTime) => void): void;

    /** Adds a listener that runs every frame inside the render pass. Draw here. */
    addOnRenderListener(event: () => void): void;

    /** Removes a render listener. */
    removeOnRenderListener(event: () => void): void;

    /** Adds a listener that runs every frame after the render listeners, before the render pass ends. */
    addOnFrameEndListener(event: () => void): void;

    /** Removes a frame end listener. */
    removeOnFrameEndListener(event: () => void): void;

    /** Initializes the framework and starts the frame loop. Required for WebGPU. */
    initializeAsync(): Promise<void>;

    /**
     * Creates and initializes a sprite batch. Dispose it when it's no longer needed.
     * @param descriptor The sprite batch settings, such as the sampler or a custom pipeline.
     */
    createSpriteBatch(descriptor: ISpriteBatchDescriptor): ISpriteBatch;
}
