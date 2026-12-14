import type {vec2, vec3} from "gl-matrix";
import {
    BufferUsage,
    type Color,
    type IDisposable,
    type IFramework,
    type IIndexBuffer,
    type IVertexBuffer,
} from "../index.ts";

/**
 * CPU/GPU container for a large sprite batch: one vertex buffer and one index buffer.
 * CPU vertex data is written with {@link writeSprite}; call {@link applyChanges} to upload.
 * Resize only at end of frame via {@link resize}.
 */
export class SpriteBatchBuffer implements IDisposable {

    /**
     * The number of float components per vertex.
     * 9 since it's built as (xyz rgba uv).
     */
    static readonly TOTAL_FLOATS_PER_VERTEX = 9;

    /** The total number of floats in a sprite. 4 vertices * 9 floats per vertex (xyz rgba uv). */
    static readonly TOTAL_FLOATS_IN_SPRITE = 4 * SpriteBatchBuffer.TOTAL_FLOATS_PER_VERTEX;

    private readonly _framework: IFramework;

    /** The maximum number of instances that can be drawn. Grown via {@link resize}. */
    private _maxInstances: number;

    /** Last float index written into `_vertexData` (inclusive). */
    private _lastFloatIndex = -1;

    private _vertexData: Float32Array;
    private _indices: number[] = [];

    private _vertexBuffer: IVertexBuffer = null!;
    private _indexBuffer: IIndexBuffer = null!;

    private _resizeQueued = false;

    /**
     * @param framework - The framework.
     * @param maxInstances - Initial capacity in sprites. Defaults to 10000.
     */
    public constructor(framework: IFramework, maxInstances = 10000) {
        this._framework = framework;
        this._maxInstances = maxInstances;
        this._vertexData = new Float32Array(this._maxInstances * SpriteBatchBuffer.TOTAL_FLOATS_IN_SPRITE);
        this._setupIndices();
    }

    /** The maximum number of instances that can be batched. */
    public get maxInstances(): number {
        return this._maxInstances;
    }

    /** Whether a capacity grow was requested and is pending {@link resize}. */
    public get resizeQueued(): boolean {
        return this._resizeQueued;
    }

    /** The GPU vertex buffer. Available after {@link initialize}. */
    public get vertexBuffer(): IVertexBuffer {
        return this._vertexBuffer;
    }

    /** The GPU index buffer. Available after {@link initialize}. */
    public get indexBuffer(): IIndexBuffer {
        return this._indexBuffer;
    }

    private _setupIndices(): void {
        const indices: number[] = [];

        for (let i = 0; i < this._maxInstances; i++) {
            const indicesStartIndex = i * 4;

            indices.push(indicesStartIndex + 2); // Bottom left.
            indices.push(indicesStartIndex + 3); // Bottom right.
            indices.push(indicesStartIndex + 1); // Top right.
            indices.push(indicesStartIndex + 1); // Top right.
            indices.push(indicesStartIndex + 0); // Top left.
            indices.push(indicesStartIndex + 2); // Bottom left.
        }

        this._indices = indices;
    }

    /** Creates the GPU vertex and index buffers from the current CPU data. */
    public initialize(): void {
        this._vertexBuffer = this._framework.bufferFactory.createVertexBuffer(
            this._vertexData,
            SpriteBatchBuffer.TOTAL_FLOATS_PER_VERTEX * Float32Array.BYTES_PER_ELEMENT,
            BufferUsage.VERTEX | BufferUsage.COPY_DST,
            "SpriteBatchBuffer.VertexBuffer");

        this._indexBuffer = this._framework.bufferFactory.createIndexBuffer(
            this._indices,
            "SpriteBatchBuffer.IndexBuffer");
    }

    /** Uploads dirty CPU vertex data to the GPU vertex buffer. */
    public applyChanges(offset: number, count: number): void {

        offset *= SpriteBatchBuffer.TOTAL_FLOATS_PER_VERTEX;
        count *= SpriteBatchBuffer.TOTAL_FLOATS_PER_VERTEX;

        this._vertexBuffer.update(this._vertexData, offset, count);
    }


    /**
     * Grows capacity when a resize was queued. Call at the end of frame only —
     * recreates CPU data and GPU buffers.
     */
    public resize(): void {
        if (!this._resizeQueued) {
            return;
        }

        this._resizeQueued = false;
        this._maxInstances *= 2;

        const newData = new Float32Array(this._maxInstances * SpriteBatchBuffer.TOTAL_FLOATS_IN_SPRITE);
        newData.set(this._vertexData.subarray(0, Math.min(this._vertexData.length, newData.length)));
        this._vertexData = newData;

        this._setupIndices();

        this._vertexBuffer?.dispose();
        this._indexBuffer?.dispose();
        this.initialize();
    }

    /**
     * Writes one sprite into the CPU vertex data at `instance`.
     * If the buffer is full, queues a resize and returns false.
     * Call {@link applyChanges} before drawing.
     * @returns True if the sprite was written.
     */
    public writeSprite(
        instance: number,
        position: vec3, size: vec2, color: Color,
        u0 = 0, v0 = 0, u1 = 1, v1 = 1, flipY = false): boolean {
        if (instance >= this._maxInstances) {
            this._resizeQueued = true;
            return false;
        }

        if (flipY) {
            v0 = 1;
            v1 = 0;
        }

        let index = instance * SpriteBatchBuffer.TOTAL_FLOATS_IN_SPRITE;

        // Top left.
        this._vertexData[index++] = position[0];
        this._vertexData[index++] = position[1];
        this._vertexData[index++] = position[2];
        this._vertexData[index++] = color.r;
        this._vertexData[index++] = color.g;
        this._vertexData[index++] = color.b;
        this._vertexData[index++] = color.a;
        this._vertexData[index++] = u0;
        this._vertexData[index++] = v0;

        // Top right.
        this._vertexData[index++] = position[0] + size[0];
        this._vertexData[index++] = position[1];
        this._vertexData[index++] = position[2];
        this._vertexData[index++] = color.r;
        this._vertexData[index++] = color.g;
        this._vertexData[index++] = color.b;
        this._vertexData[index++] = color.a;
        this._vertexData[index++] = u1;
        this._vertexData[index++] = v0;

        // Bottom left.
        this._vertexData[index++] = position[0];
        this._vertexData[index++] = position[1] + size[1];
        this._vertexData[index++] = position[2];
        this._vertexData[index++] = color.r;
        this._vertexData[index++] = color.g;
        this._vertexData[index++] = color.b;
        this._vertexData[index++] = color.a;
        this._vertexData[index++] = u0;
        this._vertexData[index++] = v1;

        // Bottom right.
        this._vertexData[index++] = position[0] + size[0];
        this._vertexData[index++] = position[1] + size[1];
        this._vertexData[index++] = position[2];
        this._vertexData[index++] = color.r;
        this._vertexData[index++] = color.g;
        this._vertexData[index++] = color.b;
        this._vertexData[index++] = color.a;
        this._vertexData[index++] = u1;
        this._vertexData[index] = v1;

        this._lastFloatIndex = Math.max(this._lastFloatIndex, index);
        return true;
    }

    /** @inheritDoc */
    public dispose(): void {
        this._vertexBuffer?.dispose();
        this._indexBuffer?.dispose();
        this._vertexBuffer = null!;
        this._indexBuffer = null!;
    }
}
