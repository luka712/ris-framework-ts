import {
    ARenderPipeline,
    GeometryFormat, GeometryUtilities,
    type IBlendState, type IFramework, type IIndexBuffer, type IPrimitiveState, type IVertexBuffer,
    State
} from "../../api/index.ts";
import type {VertexBufferLayout} from '../../core/rendering/vertex-buffer-layout';
import type {WebGlBlendState} from '../blending/webgl-blend-state';
import type {WebGlPrimitiveState} from '../primitive/WebGlPrimitiveState.ts';
import type {WebGlSampler} from '../sampler/webgl-sampler';
import {WebGlConverter} from '../utilities/WebGlConverter.ts';
import type {WebGlGraphicsDevice} from "../WebGlGraphicsDevice.ts";

/**
 * The base class for WebGL render pipelines. This class provides common functionality for all WebGL render pipelines.
 */
export abstract class AWebGlRenderPipeline extends ARenderPipeline {

    /** The framework instance. */
    protected readonly _framework: IFramework;
    protected readonly _gl: WebGL2RenderingContext;
    protected readonly _defaultTextureSampler: WebGlSampler;
    protected readonly _blendState: WebGlBlendState;
    protected _vertexArrayObject: WebGLVertexArrayObject | null = null;

    protected _program: WebGLProgram = null!;

    /**
     * The constructor.
     * @param framework The framework.
     * @param primitiveState The primitive state.
     */
    public constructor(framework: IFramework, primitiveState?: IPrimitiveState) {
        super();
        this._framework = framework;
        const graphicsDevice = framework.graphicsDevice as WebGlGraphicsDevice;
        this._gl = graphicsDevice.gl;
        this._blendState = graphicsDevice.defaultBlendState as WebGlBlendState;
        this._defaultTextureSampler = graphicsDevice.defaultTextureSampler as WebGlSampler;
        this.primitiveState = (primitiveState ?? graphicsDevice.defaultPrimitiveState) as WebGlPrimitiveState;
    }

    /** @inheritDoc */
    public abstract readonly geometryFormat: GeometryFormat;

    /** @inheritDoc */
    public get blendState(): IBlendState {
        return this._blendState;
    }

    /** @inheritDoc */
    public readonly primitiveState: WebGlPrimitiveState;

    /** @inheritDoc */
    public render(
        _vertexBuffer: IVertexBuffer,
        _indexBuffer: IIndexBuffer,
        _indicesCount = -1,
        _indicesOffset = 0
    ): void {
        void _vertexBuffer;
        void _indexBuffer;
        void _indicesCount;
        void _indicesOffset;
    }


    /** @inheritDoc */
    public vertexBufferLayouts: VertexBufferLayout[] = null!;

    /**
     * Provide the WebGL vertex buffer for the render pipeline.
     * This method should be implemented by subclasses to provide the necessary buffer
     * for creatine the vertex array object.
     * @returns The WebGLBuffer to be used in the vertex array object, or null if there is none.
     */
    protected abstract _provideBuffer(): WebGLBuffer | null;

    /**
     * Creates the vertex array object for the render pipeline.
     * This method binds the provided buffers and sets up the vertex attribute pointers based on the vertex buffer layouts.
     */
    protected _createVertexArrayObject(): void {
        this._vertexArrayObject = this._gl.createVertexArray();
        const buffer = this._provideBuffer();

        if (!buffer) {
            return;
        }

        this._gl.bindVertexArray(this._vertexArrayObject);
        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, buffer);

        const stride = this._reflection.inputs
            .map(x => GeometryUtilities.vertexFormatSize(x.format))
            .reduce((total, attrSize) => total + attrSize, 0);

        const expectedStride = GeometryUtilities.stride(this.geometryFormat);
        if (stride !== expectedStride) {
            throw new Error(`AWebGlRenderPipeline._createVertexArrayObject (${this.constructor.name}): shader inputs give a vertex stride of ${stride} bytes, but geometry format ${GeometryFormat[this.geometryFormat]} requires ${expectedStride} bytes; the shader inputs may be missing unused attributes.`);
        }


        const attribs = this._reflection.inputs.sort((a, b) => a.location - b.location);

        let offset = 0;
        for(const attrib of attribs) {
            const size = GeometryUtilities.vertexFormatSize(attrib.format);
            this._gl.enableVertexAttribArray(attrib.location);
            this._gl.vertexAttribPointer(attrib.location, WebGlConverter.convertVertexFormat(attrib.format), this._gl.FLOAT, false, stride, offset);
            offset += size;
        }
    }

    /**
     * Sets up the uniform buffer bindings.
     * @protected
     */
    protected _setupUniformBuffers(): void {

        for(let i = 0; i < this.reflection.activeUniformBlocks.length; ++i) {
            const uniformBlock = this.reflection.activeUniformBlocks[i];
            const blockIndex = this._gl.getUniformBlockIndex(this._program, uniformBlock.name);
            this._gl.uniformBlockBinding(this._program, blockIndex, uniformBlock.location);
        }
    }

    /**
     * Set up the pipeline state.
     *  This method should be called before rendering to set up the necessary pipeline state, such as blending, depth testing, etc.
     */
    protected _setupPipeline(): void {
        this._blendState.apply(this._gl);
    }

    /** @inheritDoc */
    public initialize(): void {

        if (!this.vertexBufferLayouts || this.vertexBufferLayouts.length === 0) {
            throw new Error(`AWebGlRenderPipeline.initialize (${this.constructor.name}): vertexBufferLayouts is empty; at least one vertex buffer layout must be provided for the render pipeline.`);
        }

        this._createVertexArrayObject();
    }

    /** @inheritDoc */
    public dispose(): void {

        if (this._state == State.DISPOSED) {
            return;
        }

        if (this._vertexArrayObject) {
            this._gl.deleteVertexArray(this._vertexArrayObject);
            this._vertexArrayObject = null;
        }
        this._state = State.DISPOSED;
    }

}