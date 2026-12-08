import type { ICubeTexture } from "../../texture/ICubeTexture.ts";
import type { ISampler } from "../../sampler/ISampler.ts";
import type { IRenderPipeline } from "./IRenderPipeline.ts";
import type { IUniformBuffer } from "../../buffers/IUniformBuffer.ts";

/**
 * The unlit cube render pipeline. Same layout as {@link IUnlitRenderPipeline}, but the diffuse texture is a cube texture.
 * @public
 */
export interface IUnlitCubeRenderPipeline extends IRenderPipeline {

    /** The diffuse cube texture. */
    diffuseTexture: ICubeTexture;

    /** The texture sampler. */
    diffuseTextureSampler?: ISampler;

    /** The projection view uniform buffer (a single matrix). */
    projectionViewBuffer: IUniformBuffer;

    /** The model matrix uniform buffer (a single matrix). */
    modelBuffer: IUniformBuffer;

    /**
     * The material buffer.
     * - vec4 diffuseColor
     */
    materialBuffer: IUniformBuffer;
}
