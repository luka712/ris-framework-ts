import {
    GeometryFormat,
    State,
    type ICubeTexture,
    type IFramework,
    type IIndexBuffer,
    type ISampler,
    type ISkyboxRenderPipeline,
    type IUniformBuffer,
    type IVertexBuffer,
    IndexBufferType,
} from "../../api/index.ts";
import {VertexBufferLayout} from "../../core/rendering/vertex-buffer-layout";
import type {WebGlUniformBuffer} from "../buffers/WebGlUniformBuffer.ts";
import {asWebGLCubeTexture, asWebGLUniformBuffer} from "../cast/cast";
import WebGlShaderModule from "../shader/WebGlShaderModule.ts";
import {WebGlCubeTexture} from "../texture/WebGlCubeTexture.ts";
import {WebGlTextureFactory} from "../texture/WebGlTextureFactory.ts";
import {WebGlVertexBuffer} from "../buffers/WebGlVertexBuffer.ts";
import {AWebGlRenderPipeline} from "./AWebGlRenderPipeline.ts";
import type {WebGLIndexBuffer} from "../buffers/webgl-index-buffer";
import type {WebGlSampler} from "../sampler/webgl-sampler.ts";

/**
 * A WebGL skybox render pipeline.
 * Samples a cube map; vertex positions are used as cube-map directions.
 * Translation is stripped from the view matrix in the shader so the skybox stays camera-locked.
 */
export class WebGlSkyboxRenderPipeline extends AWebGlRenderPipeline implements ISkyboxRenderPipeline {

    private static readonly PROJECTION_BINDING_POINT: number = 0;
    private static readonly VIEW_BINDING_POINT: number = 1;

    private _texture: WebGlCubeTexture = null!;
    private _sampler?: WebGlSampler;
    private _projectionBuffer: WebGlUniformBuffer;
    private _viewBuffer: WebGlUniformBuffer;
    private _buffersArray: WebGLBuffer[] = [null!];
    private _lastVertexBuffer: WebGlVertexBuffer | null = null;

    /**
     * The constructor.
     * @param framework The framework.
     * @param projectionBuffer The projection buffer (std140 `mat4`), e.g. `camera.projectionBuffer`.
     * @param viewBuffer The view buffer (std140 `mat4`), e.g. `camera.viewBuffer`.
     */
    constructor(framework: IFramework, projectionBuffer: IUniformBuffer, viewBuffer: IUniformBuffer) {
        super(framework);
        this._projectionBuffer = asWebGLUniformBuffer(projectionBuffer);
        this._viewBuffer = asWebGLUniformBuffer(viewBuffer);
    }

    /** @inheritDoc */
    public readonly geometryFormat = GeometryFormat.POS3_COLOR4;

    /** @inheritdoc */
    public get projectionBuffer(): IUniformBuffer {
        return this._projectionBuffer;
    }

    /** @inheritdoc */
    public set projectionBuffer(value: IUniformBuffer) {
        this._projectionBuffer = asWebGLUniformBuffer(value);
    }

    /** @inheritdoc */
    public get viewBuffer(): IUniformBuffer {
        return this._viewBuffer;
    }

    /** @inheritdoc */
    public set viewBuffer(value: IUniformBuffer) {
        this._viewBuffer = asWebGLUniformBuffer(value);
    }

    /** @inheritdoc */
    public get skyboxTexture(): ICubeTexture {
        return this._texture;
    }

    /** @inheritdoc */
    public set skyboxTexture(value: ICubeTexture) {
        this._texture = asWebGLCubeTexture(value);
    }

    /** @inheritdoc */
    public get textureSampler(): ISampler | undefined {
        return this._sampler;
    }

    /** @inheritdoc */
    public set textureSampler(value: ISampler | undefined) {
        this._sampler = value as WebGlSampler | undefined;
    }

    /** @inheritdoc */
    public override initialize(): void {

        const module = this._framework.content.loadShaderModule("skybox") as WebGlShaderModule;
        this._program = module.program!;
        this._createResources();
        this.vertexBufferLayouts = [VertexBufferLayout.createFloat3Float4Layout()];
        super.initialize();
        this._state = State.INITIALIZED;
    }

    private _createResources(): void {
        this._texture = (this._framework.textureFactory as WebGlTextureFactory).getOrCreateDefaultCubeTexture();

        this._gl.uniformBlockBinding(
            this._program,
            this._gl.getUniformBlockIndex(this._program, "ProjectionBuffer"),
            WebGlSkyboxRenderPipeline.PROJECTION_BINDING_POINT);
        this._gl.uniformBlockBinding(
            this._program,
            this._gl.getUniformBlockIndex(this._program, "ViewBuffer"),
            WebGlSkyboxRenderPipeline.VIEW_BINDING_POINT);
    }

    /** @inheritdoc */
    protected _provideBuffers(): WebGLBuffer[] | undefined | null {
        if (this._lastVertexBuffer === null) {
            return null;
        }

        this._buffersArray[0] = this._lastVertexBuffer.buffer!;
        return this._buffersArray;
    }

    /** @inheritdoc */
    public render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer, indicesCount: number = -1, indicesOffset: number = 0): void {

        if (indicesCount == 0 || this._state != State.INITIALIZED) {
            return;
        }

        const webGlVertexBuffer = vertexBuffer as WebGlVertexBuffer;
        const webGlIndexBuffer = indexBuffer as WebGLIndexBuffer;
        const webGlSampler = this._sampler ?? this._defaultTextureSampler;

        this.primitiveState.apply(this._gl);
        this._blendState.apply(this._gl);

        // if it was changed, we need to create a new vao.
        if (this._lastVertexBuffer != webGlVertexBuffer) {
            // Create a new VAO. Internally deletes the old one.
            this._lastVertexBuffer = webGlVertexBuffer;
            this._createVertexArrayObject();
        }

        this._gl.useProgram(this._program);
        // Bind the vao. It contains all the information about the vertex buffer layout ( vertices + instances)
        this._gl.bindVertexArray(this._vertexArrayObject);
        this._gl.bindBuffer(this._gl.ELEMENT_ARRAY_BUFFER, webGlIndexBuffer.buffer);
        this._gl.bindBufferBase(this._gl.UNIFORM_BUFFER, WebGlSkyboxRenderPipeline.PROJECTION_BINDING_POINT, this._projectionBuffer.glBuffer!);
        this._gl.bindBufferBase(this._gl.UNIFORM_BUFFER, WebGlSkyboxRenderPipeline.VIEW_BINDING_POINT, this._viewBuffer.glBuffer!);
        this._gl.activeTexture(this._gl.TEXTURE0);
        this._gl.bindTexture(this._gl.TEXTURE_CUBE_MAP, this._texture!.glTexture);
        this._gl.bindSampler(0, webGlSampler.glSampler);

        // We can only really use two types uint16 and uint32. Boolean check to see which one to use.
        const type = indexBuffer.type == IndexBufferType.UINT_16
            ? this._gl.UNSIGNED_SHORT
            : this._gl.UNSIGNED_INT;

        // Either draw all indices or a specific amount. If indicesCount is -1, draw all as defined by the index buffer.
        const toIndices = indicesCount > 0 ? indicesCount : indexBuffer.indicesCount;
        const fromIndices = indicesOffset * indexBuffer.elementByteSize;

        this._gl.drawElements(this.primitiveState.glPrimitiveType, toIndices, type, fromIndices);
    }
}
