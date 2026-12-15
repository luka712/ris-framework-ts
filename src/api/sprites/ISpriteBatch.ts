import type {ITexture2D} from "../gpu/texture/ITexture2D.ts";
import {Rect} from "../data/Rect.ts";
import {Color} from "../data/Color.ts";
import {vec2} from "gl-matrix"
import type {IDisposable} from "../core/IDisposable.ts";
import type {ISpriteRenderPipeline} from "../gpu/rendering/render-pipelines/sprite/ISpriteRenderPipeline.ts";
import type {ISampler} from "../gpu/sampler/ISampler.ts";
import type {State} from "../data/State.ts";

/** The sprite batch descriptor. */
export interface ISpriteBatchDescriptor {

    /**
     * The function to create the sprite pipeline.
     * If not set, a default constructor method is used.
     */
    createPipeline?: () => ISpriteRenderPipeline;

    /** The sampler to use for the sprite batch. Overrides the pipeline's sampler. */
    sampler?: ISampler;
}

/** The sprite batch */
export interface ISpriteBatch extends IDisposable {

    /** The lifecycle state. */
    readonly state: State;

    /** Initializes the sprite batch. Called by the framework.*/
    initialize(): void;

    /** Begins the sprite batch. */
    begin(): void;

    /**
     * Draws the un-textured rectangle.
     * @param drawRect The rectangle.
     * @param color The color.
     * @param rotation The rotation of rectangle.
     * @param rotationOrigin The rotation origin.
     */
    drawRect(drawRect: Rect, color: Color, rotation?: number, rotationOrigin?: vec2): void;

    /**
     * Draws a sprite.
     * @param texture - The texture to draw.
     * @param drawRect - The draw rectangle.
     * @param color - The color.
     * @param sourceRect - The source rectangle that selects part of the texture to draw.
     * @param rotation - The rotation of a sprite in clockwise order.
     * @param rotationOrigin - The origin for a rotation.
     * @param layerDepth - The layer depth. By default, it is 0.
     */
    draw(texture: ITexture2D,
         drawRect: Rect,
         color: Color,
         sourceRect?: Rect,
         rotation?: number,
         rotationOrigin?: vec2,
         layerDepth?: number): void;

    /**Ends the sprite batch.*/
    end(): void;
}
