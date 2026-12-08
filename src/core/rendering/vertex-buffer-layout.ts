import {type IVertexBufferLayout, type VertexAttribute, VertexStepMode} from "../../api/index.ts";
import {VertexFormat} from "../../api/geometry/VertexFormat.ts";

/**
 * Describes the layout of a vertex buffer, including the stride, step mode, and attributes.
 */
export class VertexBufferLayout implements IVertexBufferLayout {
    /**
     * Stride in bytes (size of one vertex)
     */
    arrayStride: number;

    /**
     * How to step through the buffer
     */
    stepMode: VertexStepMode;

    /**
     * Vertex attributes
     */
    attributes: VertexAttribute[] = [];

    /**
     * The constructor.
     * @param arrayStride The stride in bytes (size of one vertex).
     * @param stepMode How to step through the buffer (per vertex or per instance).
     * @param attributes The vertex attributes.
     */
    constructor(
        arrayStride: number,
        stepMode: VertexStepMode,
        attributes: VertexAttribute[]
    ) {
        this.arrayStride = arrayStride;
        this.stepMode = stepMode;
        this.attributes = attributes;
    }

    // =========================
    // Static helpers
    // =========================

    static createFloat3Float2Layout(): VertexBufferLayout {
        const floatSize = 4;

        return new VertexBufferLayout(
            (3 + 2) * floatSize,
            VertexStepMode.VERTEX,
            [
                {
                    format: VertexFormat.FLOAT_32X3,
                    offset: 0,
                    shaderLocation: 0,
                },
                {
                    format: VertexFormat.FLOAT_32X2,
                    offset: 3 * floatSize,
                    shaderLocation: 1,
                },
            ]
        );
    }

    static createFloat3Float4Layout(): VertexBufferLayout {
        const floatSize = 4;

        return new VertexBufferLayout(
            (3 + 4) * floatSize,
            VertexStepMode.VERTEX,
            [
                {
                    format: VertexFormat.FLOAT_32X3,
                    offset: 0,
                    shaderLocation: 0,
                },
                {
                    format: VertexFormat.FLOAT_32X4,
                    offset: 3 * floatSize,
                    shaderLocation: 1,
                },
            ]
        );
    }

    static createFloat3Float4Float2Layout(): VertexBufferLayout {
        const floatSize = 4;

        return new VertexBufferLayout(
            (3 + 4 + 2) * floatSize,
            VertexStepMode.VERTEX,
            [
                {
                    format: VertexFormat.FLOAT_32X3,
                    offset: 0,
                    shaderLocation: 0,
                },
                {
                    format: VertexFormat.FLOAT_32X4,
                    offset: 3 * floatSize,
                    shaderLocation: 1,
                },
                {
                    format: VertexFormat.FLOAT_32X2,
                    offset: (3 + 4) * floatSize,
                    shaderLocation: 2,
                },
            ]
        );
    }

    static createFloat3Float4Float2Float3Layout(): VertexBufferLayout {
        const floatSize = 4;

        return new VertexBufferLayout(
            (3 + 4 + 2 + 3) * floatSize,
            VertexStepMode.VERTEX,
            [
                {
                    format: VertexFormat.FLOAT_32X3,
                    offset: 0,
                    shaderLocation: 0,
                },
                {
                    format: VertexFormat.FLOAT_32X4,
                    offset: 3 * floatSize,
                    shaderLocation: 1,
                },
                {
                    format: VertexFormat.FLOAT_32X2,
                    offset: (3 + 4) * floatSize,
                    shaderLocation: 2,
                },
                {
                    format: VertexFormat.FLOAT_32X3,
                    offset: (3 + 4 + 2) * floatSize,
                    shaderLocation: 3,
                },
            ]
        );
    }
}
