import {WebGpuConverter} from "../utilities/WebGpuConverter.ts";
import { vec2 } from "gl-matrix";
import { type ISwapChain, type ISwapChainDescriptor, OutputColorSpace, TextureFormat } from "../../api";
import type { WebGpuGraphicsDevice } from "../WebGpuGraphicsDevice.ts";
import { WebGpuUtilities } from "../utilities/WebGpuUtilities.ts";

/**
 * The WebGPU swap chain, backed by the canvas' `webgpu` context.
 *
 * The canvas is configured as `rgba8unorm` instead of `navigator.gpu.getPreferredCanvasFormat()` (often `bgra8unorm`),
 * because the framework's {@link TextureFormat} has no BGRA format.
 *
 * The canvas is configured with `rgba8unorm-srgb` as an extra view format. With {@link OutputColorSpace.SRGB} the main render
 * target pipeline draws through that sRGB view, so the hardware encodes the linear values it writes; the shader does not encode.
 * Otherwise it draws through the `rgba8unorm` view and values are presented as written.
 * @internal
 */
export class WebGpuSwapChain implements ISwapChain {

    private readonly _graphicsDevice: WebGpuGraphicsDevice;
    private _context: GPUCanvasContext;
    private _device: GPUDevice;
    private readonly _backBufferSize: vec2;
    private _currentView: GPUTextureView | null = null;
    private _outputColorSpace: OutputColorSpace;

    /**
     * The constructor.
     * @param graphicsDevice The graphics device.
     * @param descriptor The swap chain descriptor. WebGPU canvases always present with FIFO; `desiredOutputColorSpace` is the initial {@link outputColorSpace}.
     */
    public constructor(graphicsDevice: WebGpuGraphicsDevice, descriptor: ISwapChainDescriptor) {
        this._graphicsDevice = graphicsDevice;
        const canvas = graphicsDevice.canvasManager.canvas;
        this._context = graphicsDevice.context;
        this._device = graphicsDevice.device;
        this._backBufferSize = vec2.fromValues(canvas.width, canvas.height);
        this._outputColorSpace = descriptor.desiredOutputColorSpace ?? OutputColorSpace.NONE;
        this._configure();
    }

    private _configure(): void {

        WebGpuUtilities.context.configure(
            this._context,
            this._device,
            TextureFormat.RGBA8_UNORM,
            [TextureFormat.RGBA8_UNORM_SRGB],
            this._graphicsDevice.alpha ? "premultiplied" : "opaque");
    }

    /**
     * The output color space. With {@link OutputColorSpace.SRGB}, {@link currentTextureView} is the sRGB view and the
     * hardware encodes on write. The main render target pipeline must be created after it is set.
     * @ai-generated
     */
    public get outputColorSpace(): OutputColorSpace {
        return this._outputColorSpace;
    }

    public set outputColorSpace(value: OutputColorSpace) {
        if (value == this._outputColorSpace) {
            return;
        }
        this._outputColorSpace = value;
        this._currentView = null;
    }

    /**
     * The format of the canvas texture views: {@link TextureFormat.RGBA8_UNORM_SRGB} for {@link OutputColorSpace.SRGB},
     * {@link TextureFormat.RGBA8_UNORM} otherwise.
     */
    public get textureFormat(): TextureFormat {
        return this._outputColorSpace == OutputColorSpace.SRGB ? TextureFormat.RGBA8_UNORM_SRGB : TextureFormat.RGBA8_UNORM;
    }

    /** @inheritDoc */
    public get backBufferSize(): vec2 {
        return this._backBufferSize;
    }

    /**
     * The view of the current canvas texture. Acquired once per frame and released on {@link present}.
     */
    public get currentTextureView(): GPUTextureView {
        if (!this._currentView) {
            this._currentView = this._context.getCurrentTexture().createView({format: WebGpuConverter.convertTextureFormat(this.textureFormat)});
        }
        return this._currentView;
    }

    /** @inheritDoc */
    public resize(size: vec2): void {
        if (size[0] <= 0 || size[1] <= 0) {
            return;
        }
        this._currentView = null;
        this._backBufferSize[0] = size[0];
        this._backBufferSize[1] = size[1];
    }

    /** @inheritDoc */
    public present(): void {
        // The browser presents the canvas texture after the task; the next frame needs a fresh texture.
        this._currentView = null;
    }

    /** @inheritDoc */
    public dispose(): void {
        this._currentView = null;
        this._context.unconfigure();
    }
}
