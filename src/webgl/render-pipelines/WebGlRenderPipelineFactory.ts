import { WebGlMainRenderTargetRenderPipeline } from "./WebGlMainRenderTargetRenderPipeline.ts";
import { WebGlSpriteRenderPipeline } from "./sprite/WebGlSpriteRenderPipeline.ts";
import { WebGlSingleChannelSpriteRenderPipeline } from "./sprite/WebGlSingleChannelSpriteRenderPipeline.ts";
import { WebGlTwoChannelSpriteRenderPipeline } from "./sprite/WebGlTwoChannelSpriteRenderPipeline.ts";
import { WebGlSkyboxRenderPipeline } from "./WebGlSkyboxRenderPipeline.ts";
import type {
    IFramework,
    IInspectTextureMipsRenderPipeline,
    IMainRenderTargetRenderPipeline, IPrimitiveState, IRenderPipelineFactory,
    ISingleChannelSpriteRenderPipeline,
    ISkyboxRenderPipeline,
    ISpriteRenderPipeline, ITexture2D,
    ITwoChannelSpriteRenderPipeline,
    IUniformBuffer,
    IUnlitRenderPipeline,
    IUnlitTextureArrayRenderPipeline,
    IUnlitCubeRenderPipeline,
    IForwardBlinnPhongRenderPipeline,
    ForwardBlinnPhongRenderPipelineDescriptor,
} from "../../api";
import {WebGlInspectTextureMipsRenderPipeline} from "./inspect/WebGlInspectTextureMipsRenderPipeline.ts";
import {WebGlInspectTextureArrayRenderPipeline} from "./inspect/WebGlInspectTextureArrayRenderPipeline.ts";
import {WebGlUnlitRenderPipeline} from "./material/WebGlUnlitRenderPipeline.ts";
import {WebGlUnlitTextureArrayRenderPipeline} from "./material/WebGlUnlitTextureArrayRenderPipeline.ts";
import {WebGlUnlitCubeRenderPipeline} from "./material/WebGlUnlitCubeRenderPipeline.ts";
import {WebGlForwardBlinnPhongRenderPipeline} from "./material/WebGlBlinnPhongRenderPipeline.ts";
import type { IInspectTextureArrayRenderPipeline } from "../../api/gpu/rendering/render-pipelines/inspect/IInspectTextureArrayRenderPipeline.ts";

/**
 * A WebGL render pipeline factory.
 */
export class WebGlRenderPipelineFactory implements IRenderPipelineFactory {

    /**
     * The constructor for the WebGLRenderPipelineFactory class.
     * @param _framework The framework instance.
     */
    constructor(private readonly _framework: IFramework) {
    }


    /** @inheritDoc */
    public createUnlitRenderPipeline(projectionViewBuffer: IUniformBuffer,
                                     modelBuffer: IUniformBuffer,
                                     materialBuffer: IUniformBuffer,
                                     primitiveState?: IPrimitiveState
                                     ): IUnlitRenderPipeline {
        const pipeline = new WebGlUnlitRenderPipeline(this._framework,
            projectionViewBuffer, modelBuffer, materialBuffer, primitiveState
            );
        pipeline.initialize();
        return pipeline;
    }

    /** @inheritDoc */
    public createUnlitTextureArrayRenderPipeline(projectionViewBuffer: IUniformBuffer,
                                                 modelBuffer: IUniformBuffer,
                                                 materialBuffer: IUniformBuffer,
                                                 primitiveState?: IPrimitiveState
                                                 ): IUnlitTextureArrayRenderPipeline {
        const pipeline = new WebGlUnlitTextureArrayRenderPipeline(this._framework,
            projectionViewBuffer, modelBuffer, materialBuffer, primitiveState);
        pipeline.initialize();
        return pipeline;
    }

    /**
     * @inheritDoc
     * @ai-generated
     */
    public createUnlitCubeRenderPipeline(projectionViewBuffer: IUniformBuffer,
                                         modelBuffer: IUniformBuffer,
                                         materialBuffer: IUniformBuffer,
                                         primitiveState?: IPrimitiveState
                                         ): IUnlitCubeRenderPipeline {
        const pipeline = new WebGlUnlitCubeRenderPipeline(this._framework,
            projectionViewBuffer, modelBuffer, materialBuffer, primitiveState);
        pipeline.initialize();
        return pipeline;
    }

    /** @inheritDoc */
    public createForwardBlinnPhongRenderPipeline(descriptor: ForwardBlinnPhongRenderPipelineDescriptor): IForwardBlinnPhongRenderPipeline {
        const pipeline = new WebGlForwardBlinnPhongRenderPipeline(this._framework,
            descriptor.projectionViewBuffer,
            descriptor.modelBuffer,
            descriptor.materialBuffer,
            descriptor.lightsBuffer,
            descriptor.cameraPositionBuffer,
            descriptor.primitiveState
            );
        if (descriptor.maxDirectionalLights !== undefined || descriptor.maxPointLights !== undefined) {
            pipeline.setLightCounts(
                descriptor.maxDirectionalLights ?? pipeline.maxDirectionalLights,
                descriptor.maxPointLights ?? pipeline.maxPointLights);
        }
        pipeline.initialize();
        return pipeline;
    }

    /** @inheritDoc */
    public createMainFrameBufferPipeline(mainFrameBuffer: ITexture2D): IMainRenderTargetRenderPipeline {
        const renderPipeline = new WebGlMainRenderTargetRenderPipeline(this._framework, mainFrameBuffer);
        renderPipeline.initialize();
        return renderPipeline;
    }

    /** @inheritDoc */
    public createInspectTextureMipsRenderPipeline(
        projectionViewBuffer: IUniformBuffer,
        modelBuffer: IUniformBuffer,
        fragmentDataBuffer: IUniformBuffer,
        primitiveState?: IPrimitiveState,
        ): IInspectTextureMipsRenderPipeline {
        const pipeline = new WebGlInspectTextureMipsRenderPipeline(
            this._framework, projectionViewBuffer, modelBuffer, fragmentDataBuffer, primitiveState
        );
        pipeline.initialize();
        return pipeline;
    }


    /** @inheritDoc */
    public createInspectTextureArrayRenderPipeline(projectionViewBuffer: IUniformBuffer, modelBuffer: IUniformBuffer, fragmentDataBuffer: IUniformBuffer): IInspectTextureArrayRenderPipeline {
        const pipeline = new WebGlInspectTextureArrayRenderPipeline(
            this._framework, projectionViewBuffer, modelBuffer, fragmentDataBuffer,
        );
        pipeline.initialize();
        return pipeline;
    }

    /** @inheritdoc */
    public createSpriteRenderPipeline(projectionViewBuffer: IUniformBuffer): ISpriteRenderPipeline {
        const renderPipeline = new WebGlSpriteRenderPipeline(this._framework, projectionViewBuffer);
        renderPipeline.initialize();
        return renderPipeline;
    }

    /**
     * @inheritdoc
     * @ai-generated
     */
    public createSingleChannelSpriteRenderPipeline(projectionViewBuffer: IUniformBuffer): ISingleChannelSpriteRenderPipeline {
        const renderPipeline = new WebGlSingleChannelSpriteRenderPipeline(this._framework, projectionViewBuffer);
        renderPipeline.initialize();
        return renderPipeline;
    }

    /**
     * @inheritdoc
     * @ai-generated
     */
    public createTwoChannelSpriteRenderPipeline(projectionViewBuffer: IUniformBuffer): ITwoChannelSpriteRenderPipeline {
        const renderPipeline = new WebGlTwoChannelSpriteRenderPipeline(this._framework, projectionViewBuffer);
        renderPipeline.initialize();
        return renderPipeline;
    }

    /** @inheritdoc */
    public createSkyboxRenderPipeline(projectionBuffer: IUniformBuffer, viewBuffer: IUniformBuffer): ISkyboxRenderPipeline {
        const renderPipeline = new WebGlSkyboxRenderPipeline(this._framework, projectionBuffer, viewBuffer);
        renderPipeline.initialize();
        return renderPipeline;
    }

    /** @inheritdoc */
    public createMainRenderTargetRenderPipeline(renderTarget: ITexture2D): IMainRenderTargetRenderPipeline {
        const renderPipeline = new WebGlMainRenderTargetRenderPipeline(this._framework, renderTarget);
        renderPipeline.initialize();
        return renderPipeline;

    }
}