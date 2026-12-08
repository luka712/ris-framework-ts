import { describe, expect, it, vi } from "vitest";
import { Framework } from "../src/Framework.ts";
import { type IFrameworkConfiguration, OutputColorSpace, TextureFormat } from "../src/api/index.ts";
import { WebGlSwapChain } from "../src/webgl/swap-chain/WebGlSwapChain.ts";
import { WebGpuSwapChain } from "../src/webgpu/swap-chain/WebGpuSwapChain.ts";

function createFramework(outputColorSpace?: OutputColorSpace) {
    const canvas = { addEventListener: vi.fn(), style: {}, width: 800, height: 600 } as unknown as HTMLCanvasElement;
    const config: IFrameworkConfiguration = { canvas, outputColorSpace };
    return new Framework(config);
}

describe("renderer.outputColorSpace", () => {
    it("defaults to NONE", () => {
        const framework = createFramework();
        expect(framework.renderer.outputColorSpace).toBe(OutputColorSpace.NONE);
        expect(framework.renderer.preferredTextureFormat).toBe(TextureFormat.RGBA8_UNORM);
    });

    it("starts from the configuration and preferredTextureFormat follows a switch", () => {
        const framework = createFramework(OutputColorSpace.NONE);
        expect(framework.renderer.outputColorSpace).toBe(OutputColorSpace.NONE);
        expect(framework.renderer.preferredTextureFormat).toBe(TextureFormat.RGBA8_UNORM);

        framework.renderer.outputColorSpace = OutputColorSpace.SRGB;
        expect(framework.renderer.preferredTextureFormat).toBe(TextureFormat.RGBA8_UNORM_SRGB);

        framework.renderer.outputColorSpace = OutputColorSpace.NONE;
        expect(framework.renderer.preferredTextureFormat).toBe(TextureFormat.RGBA8_UNORM);
    });
});

describe("WebGlSwapChain", () => {
    it("always reports RGBA8_UNORM", () => {
        const canvas = { addEventListener: vi.fn(), width: 1, height: 1 } as unknown as HTMLCanvasElement;
        expect(new WebGlSwapChain(canvas, {} as never).textureFormat).toBe(TextureFormat.RGBA8_UNORM);
    });
});

describe("renderer.outputColorSpace setter", () => {
    const setup = (initial: OutputColorSpace) => {
        const framework = createFramework(initial);
        const target = { queueDispose: vi.fn(), defaultTextureView: {} };
        const allCreateEmpty = vi.fn((..._args: unknown[]) => target);
        // Only the main render target calls (the depth buffer is created with the same factory method).
        const createEmpty = { mock: { get calls() { return allCreateEmpty.mock.calls.filter(c => c[4] === "Renderer_MainRenderTarget"); } } };
        const pipeline = { outputColorSpace: OutputColorSpace.NONE, dispose: vi.fn() };
        const createMainFrameBufferPipeline = vi.fn(() => pipeline);
        const renderer = framework.renderer as unknown as {
            outputColorSpace: OutputColorSpace;
            _framework: unknown;
            _mainRenderTarget: unknown;
            _mainRenderTargetPipeline: unknown;
            _depthStencilBuffer: unknown;
            _graphicsDevice: unknown;
            _handleResizing(): void;
            createRenderPass: unknown;
        };
        renderer._framework = {
            textureFactory: { createEmpty: allCreateEmpty },
            renderPipelineFactory: { createMainFrameBufferPipeline },
        };
        renderer._graphicsDevice = { features: { supportsTextureView: false } };
        renderer.createRenderPass = vi.fn(() => ({ dispose: vi.fn() }));
        return { renderer, createEmpty, pipeline, createMainFrameBufferPipeline };
    };

    it("creates an RGBA8_UNORM_SRGB main render target and tells the pipeline for SRGB output", () => {
        const { renderer, createEmpty, pipeline } = setup(OutputColorSpace.SRGB);
        renderer._handleResizing();
        expect(createEmpty.mock.calls).toHaveLength(0);

        (renderer as unknown as { _setupMainRenderPass(): void })._setupMainRenderPass();
        expect(createEmpty.mock.calls[0][3]).toBe(TextureFormat.RGBA8_UNORM_SRGB);
        expect(pipeline.outputColorSpace).toBe(OutputColorSpace.SRGB);
    });

    it("keeps RGBA8_UNORM for NONE output", () => {
        const { renderer, createEmpty } = setup(OutputColorSpace.NONE);
        (renderer as unknown as { _setupMainRenderPass(): void })._setupMainRenderPass();
        expect(createEmpty.mock.calls[0][3]).toBe(TextureFormat.RGBA8_UNORM);
    });

    it("recreates the main render target and pipeline at the next resize check after a switch, once", () => {
        const { renderer, createEmpty, createMainFrameBufferPipeline } = setup(OutputColorSpace.NONE);
        (renderer as unknown as { _setupMainRenderPass(): void })._setupMainRenderPass();
        expect(createEmpty.mock.calls).toHaveLength(1);

        renderer.outputColorSpace = OutputColorSpace.SRGB;
        renderer.outputColorSpace = OutputColorSpace.SRGB;
        renderer._handleResizing();
        expect(createEmpty.mock.calls).toHaveLength(2);
        expect(createEmpty.mock.calls[1][3]).toBe(TextureFormat.RGBA8_UNORM_SRGB);
        expect(createMainFrameBufferPipeline).toHaveBeenCalledTimes(2);

        renderer._handleResizing();
        expect(createEmpty.mock.calls).toHaveLength(2);
    });
});

describe("WebGpuSwapChain", () => {
    const create = (desiredOutputColorSpace?: OutputColorSpace) => {
        const createView = vi.fn((_descriptor: { format: string }) => ({}));
        const context = { configure: vi.fn(), getCurrentTexture: vi.fn(() => ({ createView })), unconfigure: vi.fn() };
        const graphicsDevice = { canvasManager: { canvas: { width: 4, height: 4 } }, context, device: {}, alpha: false };
        const swapChain = new WebGpuSwapChain(graphicsDevice as never, { desiredOutputColorSpace });
        return { swapChain, context, createView };
    };

    it("configures rgba8unorm with the sRGB view format", () => {
        const { context } = create();
        const configuration = context.configure.mock.calls[0][0];
        expect(configuration.format).toBe("rgba8unorm");
        expect(configuration.viewFormats).toEqual(["rgba8unorm-srgb"]);
    });

    it("draws through the sRGB view for SRGB output and the linear view otherwise", () => {
        const { swapChain, createView } = create(OutputColorSpace.SRGB);
        expect(swapChain.textureFormat).toBe(TextureFormat.RGBA8_UNORM_SRGB);
        swapChain.currentTextureView;
        expect(createView).toHaveBeenLastCalledWith({ format: "rgba8unorm-srgb" });

        swapChain.outputColorSpace = OutputColorSpace.NONE;
        expect(swapChain.textureFormat).toBe(TextureFormat.RGBA8_UNORM);
        swapChain.currentTextureView;
        expect(createView).toHaveBeenLastCalledWith({ format: "rgba8unorm" });
    });
});
