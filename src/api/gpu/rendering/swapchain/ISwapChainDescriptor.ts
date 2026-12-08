import { OutputColorSpace } from "../enums.ts";
import { SurfacePresentMode } from "./SurfacePresentMode.ts";

/**
 * The description of a swap chain, which is used to create a swap chain for the graphics device.
 */
export interface ISwapChainDescriptor {

    /**
     * The width of the back buffer.
     * By default, 0.
     */
    width?: number;

    /**
     * The height of the back buffer.
     * By default, 0.
     */
    height?: number;

    /**
     * The presentation mode of the swap chain.
     * This determines how the swap chain presents the back buffer to the screen.
     * By default, `SurfacePresentMode.FIFO`.
     */
    desiredPresentationMode?: SurfacePresentMode;

    /**
     * The desired output color space.
     * The WebGL swap chain ignores this: the default framebuffer is never sRGB, so the main render target pipeline's shader encodes.
     * The WebGPU swap chain starts with it and renders through the sRGB view of the canvas texture for {@link OutputColorSpace.SRGB}.
     * By default, `OutputColorSpace.NONE`: no color management, values are written to the screen as-is.
     */
    desiredOutputColorSpace?: OutputColorSpace;
}
