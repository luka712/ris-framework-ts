import {vec2, vec3} from "gl-matrix";
import {
    type IFramework,
    type ITexture2D,
    type ISpriteBatch,
    Color,
    Rect,
    type ISpriteRenderPipeline,
    type ISpriteBatchPassDescriptor,
} from "../index.ts";
import {SpriteBatchBuffer} from "./SpriteBatchBuffer.ts";

/**
 * A contiguous range of sprites in the shared buffer that share one pipeline.
 * Texture and sampler live on the pipeline — mutating them later would affect
 * every queued command that references the same pipeline instance, so each
 * texture+sampler pair gets its own cached pipeline.
 */
interface ISpriteBatchDrawCommand {

    /** Pipeline used for this range (already bound to the correct texture/sampler). */
    pipeline: ISpriteRenderPipeline;

    /** The pipeline was user-defined. */
    userDefinedPipeline: boolean;

    /** First sprite instance index (inclusive). */
    start: number;

    /** Last sprite instance index (exclusive). */
    count: number;

    /** Number of frames that this command was skipped. */
    skippedFrames: number;
}

/** Texture is disposed after this many frames. Roughly after 10 minutes if 60 FPS. */
const DISPOSE_AFTER_FRAMES = 600;

/** A sprite batch implementation backed by a single {@link SpriteBatchBuffer}. */
export class SpriteBatch implements ISpriteBatch {
    static ZERO_VECTOR = vec2.fromValues(0, 0);
    static CENTER_VECTOR = vec2.fromValues(0.5, 0.5);

    private readonly _tempPosition = vec3.create();
    private readonly _tempSize = vec2.create();
    private readonly _tempSourceRect = new Rect(0, 0, 0, 0);

    private _defaultPipeline: ISpriteRenderPipeline = null!;

    private _currentDescriptor: ISpriteBatchPassDescriptor = null!;
    private _defaultDescriptor: ISpriteBatchPassDescriptor = null!;

    private _drawCommands: Array<ISpriteBatchDrawCommand | null> = [];
    private _defaultDrawCommand: ISpriteBatchDrawCommand = null!;
    private _currentDrawCommand: ISpriteBatchDrawCommand = null!;

    private _instanceCount = 0;

    private readonly _buffer: SpriteBatchBuffer;

    /**
     * The default texture to use for texture-less draw calls.
     * White so color multiplication works correctly.
     */
    private _defaultTexture: ITexture2D = null!;

    private _userSetPipeline = false;

    /**
     * @param _framework The framework.
     */
    public constructor(private readonly _framework: IFramework) {
        this._buffer = new SpriteBatchBuffer(this._framework);
    }

    private _validateTexture(texture?: ITexture2D): void {
        if (!texture) {
            throw new Error(`SpriteBatch: texture cannot be empty; pass an initialized ITexture2D (got ${texture}).`);
        }
    }


    /**
     * Returns a cached pipeline for `texture` + sampler.
     * Created once per pair — avoids rebuilding a GPU pipeline on every switch,
     * while keeping texture stable on each queued draw command.
     */
    private _getOrCreatePipeline(texture: ITexture2D): ISpriteRenderPipeline {

        let pipeline = this._currentDescriptor.pipeline;
        const sampler = this._currentDescriptor.sampler;
        const camera = this._currentDescriptor.camera;

        if (!pipeline || pipeline.spriteTexture !== texture) {
            pipeline = this._framework.renderPipelineFactory.createSpriteRenderPipeline(
                this._defaultPipeline.projectionViewBuffer);
            pipeline.spriteTexture = texture;
        }

        if (sampler) {
            pipeline.textureSampler = sampler;
        }

        if (camera) {
            pipeline.projectionViewBuffer = camera.projectionViewBuffer;
        }

        return pipeline;
    }

    /**
     * Ensures the current draw command matches the pipeline for `texture` + sampler.
     * Starts a new command when the binding changes.
     */
    private _ensureDrawCommand(texture: ITexture2D) {

        const currentPipeline = this._currentDescriptor.pipeline;

        for (const drawCmd of this._drawCommands) {
            if (drawCmd!.pipeline == currentPipeline) {
                this._currentDrawCommand = drawCmd!;
                return;
            }
        }

        const drawCmd = {
            pipeline: this._getOrCreatePipeline(texture),
            start: this._instanceCount,
            count: 0,
            userDefinedPipeline: this._userSetPipeline,
            skippedFrames: 0,
        };

        this._currentDrawCommand = drawCmd;
        this._drawCommands.push(drawCmd);
        return drawCmd;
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

        this._currentDrawCommand.count++;
        this._instanceCount++;
    }

    /** @inheritDoc */
    public initialize(): void {
        this._buffer.initialize();
        this._defaultTexture = this._framework.textureFactory.createEmpty(vec2.fromValues(1, 1), Color.white());

        const defaultCamera = this._framework.cameraFactory.createDefaultOrthographicCamera();
        this._defaultPipeline = this._framework.renderPipelineFactory.createSpriteRenderPipeline(defaultCamera.projectionViewBuffer);
        this._defaultDescriptor = {
            camera: defaultCamera,
            pipeline: this._defaultPipeline,
        };
        this._currentDescriptor = this._defaultDescriptor;

        this._framework.renderer.addOnResizedListener((_, size) => {
            defaultCamera.right = size[0];
            defaultCamera.bottom = size[1];
            defaultCamera.updateBuffers();
        });

        this._defaultDrawCommand = {
            userDefinedPipeline: false,
            skippedFrames: 0,
            pipeline: this._defaultPipeline,
            start: 0,
            count: 0,
        }


        this._ensureDrawCommand(this._defaultTexture);
    }

    /** @inheritDoc */
    public begin(spriteBatchDescriptor?: ISpriteBatchPassDescriptor): void {
        this.end();

        // If pipeline is user-defined, set it.
        this._userSetPipeline = !!spriteBatchDescriptor?.pipeline;
        this._currentDescriptor = spriteBatchDescriptor ?? this._defaultDescriptor;
    }

    /** @inheritDoc */
    public drawRect(drawRect: Rect, color: Color, _rotation = 0, _rotationOrigin?: vec2): void {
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
        _rotation = 0,
        _rotationOrigin?: vec2,
        layerDepth = 0): void {

        this._validateTexture(texture);
        this._ensureDrawCommand(texture);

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

        const count = this._currentDrawCommand.count * 6;
        // Nothing to draw.
        if (count === 0) {
            return;
        }

        const start = this._currentDrawCommand.start * 6;
        const pipeline = this._currentDrawCommand.pipeline;

        this._buffer.applyChanges(start, count);

        const vertexBuffer = this._buffer.vertexBuffer;
        const indexBuffer = this._buffer.indexBuffer;
        pipeline.render(vertexBuffer, indexBuffer, count, start);
    }

    /** @inheritDoc */
    public frameEnd(): void {

        let refreshDrawCommands = false;
        for (let i = 0; i < this._drawCommands.length; i++) {
            const drawCmd = this._drawCommands[i];

            if (!drawCmd) {
                continue;
            }

            drawCmd.start = 0;
            drawCmd.count = 0;
            drawCmd.skippedFrames++;

            if (!drawCmd.userDefinedPipeline && drawCmd.skippedFrames > DISPOSE_AFTER_FRAMES) {
                // We can release pipeline if not the default one.
                if (drawCmd.pipeline !== this._defaultDrawCommand.pipeline) {
                    drawCmd.pipeline.dispose();
                    this._drawCommands[i] = null;
                    refreshDrawCommands = true;
                }
            }
        }

        // Remove null draw commands
        if (refreshDrawCommands) {
            this._drawCommands = this._drawCommands.filter(drawCmd => drawCmd !== null);
        }

        this._buffer.resize();
        this._instanceCount = 0;
    }
}
