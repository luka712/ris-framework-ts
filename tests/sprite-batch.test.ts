import { describe, expect, it } from "vitest";
import { vec2 } from "gl-matrix";
import { Color, Rect, type IFramework, type ISpriteBatchDescriptor, type ITexture2D, State } from "../src/api/index.ts";
import { SpriteBatch } from "../src/api/sprites/SpriteBatch.ts";

interface IRenderCall { pipeline: FakePipeline; texture: unknown; sampler: unknown; camera: unknown; count: number; offset: number }

const renders: IRenderCall[] = [];
const uploads: Array<[number, number]> = [];

class FakePipeline {
    public spriteTexture: unknown = null;
    public textureSampler: unknown = undefined;
    public disposed = false;

    public constructor(public projectionViewBuffer: unknown) {
    }

    public render(_vb: unknown, _ib: unknown, count: number, offset: number): void {
        renders.push({ pipeline: this, texture: this.spriteTexture, sampler: this.textureSampler, camera: this.projectionViewBuffer, count, offset });
    }

    public dispose(): void {
        this.disposed = true;
    }
}

const created: FakePipeline[] = [];
const defaultCameraBuffer = { name: "default camera" };
let defaultTexture: { size: unknown; name: string; disposed: boolean; dispose(): void };
let buffersDisposed = 0;
const resizeListeners: unknown[] = [];
const frameEndListeners: Array<() => void> = [];

const framework = {
    bufferFactory: {
        createVertexBuffer: () => ({ update: (_d: unknown, offset: number, length: number) => uploads.push([offset, length]), dispose: () => { buffersDisposed++; } }),
        createIndexBuffer: () => ({ dispose: () => { buffersDisposed++; } }),
    },
    textureFactory: { createEmpty: () => { defaultTexture = { size: vec2.fromValues(1, 1), name: "white", disposed: false, dispose() { this.disposed = true; } }; return defaultTexture; } },
    cameraFactory: { createDefaultOrthographicCamera: () => ({ projectionViewBuffer: defaultCameraBuffer, dispose: () => {} }) },
    renderPipelineFactory: {
        createSpriteRenderPipeline: (buffer: unknown) => {
            const pipeline = new FakePipeline(buffer);
            created.push(pipeline);
            return pipeline;
        },
    },
    renderer: {
        addOnResizedListener: (listener: unknown) => resizeListeners.push(listener),
        removeOnResizedListener: (listener: unknown) => resizeListeners.splice(resizeListeners.indexOf(listener), 1),
    },
    addOnFrameEndListener: (listener: () => void) => frameEndListeners.push(listener),
    removeOnFrameEndListener: (listener: () => void) => frameEndListeners.splice(frameEndListeners.indexOf(listener), 1),
} as unknown as IFramework;

const texture = (name: string) => ({ size: vec2.fromValues(10, 10), name }) as unknown as ITexture2D;
const rect = new Rect(0, 0, 10, 10);
const color = Color.white();

/** Ends a frame the way the framework does, through its frame-end listeners. */
const frameEnd = (): void => {
    for (const listener of [...frameEndListeners]) {
        listener();
    }
};

const create = (descriptor: ISpriteBatchDescriptor = {}): SpriteBatch => {
    renders.length = 0;
    uploads.length = 0;
    created.length = 0;
    buffersDisposed = 0;
    resizeListeners.length = 0;
    frameEndListeners.length = 0;
    const batch = new SpriteBatch(framework, descriptor);
    batch.initialize();
    return batch;
};

describe("SpriteBatch", () => {
    it("draws every texture of a pass with its own range", () => {
        const batch = create();
        const a = texture("a");
        const b = texture("b");

        batch.begin();
        batch.drawRect(rect, color);
        batch.draw(a, rect, color);
        batch.draw(a, rect, color);
        batch.draw(b, rect, color);
        batch.end();

        expect(renders.map(r => [(r.texture as { name: string }).name, r.count, r.offset])).toEqual([
            ["white", 6, 0], ["a", 12, 6], ["b", 6, 18],
        ]);
        // The vertex buffer takes floats: 4 vertices per sprite, 9 floats per vertex.
        expect(uploads).toEqual([[0, 36], [36, 72], [108, 36]]);
        expect(renders.every(r => r.camera === defaultCameraBuffer)).toBe(true);
    });

    it("reuses pipelines for the same texture instead of creating one per sprite", () => {
        const batch = create();
        const a = texture("a");

        for (let frame = 0; frame < 3; frame++) {
            batch.begin();
            for (let i = 0; i < 5; i++) {
                batch.draw(a, rect, color);
            }
            batch.end();
            frameEnd();
        }

        expect(created.length).toBe(1);
        expect(renders.map(r => r.count)).toEqual([30, 30, 30]);
    });

    it("applies the sampler of the descriptor, also when a cached command is reused", () => {
        const sampler = { name: "sampler" };
        const batch = create({ sampler: sampler as never });
        const a = texture("a");

        for (let frame = 0; frame < 2; frame++) {
            batch.begin();
            batch.draw(a, rect, color);
            batch.end();
            frameEnd();
        }

        expect(created.length).toBe(1);
        expect(renders.map(r => r.sampler)).toEqual([sampler, sampler]);
    });

    it("uses the pipeline factory of the descriptor", () => {
        const custom: FakePipeline[] = [];
        const batch = create({
            createPipeline: () => {
                const pipeline = new FakePipeline({ name: "custom" });
                custom.push(pipeline);
                return pipeline as never;
            },
        });

        batch.begin();
        batch.draw(texture("a"), rect, color);
        batch.end();

        expect(created.length).toBe(0);
        expect(custom.length).toBe(1);
        expect(renders[0].pipeline).toBe(custom[0]);
    });

    it("disposes the pipelines, the buffer and the default texture, and removes the resize listener", () => {
        const batch = create();

        batch.begin();
        batch.draw(texture("a"), rect, color);
        batch.draw(texture("b"), rect, color);
        batch.end();
        expect(resizeListeners.length).toBe(1);
        expect(frameEndListeners.length).toBe(1);

        batch.dispose();

        expect(created.length).toBe(2);
        expect(created.every(p => p.disposed)).toBe(true);
        expect(buffersDisposed).toBe(2);
        expect(defaultTexture.disposed).toBe(true);
        expect(resizeListeners.length).toBe(0);
        expect(frameEndListeners.length).toBe(0);
    });

    it("disposes unused pipelines, and restarts ranges every frame", () => {
        const batch = create();
        const a = texture("a");
        const b = texture("b");

        batch.begin();
        batch.draw(a, rect, color);
        batch.draw(b, rect, color);
        batch.end();

        for (let i = 0; i < 700; i++) {
            batch.begin();
            batch.draw(b, rect, color);
            batch.end();
            frameEnd();
        }

        const [pipelineA, pipelineB] = created;
        expect(pipelineA.disposed).toBe(true);
        expect(pipelineB.disposed).toBe(false);
        expect(renders[renders.length - 1].offset).toBe(0);
    });

    it("throws for a missing texture", () => {
        const batch = create();
        batch.begin();
        expect(() => batch.draw(undefined as unknown as ITexture2D, rect, color)).toThrow("texture cannot be empty");
    });

    it("moves from created to initialized to disposed", () => {
        const batch = new SpriteBatch(framework, {});
        expect(batch.state).toBe(State.CREATED);

        batch.initialize();
        expect(batch.state).toBe(State.INITIALIZED);

        batch.dispose();
        expect(batch.state).toBe(State.DISPOSED);
    });

    it("throws when initialized twice or after dispose", () => {
        const batch = create();
        expect(() => batch.initialize()).toThrow("can only be initialized once");

        batch.dispose();
        expect(() => batch.initialize()).toThrow("can only be initialized once");
    });

    it("throws when disposed before initialize, and does nothing when disposed twice", () => {
        const batch = new SpriteBatch(framework, {});
        expect(() => batch.dispose()).toThrow("SpriteBatch.dispose: the sprite batch is not initialized");

        batch.initialize();
        batch.dispose();
        expect(() => batch.dispose()).not.toThrow();
        expect(batch.state).toBe(State.DISPOSED);
    });

    it("throws on begin, draw, drawRect and end unless initialized", () => {
        const a = texture("a");
        for (const batch of [new SpriteBatch(framework, {}), create()]) {
            if (batch.state === State.INITIALIZED) {
                batch.dispose();
            }
            expect(() => batch.begin()).toThrow("SpriteBatch.begin: the sprite batch is not initialized");
            expect(() => batch.draw(a, rect, color)).toThrow("SpriteBatch.draw: the sprite batch is not initialized");
            expect(() => batch.drawRect(rect, color)).toThrow("SpriteBatch.drawRect: the sprite batch is not initialized");
            expect(() => batch.end()).toThrow("SpriteBatch.end: the sprite batch is not initialized");
        }
    });
});
