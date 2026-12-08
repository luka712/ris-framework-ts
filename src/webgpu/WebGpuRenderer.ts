import { ARenderer } from "../core/rendering/ARenderer.ts";
import { type IFramework, type IGraphicsDevice, type IRenderPass, type IRenderPassDescriptor, type IRendererConfiguration } from "../api/index.ts";
import type { WebGpuGraphicsDevice } from "./WebGpuGraphicsDevice.ts";
import { WebGpuRenderPass } from "./render-pass/WebGpuRenderPass.ts";
import type { WebGpuSwapChain } from "./swap-chain/WebGpuSwapChain.ts";

/**
 * The WebGPU renderer.
 * The framework creates the {@link IGraphicsDevice} and initializes it before {@link initializeAsync}.
 * @internal
 */
export class WebGpuRenderer extends ARenderer {

    /**
     * The constructor.
     * @param framework The framework.
     * @param renderConfiguration The renderer configuration.
     * @param graphicsDevice The graphics device.
     */
    public constructor(framework: IFramework, renderConfiguration: IRendererConfiguration, graphicsDevice: IGraphicsDevice) {
        super(framework, renderConfiguration, graphicsDevice);
    }

    /**
     * Gives the swap chain the output color space, so the blit draws through the matching canvas view.
     * @ai-generated
     */
    protected override _applyOutputColorSpaceToSwapChain(): void {
        (this._swapChain as WebGpuSwapChain).outputColorSpace = this._outputColorSpace;
    }

    /** @inheritdoc */
    public createRenderPass(descriptor: IRenderPassDescriptor): IRenderPass {
        const desc = descriptor ? { ...descriptor } : {};
        return new WebGpuRenderPass(this.graphicsDevice as WebGpuGraphicsDevice, desc);
    }
}
