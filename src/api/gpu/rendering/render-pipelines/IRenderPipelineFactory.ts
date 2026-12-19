import type { ITexture2D } from "../../texture/ITexture2D.ts";
import type { IMainRenderTargetRenderPipeline } from "./IMainRenderTargetRenderPipeline.ts";
import type { IUniformBuffer } from "../../buffers/IUniformBuffer.ts";
import type { ISpriteRenderPipeline } from "./sprite/ISpriteRenderPipeline.ts";
import type { ISingleChannelSpriteRenderPipeline } from "./sprite/ISingleChannelSpriteRenderPipeline.ts";
import type { ITwoChannelSpriteRenderPipeline } from "./sprite/ITwoChannelSpriteRenderPipeline.ts";
import type { ISkyboxRenderPipeline } from "./ISkyboxRenderPipeline.ts";
import type { IInspectTextureMipsRenderPipeline } from "./inspect/IInspectTextureMipsRenderPipeline.ts";
import type { IUnlitRenderPipeline } from "./IUnlitRenderPipeline.ts";
import type { IPrimitiveState } from "../primitive/IPrimitiveState.ts";
import type { IForwardBlinnPhongRenderPipeline } from "./IForwardBlinnPhongRenderPipeline.ts";
import type {IInspectTextureArrayRenderPipeline} from "./inspect/IInspectTextureArrayRenderPipeline.ts";
import type {IUnlitTextureArrayRenderPipeline} from "./IUnlitTextureArrayRenderPipeline.ts";
import type {IUnlitCubeRenderPipeline} from "./IUnlitCubeRenderPipeline.ts";

/** The descriptor for the forward Blinn-Phong render pipeline. */
export interface ForwardBlinnPhongRenderPipelineDescriptor {

    /** The projection view buffer, e.g. `camera.projectionViewBuffer`. */
    projectionViewBuffer: IUniformBuffer;

    /** The world buffer. */
    modelBuffer: IUniformBuffer;

    /** The camera position buffer, e.g. `camera.positionBuffer`: std140 `vec3` world-space eye. */
    cameraPositionBuffer: IUniformBuffer;

    /** The material buffer (ambient and diffuse color). */
    materialBuffer: IUniformBuffer;

    /**
     * The lights buffer, e.g. `lightsBuffer.buffer`.
     * Optional: it can be set later through `pipeline.lightsBuffer`.
     */
    lightsBuffer?: IUniformBuffer;

    /** Directional light slots to compile the shader with; must match the lights buffer. Defaults to `DEFAULT_DIRECTIONAL_LIGHTS_COUNT`. */
    maxDirectionalLights?: number;

    /** Point light slots to compile the shader with; must match the lights buffer. Defaults to `DEFAULT_POINT_LIGHTS_COUNT`. */
    maxPointLights?: number;

    /** The primitive state. */
    primitiveState?: IPrimitiveState;
}

/**
 * The pipeline factory.
 */
export interface IRenderPipelineFactory {

    /**
     * Creates the main render target pipeline.
     * @param mainFrameBuffer - The texture acting as a main frame buffer.
     * @returns The main render target render pipeline.
     */
    createMainFrameBufferPipeline(mainFrameBuffer: ITexture2D): IMainRenderTargetRenderPipeline;

    /**
     * Creates the sprite render pipeline.
     * @param projectionViewBuffer - The projection view buffer.
     * @returns The sprite render pipeline.
     */
    createSpriteRenderPipeline(projectionViewBuffer: IUniformBuffer): ISpriteRenderPipeline;

    /**
     * Creates the single channel sprite render pipeline. The red channel is shown as grayscale.
     * @param projectionViewBuffer - The projection view buffer.
     * @returns The single channel sprite render pipeline.
     * @ai-generated
     */
    createSingleChannelSpriteRenderPipeline(projectionViewBuffer: IUniformBuffer): ISingleChannelSpriteRenderPipeline;

    /**
     * Creates the two channel sprite render pipeline. The red and green channels are shown, blue is 0.
     * @param projectionViewBuffer - The projection view buffer.
     * @returns The two channel sprite render pipeline.
     * @ai-generated
     */
    createTwoChannelSpriteRenderPipeline(projectionViewBuffer: IUniformBuffer): ITwoChannelSpriteRenderPipeline;

    /**
     * Creates the skybox render pipeline.
     * @param projectionBuffer - The projection buffer (std140 `mat4`), e.g. `camera.projectionBuffer`.
     * @param viewBuffer - The view buffer (std140 `mat4`), e.g. `camera.viewBuffer`. Translation is stripped in the shader.
     * @returns The skybox render pipeline.
     */
    createSkyboxRenderPipeline(projectionBuffer: IUniformBuffer, viewBuffer: IUniformBuffer): ISkyboxRenderPipeline;

    /**
     * Creates the inspect texture mip level pipeline.
     * @param projectionViewBuffer - The projection view buffer.
     * @param modelBuffer - The world buffer.
     * @param fragmentDataBuffer - The fragment data buffer: one std140 float `[mipLevel]`, the mip level to sample.
     * @returns The initialized inspect texture mips render pipeline (WebGL2 and WebGPU).
     */
    createInspectTextureMipsRenderPipeline(projectionViewBuffer: IUniformBuffer, modelBuffer: IUniformBuffer, fragmentDataBuffer: IUniformBuffer): IInspectTextureMipsRenderPipeline;

    /**
     * Creates the inspect texture array pipeline.
     * @param projectionViewBuffer - The projection view buffer.
     * @param modelBuffer - The world buffer.
     * @param fragmentDataBuffer - The fragment data buffer: std140 floats `[inspectLod, layer, mipLevel, padding]`.
     * @returns The initialized inspect texture array render pipeline (WebGL2 and WebGPU).
     */
    createInspectTextureArrayRenderPipeline(projectionViewBuffer: IUniformBuffer, modelBuffer: IUniformBuffer, fragmentDataBuffer: IUniformBuffer): IInspectTextureArrayRenderPipeline;

    /**
     * Creates the unlit render pipeline.
     * @param projectionViewBuffer - The projection view buffer.
     * @param modelBuffer - The world buffer.
     * @param materialBuffer - The material buffer.
     * @param primitiveState - The primitive state.
     * @returns The unlit render pipeline.
     */
    createUnlitRenderPipeline(projectionViewBuffer: IUniformBuffer,
                              modelBuffer: IUniformBuffer,
                              materialBuffer: IUniformBuffer,
                              primitiveState?: IPrimitiveState
                              ): IUnlitRenderPipeline;

    /**
     * Creates the unlit render pipeline for a 2D texture array. Works on WebGL2 and WebGPU.
     * @param projectionViewBuffer - The projection view buffer (std140 `mat4`).
     * @param modelBuffer - The model buffer (std140 `mat4`). Required.
     * @param materialBuffer - The material buffer: std140 floats `[r, g, b, a, layer, padding, padding, padding]`.
     * @param primitiveState - The primitive state. By default, the graphics device's default primitive state.
     * @returns The initialized unlit texture array render pipeline.
     * @throws Error when `modelBuffer` is missing.
     */
    createUnlitTextureArrayRenderPipeline(projectionViewBuffer: IUniformBuffer,
                                          modelBuffer: IUniformBuffer,
                                          materialBuffer: IUniformBuffer,
                                          primitiveState?: IPrimitiveState
                                          ): IUnlitTextureArrayRenderPipeline;

    /**
     * Creates the unlit cube render pipeline. Works on WebGL2 and WebGPU.
     * @param projectionViewBuffer - The projection view buffer (std140 `mat4`).
     * @param modelBuffer - The model buffer (std140 `mat4`). Required.
     * @param materialBuffer - The material buffer: std140 `vec4` diffuse colour.
     * @param primitiveState - The primitive state. By default, the graphics device's default primitive state.
     * @returns The initialized unlit cube render pipeline.
     * @throws Error when `modelBuffer` is missing.
     * @ai-generated
     */
    createUnlitCubeRenderPipeline(projectionViewBuffer: IUniformBuffer,
                                  modelBuffer: IUniformBuffer,
                                  materialBuffer: IUniformBuffer,
                                  primitiveState?: IPrimitiveState
                                  ): IUnlitCubeRenderPipeline;

    /**
     * Creates the forward Blinn-Phong render pipeline.
     * @param descriptor - The buffers and primitive state for the pipeline.
     * @returns The forward Blinn-Phong render pipeline.
     */
    createForwardBlinnPhongRenderPipeline(descriptor: ForwardBlinnPhongRenderPipelineDescriptor): IForwardBlinnPhongRenderPipeline;

}
