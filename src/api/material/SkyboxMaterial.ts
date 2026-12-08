import type {IMaterial} from "./IMaterial.ts";

import type {IRenderableMesh} from "../meshes/IRenderableMesh.ts";
import {GeometryFormat} from "../geometry/GeometryFormat.ts";
import type {IIndexBuffer} from "../gpu/buffers/IIndexBuffer.ts";
import type {IVertexBuffer} from "../gpu/buffers/IVertexBuffer.ts";
import type {IFramework} from "../IFramework.ts";
import type {ICamera} from "../camera/ICamera.ts";
import type {ISkyboxRenderPipeline} from "../gpu/rendering/render-pipelines/ISkyboxRenderPipeline.ts";
import type {ICubeTexture} from "../gpu/texture/ICubeTexture.ts";

/** The sky material descriptor. */
export interface SkyboxMaterialDescriptor {

    /** The camera. */
    camera?: ICamera;

    /** The texture. */
    texture?: ICubeTexture;
}

/** The sky material. */
export class SkyboxMaterial implements IMaterial {

    private readonly _framework: IFramework;
    private _pipeline?: ISkyboxRenderPipeline;
    private _camera?: ICamera;
    private _texture?: ICubeTexture;

    /**
     * The constructor.
     * @param framework The framework.
     * @param descriptor The descriptor.
     */
    public constructor(framework: IFramework, descriptor?: SkyboxMaterialDescriptor) {
        this._framework = framework;
        this._texture = descriptor?.texture;
        this._camera = descriptor?.camera;
        if (this._camera) {
            this._createPipeline();
        }
    }

    private _createPipeline(): ISkyboxRenderPipeline {

        this._validateCamera();


        const pipeline = this._framework.renderPipelineFactory.createSkyboxRenderPipeline(
            this._camera!.projectionBuffer,
            this._camera!.viewBuffer
        );
        if (this._texture) {
            pipeline.skyboxTexture = this._texture;
        }
        return pipeline;
    }

    /** The camera. */
    public get camera(): ICamera | undefined {
        return this._camera;
    }

    public set camera(camera: ICamera) {

        if (!camera) {
            throw new Error("Camera cannot be undefined");
        }

        if (camera === this._camera) {
            return;
        }
        this._camera = camera;

        if (!this._pipeline) {
            this._pipeline = this._createPipeline();
        }

        if (this._pipeline) {
            this._pipeline.projectionBuffer = camera.projectionBuffer;
            this._pipeline.viewBuffer = camera.viewBuffer;
        }
    }

    /** The skybox cube texture. */
    public get texture(): ICubeTexture | undefined {
        return this._texture;
    }

    public set texture(value: ICubeTexture) {
        this._texture = value;
        if (this._pipeline) {
            this._pipeline.skyboxTexture = value;
        }
    }

    /** The geometry format. */
    public readonly geometryFormat = GeometryFormat.POS3_COLOR4;

    private _validateCamera(): void {
        if (!this._camera) {
            throw new Error("Camera must be set");
        }
    }

    /** @inheritDoc */
    public beforeRender(): void {
        this._validateCamera();
    }

    /** @inheritDoc */
    public renderMesh(mesh: IRenderableMesh): void {
        this.render(mesh.vertexBuffer!, mesh.indexBuffer!, mesh.indexCount ?? -1, mesh.indexStart ?? 0);
    }

    /** @inheritDoc */
    public render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer, indicesCount?: number, indicesOffset?: number): void {
        this._pipeline!.render(vertexBuffer, indexBuffer, indicesCount, indicesOffset);
    }

    /** @inheritDoc */
    public dispose(): void {
        this._pipeline?.dispose();
    }
}
