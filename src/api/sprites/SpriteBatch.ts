import {vec2, vec3} from "gl-matrix";
import {
    type IFramework,
    type ITexture2D,
    type ISpriteBatch,
    Color,
    Rect,
    type ISpriteRenderPipeline,
    type ISpriteBatchDescriptor,
    type IOrthographicCamera,
    type ISampler,
    type IUniformBuffer,
    State,
} from "../index.ts";
import {SpriteBatchBuffer} from "./SpriteBatchBuffer.ts";

/**
 * A contiguous range of sprites in the shared buffer that share one pipeline and one texture.
 * Pending sprites are always flushed with {@link SpriteBatch.end} before another command becomes current.
 */
interface ISpriteBatchDrawCommand {

    /** Pipeline used for this range. */
    pipeline: ISpriteRenderPipeline;

    /** The sampler the pipeline was created with, used when the descriptor has no sampler. */
    defaultSampler: ISampler | undefined;

    /** First sprite instance index (inclusive). */
    start: number;

    /** Last sprite instance index (exclusive). */
    count: number;

    /** Number of frames that this command was skipped. */
    skippedFrames: number;
}


/** A draw command's pipeline is disposed after it goes unused for this many frames. Roughly 10 seconds at 60 FPS. */
const DISPOSE_AFTER_FRAMES = 600;

/** A sprite batch implementation backed by a single {@link SpriteBatchBuffer}. */
export class SpriteBatch implements ISpriteBatch {
    private readonly _tempPosition = vec3.create();
    private readonly _tempSize = vec2.create();
    private readonly _tempSourceRect = new Rect(0, 0, 0, 0);

    private _state = State.CREATED;

    private _descriptor: ISpriteBatchDescriptor = null!;

    /** Creates a sprite pipeline for a texture. From the descriptor, or the default one. */
    private _createPipeline: () => ISpriteRenderPipeline = null!;

    /** Draw commands keyed by their texture. */
    private readonly _drawCommands = new Map<ITexture2D, ISpriteBatchDrawCommand>();

    /** The command that receives sprites. Null until the first sprite of a pass. */
    private _currentDrawCommand: ISpriteBatchDrawCommand | null = null;

    private _instanceCount = 0;

    private readonly _buffer: SpriteBatchBuffer;

    /**
     * The default camera to use.
     * If a projection view descriptor is provided, it overrides the default camera, and it is never created.
     */
    private _defaultCamera: IOrthographicCamera | null = null;

    /**
     * The projection view buffer to use for the sprite batch.
     * It can be provided by the descriptor or created from the default camera.
     * If provided, it overrides the default camera.
     */
    private _projectionViewBuffer: IUniformBuffer | null = null;

    /** Keeps the default camera in sync with the renderer size. */
    private readonly _onResized = (_: unknown, size: vec2): void => {
        this._defaultCamera!.right = size[0];
        this._defaultCamera!.bottom = size[1];
        this._defaultCamera!.updateBuffers();
    };

    /**
     * The default texture to use for texture-less draw calls.
     * White so color multiplication works correctly.
     */
    private _defaultTexture: ITexture2D = null!;

    /**
     * The constructor.
     * @param _framework The framework.
     * @param descriptor The sprite batch descriptor.
     */
    public constructor(private readonly _framework: IFramework, descriptor: ISpriteBatchDescriptor) {
        this._buffer = new SpriteBatchBuffer(this._framework);
        this._descriptor = descriptor;
    }

    /** @inheritdoc */
    public get state(): State {
        return this._state;
    }

    /** Throws unless the sprite batch is initialized. */
    private _ensureInitialized(method: string): void {
        if (this._state !== State.INITIALIZED) {
            throw new Error("SpriteBatch." + method + ": the sprite batch is not initialized (state " + State[this._state] + ").");
        }
    }

    /** Throws when a rotation is given, since rotation is not implemented yet. */
    private _validateRotation(rotation: number): void {
        if (rotation !== 0) {
            throw new Error(`SpriteBatch: rotation is not implemented yet; pass 0 (got ${rotation}).`);
        }
    }

    private _validateTexture(texture?: ITexture2D): void {
        if (!texture) {
            throw new Error(`SpriteBatch: texture cannot be empty; pass an initialized ITexture2D (got ${texture}).`);
        }
    }

    private _assignPipelineProperties(drawCmd: ISpriteBatchDrawCommand, texture: ITexture2D) {
        const pipeline = drawCmd.pipeline;
        pipeline.spriteTexture = texture;
        // Assign the sampler of the descriptor, or the sampler the pipeline was created with.
        pipeline.textureSampler = this._descriptor.sampler ?? drawCmd.defaultSampler;
    }

    /**
     * Makes the draw command for the texture.
     * When the texture changes, the sprites queued so far are flushed with {@link end}.
     * Pipelines are cached per texture, so they are not rebuilt on every switch.
     */
    private _ensureDrawCommand(texture: ITexture2D): void {

        // If the current draw command matches the texture, do nothing. Otherwise, we have to draw and switch.
        if (this._currentDrawCommand && this._currentDrawCommand.pipeline.spriteTexture == texture) {
            return;
        }

        // Draw what was queued with the previous command before anything is re-bound.
        this.end();

        // Find matching draw command.
        let drawCmd = this._drawCommands.get(texture);

        if (!drawCmd) {
            const pipeline = this._createPipeline();

            drawCmd = {
                pipeline,
                defaultSampler: pipeline.textureSampler,
                // Set below for both new and cached commands.
                start: 0,
                count: 0,
                skippedFrames: 0,
            };
            this._drawCommands.set(texture, drawCmd);
        }

        drawCmd.start = this._instanceCount;
        drawCmd.count = 0;
        drawCmd.skippedFrames = 0;
        this._assignPipelineProperties(drawCmd, texture);
        this._currentDrawCommand = drawCmd;
    }

    private _writeSprite(
        texture: ITexture2D,
        position: vec3,
        size: vec2,
        color: Color,
        u0 = 0, v0 = 0, u1 = 1, v1 = 1): void {

        this._ensureDrawCommand(texture);

        if (!this._buffer.writeSprite(this._instanceCount, position, size, color, u0, v0, u1, v1)) {
            return;
        }

        this._currentDrawCommand!.count++;
        this._instanceCount++;
    }

    /** @inheritDoc */
    public initialize(): void {
        if (this._state !== State.CREATED) {
            throw new Error("SpriteBatch.initialize: the sprite batch can only be initialized once (state " + State[this._state] + ").");
        }

        this._buffer.initialize();
        this._defaultTexture = this._framework.textureFactory.createEmpty(vec2.fromValues(1, 1), Color.white());
        this._projectionViewBuffer = this._descriptor.projectionViewBuffer ?? null;

        if(!this._projectionViewBuffer){
            this._defaultCamera = this._framework.cameraFactory.createDefaultOrthographicCamera();
            this._projectionViewBuffer = this._defaultCamera.projectionViewBuffer;

            // Only the default camera follows the renderer size.
            this._framework.renderer.addOnResizedListener(this._onResized);
        }

        // Use the pipeline factory of the descriptor, or the default one.
        this._createPipeline = this._descriptor.createPipeline ?? (() => {
            return this._framework.renderPipelineFactory.createSpriteRenderPipeline(this._projectionViewBuffer!);
        });

        this._framework.addOnFrameEndListener(this._onFrameEnd);

        this._state = State.INITIALIZED;
    }

    /** @inheritDoc */
    public begin(): void {
        this._ensureInitialized("begin");
        this.end();

        // The next sprite looks up its draw command again.
        this._currentDrawCommand = null;
    }

    /** @inheritDoc */
    public drawRect(drawRect: Rect, color: Color, rotation = 0, _rotationOrigin?: vec2): void {
        this._ensureInitialized("drawRect");
        this._validateRotation(rotation);
        this._tempPosition[0] = drawRect.x;
        this._tempPosition[1] = drawRect.y;
        this._tempPosition[2] = 0;
        this._tempSize[0] = drawRect.width;
        this._tempSize[1] = drawRect.height;

        this._writeSprite(this._defaultTexture, this._tempPosition, this._tempSize, color);
    }

    /** @inheritDoc */
    public draw(
        texture: ITexture2D,
        drawRect: Rect,
        color: Color,
        sourceRect?: Rect,
        rotation = 0,
        _rotationOrigin?: vec2,
        layerDepth = 0): void {
        this._ensureInitialized("draw");
        this._validateRotation(rotation);

        this._validateTexture(texture);

        if (!sourceRect) {
            sourceRect = this._tempSourceRect;
            sourceRect.x = 0;
            sourceRect.y = 0;
            sourceRect.width = texture.size[0];
            sourceRect.height = texture.size[1];
        }

        const u0 = sourceRect.x / texture.size[0];
        const v0 = sourceRect.y / texture.size[1];
        const u1 = (sourceRect.x + sourceRect.width) / texture.size[0];
        const v1 = (sourceRect.y + sourceRect.height) / texture.size[1];

        this._tempPosition[0] = drawRect.x;
        this._tempPosition[1] = drawRect.y;
        this._tempPosition[2] = layerDepth;
        this._tempSize[0] = drawRect.width;
        this._tempSize[1] = drawRect.height;

        this._writeSprite(texture, this._tempPosition, this._tempSize, color, u0, v0, u1, v1);
    }

    /** @inheritDoc */
    public end(): void {
        this._ensureInitialized("end");

        const drawCmd = this._currentDrawCommand;

        // Nothing to draw.
        if (!drawCmd || drawCmd.count === 0) {
            return;
        }

        // The buffer upload is in vertices (4 per sprite), rendering is in indices (6 per sprite).
        this._buffer.applyChanges(drawCmd.start * 4, drawCmd.count * 4);
        drawCmd.pipeline.render(this._buffer.vertexBuffer, this._buffer.indexBuffer, drawCmd.count * 6, drawCmd.start * 6);

        // Sprites drawn after this continue behind the ones just drawn.
        drawCmd.start += drawCmd.count;
        drawCmd.count = 0;
    }

    /** Called by the framework at the end of each frame. */
    private readonly _onFrameEnd = (): void => {

        for (const [texture, drawCmd] of this._drawCommands) {
            drawCmd.start = 0;
            drawCmd.count = 0;
            drawCmd.skippedFrames++;

            if (drawCmd.skippedFrames > DISPOSE_AFTER_FRAMES) {
                drawCmd.pipeline.dispose();
                this._drawCommands.delete(texture);
            }
        }

        // The current command may just have been dropped. The next pass looks it up again.
        this._currentDrawCommand = null;

        this._buffer.resize();
        this._instanceCount = 0;
    }

    /**
     * Disposes the cached pipelines, the buffer, the default texture and the default camera, and removes the resize and frame-end listeners.
     * @ai-generated
     */
    public dispose(): void {
        // Disposing twice does nothing, like the other framework resources.
        if (this._state === State.DISPOSED) {
            return;
        }
        if (this._state !== State.INITIALIZED) {
            throw new Error("SpriteBatch.dispose: the sprite batch is not initialized (state " + State[this._state] + ").");
        }

        for (const drawCmd of this._drawCommands.values()) {
            drawCmd.pipeline.dispose();
        }
        this._drawCommands.clear();
        this._currentDrawCommand = null;

        this._buffer.dispose();
        this._defaultTexture.dispose();
        // A given projection view buffer belongs to the caller, so only the default camera is disposed.
        if (this._defaultCamera) {
            this._defaultCamera.dispose();
            this._defaultCamera = null;
            this._framework.renderer.removeOnResizedListener(this._onResized);
        }
        this._framework.removeOnFrameEndListener(this._onFrameEnd);

        this._state = State.DISPOSED;
    }
}
