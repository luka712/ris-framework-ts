import type {IUniformBuffer} from "../../../buffers/IUniformBuffer.ts";
import type {ITexture2D} from "../../../texture/ITexture2D.ts";
import type {ISampler} from "../../../sampler/ISampler.ts";
import type {IRenderPipeline} from "../IRenderPipeline.ts";

/**
 * The pipeline for sprite rendering, where only a single channel is used.
 * This is used for rendering sprites with a single channel, such as grayscale images.
 */
export interface ISingleChannelSpriteRenderPipeline extends IRenderPipeline {

    /** The sprite texture. */
    spriteTexture: ITexture2D;

    /** The sampler. */
    textureSampler?: ISampler;

    /** The projection view uniform buffer. */
    projectionViewBuffer: IUniformBuffer;
}
