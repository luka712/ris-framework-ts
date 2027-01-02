import type { IRenderPipeline } from "./IRenderPipeline.ts";
import type { IBlendState } from "../blending/IBlendState.ts";
import type { GeometryFormat } from "../../../geometry/GeometryFormat.ts";
import type { IPrimitiveState } from "../primitive/IPrimitiveState.ts";
import type { IVertexBufferLayout } from "../../buffers/IVertexBufferLayout.ts";
import type { IVertexBuffer } from "../../buffers/IVertexBuffer.ts";
import type { IIndexBuffer } from "../../buffers/IIndexBuffer.ts";
import { State } from "../../../data/State.ts";
import type {ShaderReflection} from "../../../shader/ShaderReflection.ts";

/** The base class for render pipelines. Holds the unique id and the lifecycle state. */
export abstract class ARenderPipeline implements IRenderPipeline {

    private static _nextId: number = 1;

    /** The lifecycle state. Defaults to {@link State.CREATED}. */
    protected _state: State = State.CREATED;

    /** The shader reflection. Must be set by implementing classes. */
    protected _reflection: ShaderReflection = null!;

    /** The constructor. */
    protected constructor() {
        this.id = ARenderPipeline._generateId();
    }

    /**
     * Generates a unique id for each pipeline instance.
     * @returns A unique id.
     */
    private static _generateId(): number {
        return ARenderPipeline._nextId++;
    }

    /** @inheritDoc */
    public readonly id: number;

    /** @inheritDoc */
    public get state(): State {
        return this._state;
    }

    /** @inheritDoc */
    public get reflection(): ShaderReflection {
        return this._reflection;
}

    /** @inheritDoc */
    public abstract readonly blendState: IBlendState;

    /** @inheritDoc */
    public abstract readonly geometryFormat: GeometryFormat;

    /** @inheritDoc */
    public abstract readonly primitiveState: IPrimitiveState;

    /** @inheritDoc */
    public abstract readonly vertexBufferLayouts: IVertexBufferLayout[];

    /** @inheritDoc */
    public abstract initialize(): void;

    /** @inheritDoc */
    public abstract render(
        vertexBuffer: IVertexBuffer,
        indexBuffer: IIndexBuffer,
        indicesCount?: number,
        indicesOffset?: number,
    ): void;

    /** @inheritDoc */
    public abstract dispose(): void;
}
