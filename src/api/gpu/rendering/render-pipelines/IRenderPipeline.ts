import type { IBlendState } from "../blending/IBlendState.ts";
import type { IDisposable } from "../../../core/IDisposable.ts";
import type { IPrimitiveState } from "../primitive/IPrimitiveState.ts";
import type { IVertexBufferLayout } from "../../buffers/IVertexBufferLayout.ts";
import type { IIndexBuffer } from "../../buffers/IIndexBuffer.ts";
import type { IVertexBuffer } from "../../buffers/IVertexBuffer.ts";
import type { GeometryFormat } from "../../../geometry/GeometryFormat.ts";
import type { State } from "../../../_export.ts";
import type {ShaderReflection} from "../../../shader/ShaderReflection.ts";


/**
 * The render pipeline interface.
 * Render pipelines are responsible for defining the rendering process, including the shaders,
 * the vertex buffer layout, the render targets, and the draw calls.
 */
export interface IRenderPipeline extends IDisposable {
    
    /** The id of the render pipeline. */
    readonly id: number;

    /** The lifecycle state. */
    readonly state: State;

    /**
     * The blend state of the render pipeline.
     */
    readonly blendState: IBlendState;

    /**
     * The primitive state of the render pipeline.
     */
    readonly primitiveState: IPrimitiveState;

    /**
     * The vertex buffer layout of the render pipeline.
     */
    readonly vertexBufferLayouts: IVertexBufferLayout[];

    /** The geometry format required by the render pipeline. */
    readonly geometryFormat: GeometryFormat;
    
    /** The reflection metadata. */
    readonly reflection: ShaderReflection;

    /**
     * Initializes the render pipeline.
     *     This method is called by the renderer when the pipeline is added to the renderer.
     */
    initialize(): void;

    /**
     * Draw the pipeline.
     * @param vertexBuffer - The vertex buffer.
     * @param indexBuffer - The index buffer.
     * @param indicesCount - The number of indices to draw. If -1 draws all indices.
     * @param indicesOffset - Indices offset. By default, 0 for no offset.
     */
    render(vertexBuffer: IVertexBuffer, indexBuffer: IIndexBuffer,
           indicesCount?: number, indicesOffset?: number): void;
}
