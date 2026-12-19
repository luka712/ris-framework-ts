import type {ISpriteRenderPipeline} from "../gpu/rendering/render-pipelines/sprite/ISpriteRenderPipeline.ts";
import type {ISampler} from "../gpu/sampler/ISampler.ts";
import type {IUniformBuffer} from "../gpu/buffers/IUniformBuffer.ts";

/** The sprite batch descriptor. */
export interface ISpriteBatchDescriptor {

    /**
     * The function to create the sprite pipeline.
     * If not set, a default constructor method is used.
     */
    createPipeline?: () => ISpriteRenderPipeline;

    /** The sampler to use for the sprite batch. Overrides the pipeline's sampler. */
    sampler?: ISampler;

    /** The 4x4 projection-view matrix buffer. Optional. */
    projectionViewBuffer?: IUniformBuffer;
}
