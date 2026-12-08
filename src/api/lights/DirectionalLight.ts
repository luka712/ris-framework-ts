import {vec3} from "gl-matrix";
import {Color} from "../data/Color.ts";
import {createLightId} from "./LightId.ts";
import type {ILight} from "./ILight.ts";

/** The descriptor for a directional light. All fields are optional. */
export interface DirectionalLightDescriptor {
    /** The unique id. Assigned automatically when omitted. */
    id?: number;

    /** The optional name for a light. */
    name?: string;

    /** The light colour. Alpha is ignored. Defaults to white. */
    color?: Color;

    /** Multiplies the colour. Defaults to 1. */
    intensity?: number;

    /** The world direction in which the light travels; normalized when copied. Defaults to straight down, (0, -1, 0). */
    direction?: vec3;
}

/**
 * The directional light. Plain data: it has no GPU resources.
 * The light travels along {@link direction}. In a scene, `DirectionalLightNode` writes the node's world forward (-Z) into it.
 * @public
 */
export class DirectionalLight implements ILight {

    /**
     * The constructor.
     * @param descriptor The optional descriptor. Colour and direction are copied.
     */
    public constructor(descriptor?: DirectionalLightDescriptor) {
        this.id = descriptor?.id ?? createLightId();
        this.name = descriptor?.name;
        this.color = descriptor?.color?.copy() ?? Color.white();
        this.intensity = descriptor?.intensity ?? 1;
        this.direction = vec3.normalize(vec3.create(), descriptor?.direction ?? [0, -1, 0]);
    }

    /** The unique id of this light. */
    public readonly id: number;

    /** The optional name for a light. */
    public name?: string;

    /** The light colour. Alpha is ignored. */
    public color: Color;

    /** Multiplies {@link color} when written to the lights buffer. */
    public intensity: number;

    /** The world direction in which the light travels. Keep it unit length. */
    public direction: vec3;
}
