import {
    GeometryFormat,
    State,
    type ICubeTexture,
    type IFramework, type IPrimitiveState,
    type ISampler,
    type IUniformBuffer, type IUnlitCubeRenderPipeline,
    type IVertexBuffer,
} from "../../../api/index.ts";
import {VertexBufferLayout} from "../../../core/rendering/vertex-buffer-layout";
import type {WebGlUniformBuffer} from "../../buffers/WebGlUniformBuffer.ts";
import {asWebGLCubeTexture, asWebGLUniformBuffer} from "../../cast/cast";
import WebGlShaderModule from "../../shader/WebGlShaderModule.ts";
import {WebGlCubeTexture} from "../../texture/WebGlCubeTexture.ts";
import {WebGlVertexBuffer} from '../../buffers/WebGlVertexBuffer.ts';
import {AWebGlRenderPipeline} from "../AWebGlRenderPipeline.ts";
import type {WebGLIndexBuffer} from "../../buffers/webgl-index-buffer";
import {type IIndexBuffer, IndexBufferType} from "../../../api/index.ts";
import type {WebGlSampler} from "../../sampler/webgl-sampler.ts";
import {WebGlTextureFactory} from "../../texture/WebGlTextureFactory.ts";

const CAMERA_BINDING_POINT = 0;
const MODEL_BINDING_POINT = 1;
const MATERIAL_BINDING_POINT = 2;

/**
 * A WebGL unlit cube render pipeline.
 * @internal
 */
export class WebGlUnlitCubeRenderPipeline extends AWebGlRenderPipeline implements IUnlitCubeRenderPipeline {

    private _texture: WebGlCubeTexture = null!;
    private _sampler?: WebGlSampler;
    private _projectionViewBuffer: WebGlUniformBuffer;
    private _modelBuffer: WebGlUniformBuffer;
    private _materialBuffer: WebGlUniformBuffer;
    private _cameraBlockIndex: number = -1;
    private _modelBlockIndex: number = -1;
    private _materialBlockIndex: number = -1;
    private _buffersArray: WebGLBuffer[] = [null!];
    private _lastVertexBuffer: WebGlVertexBuffer | null = null;

    /**
     * The constructor.
     * @param framework The framework.
     * @param projectionViewBuffer The projection view buffer.
     * @param modelBuffer The model buffer.
     * @param materialBuffer The material buffer.
     * @param primitiveState The primitive state.
     * @ai-generated
     */
    constructor(framework: IFramework,
                projectionViewBuffer: IUniformBuffer,
                modelBuffer: IUniformBuffer,
                materialBuffer: IUniformBuffer,
                primitiveState?: IPrimitiveState,
    ) {
        if (!modelBuffer) {
            throw new Error("WebGlUnlitCubeRenderPipeline: modelBuffer is required (the mesh's model buffer, std140 mat4).");
        }
        super(framework, primitiveState);
        this._projectionViewBuffer = projectionViewBuffer as WebGlUniformBuffer;
        this._modelBuffer = modelBuffer as WebGlUniformBuffer;
        this._materialBuffer = materialBuffer as WebGlUniformBuffer;
    }

    /** @inheritDoc */
    public readonly geometryFormat = GeometryFormat.POS3_COLOR4_TEXTURECOORDS2;

    /** @inheritdoc */
    public get projectionViewBuffer(): IUniformBuffer {
        return this._projectionViewBuffer;
    }

    /** @inheritdoc */
    public set projectionViewBuffer(value: IUniformBuffer) {
        this._projectionViewBuffer = asWebGLUniformBuffer(value);
    }

    /** @inheritdoc */
    public get modelBuffer(): IUniformBuffer {
        return this._modelBuffer;
    }

    /** @inheritdoc */
    public set modelBuffer(value: IUniformBuffer) {
        if (!value) {
            throw new Error("WebGlUnlitCubeRenderPipeline: modelBuffer is required (the mesh's model buffer, std140 mat4).");
        }
        this._modelBuffer = asWebGLUniformBuffer(value);
    }

    /** @inheritdoc */
    public get materialBuffer(): IUniformBuffer {
        return this._materialBuffer;
    }

    /** @inheritdoc */
    public set materialBuffer(value: IUniformBuffer) {
        this._materialBuffer = asWebGLUniformBuffer(value);
    }

    /** @inheritdoc */
    public get diffuseTexture(): ICubeTexture {
        return this._texture;
    }

    /** @inheritdoc */
    public set diffuseTexture(value: ICubeTexture) {
        this._texture = asWebGLCubeTexture(value);
    }

    /** @inheritdoc */
    public get diffuseTextureSampler(): ISampler | undefined {
        return this._sampler;
    }

    public set diffuseTextureSampler(value: ISampler | undefined) {
        this._sampler = value as WebGlSampler | undefined;
    }

    /**
     * @inheritdoc
     * @ai-generated
     */
    public override initialize(): void {
        const module = this._framework.content.loadShaderModule("unlit_cube_material") as WebGlShaderModule;
        this._program = module.program!;
        this._texture = (this._framework.textureFactory as WebGlTextureFactory).getOrCreateDefaultCubeTexture();
        this._cameraBlockIndex = this._gl.getUniformBlockIndex(this._program, "CameraBuffer");
        this._gl.uniformBlockBinding(this._program, this._cameraBlockIndex, CAMERA_BINDING_POINT);
        this._modelBlockIndex = this._gl.getUniformBlockIndex(this._program, "ModelBuffer");
        this._gl.uniformBlockBinding(this._program, this._modelBlockIndex, MODEL_BINDING_POINT);
        this._materialBlockIndex = this._gl.getUniformBlockIndex(this._program, "MaterialBuffer");
        this._gl.uniformBlockBinding(this._program, this._materialBlockIndex, MATERIAL_BINDING_POINT);
        this.vertexBufferLayouts = [VertexBufferLayout.createFloat3Float4Float2Layout()];
        super.initialize();
        this._state = State.INITIALIZED;
    }

    /** @inheritdoc */
    protected _provideBuffers(): WebGLBuffer[] | undefined | null {
        if (this._lastVertexBuffer === null) {
            return null;
        }
        this._buffersArray[0] = this._lastVertexBuffer.buffer!;
        return this._buffersArray;
    }

    /**
     * @inheritdoc
     * @ai-generated
     */
    public render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer, indicesCount: number = -1, indicesOffset: number = 0): void {
        if (indicesCount == 0 || this._state != State.INITIALIZED) {
            return;
        }

        const webGlVertexBuffer = vertexBuffer as WebGlVertexBuffer;
        const webGlIndexBuffer = indexBuffer as WebGLIndexBuffer;
        const webGlSampler = this._sampler ?? this._defaultTextureSampler;

        this.primitiveState.apply(this._gl);
        this._blendState.apply(this._gl);

        if (this._lastVertexBuffer != webGlVertexBuffer) {
            this._lastVertexBuffer = webGlVertexBuffer;
            this._createVertexArrayObject();
        }

        this._gl.useProgram(this._program);
        this._gl.bindVertexArray(this._vertexArrayObject);
        this._gl.bindBuffer(this._gl.ELEMENT_ARRAY_BUFFER, webGlIndexBuffer.buffer);
        this._gl.bindBufferBase(this._gl.UNIFORM_BUFFER, CAMERA_BINDING_POINT, this._projectionViewBuffer.glBuffer!);
        this._gl.bindBufferBase(this._gl.UNIFORM_BUFFER, MODEL_BINDING_POINT, this._modelBuffer.glBuffer!);
        this._gl.bindBufferBase(this._gl.UNIFORM_BUFFER, MATERIAL_BINDING_POINT, this._materialBuffer.glBuffer!);
        this._gl.activeTexture(this._gl.TEXTURE0);
        this._gl.bindTexture(this._gl.TEXTURE_CUBE_MAP, this._texture!.glTexture);
        this._gl.bindSampler(0, webGlSampler.glSampler);

        const type = indexBuffer.type == IndexBufferType.UINT_16
            ? this._gl.UNSIGNED_SHORT
            : this._gl.UNSIGNED_INT;
        const toIndices = indicesCount > 0 ? indicesCount : indexBuffer.indicesCount;
        const fromIndices = indicesOffset * indexBuffer.elementByteSize;
        this._gl.drawElements(this.primitiveState.glPrimitiveType, toIndices, type, fromIndices);
    }
}
