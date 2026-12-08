import {vec3} from "gl-matrix";
import {Color} from "../data/Color.ts";
import {createLightId} from "./LightId.ts";
import type {ILight} from "./ILight.ts";

/** The descriptor for a point light. All fields are optional. */
export interface PointLightDescriptor {
    /** The unique id. Assigned automatically when omitted. */
    id?: number;

    /** The optional name for a light. */
    name?: string;

    /** The light colour. Alpha is ignored. Defaults to white. */
    color?: Color;

    /** Multiplies the colour. Defaults to 1. */
    intensity?: number;

    /** The world position. Defaults to the origin. */
    position?: vec3;

    /** Constant attenuation term. Defaults to 1. */
    constant?: number;

    /** Linear attenuation term. Defaults to 0.09 (about 50 units of range). */
    linear?: number;

    /** Quadratic attenuation term. Defaults to 0.032 (about 50 units of range). */
    quadratic?: number;
}

/**
 * The point light. Plain data: it has no GPU resources.
 * In a scene, `PointLightNode` writes the node's world position into {@link position}.
 * Attenuation is `1 / (constant + linear * d + quadratic * d²)` for distance `d`.
 * @public
 */
export class PointLight implements ILight {

    /** The default constant attenuation. */
    public static readonly DEFAULT_CONSTANT = 1;

    /** The default linear attenuation. */
    public static readonly DEFAULT_LINEAR = 0.09;

    /** The default quadratic attenuation. */
    public static readonly DEFAULT_QUADRATIC = 0.032;

    /**
     * The constructor.
     * @param descriptor The optional descriptor. Colour and position are copied.
     */
    public constructor(descriptor?: PointLightDescriptor) {
        this.id = descriptor?.id ?? createLightId();
        this.name = descriptor?.name;
        this.color = descriptor?.color?.copy() ?? Color.white();
        this.intensity = descriptor?.intensity ?? 1;
        this.position = vec3.clone(descriptor?.position ?? [0, 0, 0]);
        this.constant = descriptor?.constant ?? PointLight.DEFAULT_CONSTANT;
        this.linear = descriptor?.linear ?? PointLight.DEFAULT_LINEAR;
        this.quadratic = descriptor?.quadratic ?? PointLight.DEFAULT_QUADRATIC;
    }

    /** The unique id of this light. */
    public readonly id: number;

    /** The optional name for a light. */
    public name?: string;

    /** The light colour. Alpha is ignored. */
    public color: Color;

    /** Multiplies {@link color} when written to the lights buffer. */
    public intensity: number;

    /** The world position. */
    public position: vec3;

    /** Constant attenuation term. */
    public constant: number;

    /** Linear attenuation term. */
    public linear: number;

    /** Quadratic attenuation term. */
    public quadratic: number;
}
