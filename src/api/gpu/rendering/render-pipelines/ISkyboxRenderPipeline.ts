import type {IRenderPipeline} from "./IRenderPipeline.ts";
import type {ICubeTexture} from "../../texture/ICubeTexture.ts";
import type {ISampler} from "../../sampler/ISampler.ts";
import type {IUniformBuffer} from "../../buffers/IUniformBuffer.ts";

/** The skybox render pipeline. */
export interface ISkyboxRenderPipeline extends IRenderPipeline {

    /** The skybox cube texture. */
    skyboxTexture: ICubeTexture;

    /** The sampler. */
    textureSampler?: ISampler;

    /** The projection uniform buffer (std140 `mat4`), e.g. `camera.projectionBuffer`. */
    projectionBuffer: IUniformBuffer;

    /** The view uniform buffer (std140 `mat4`), e.g. `camera.viewBuffer`. Translation is stripped in the shader. */
    viewBuffer: IUniformBuffer;
}
