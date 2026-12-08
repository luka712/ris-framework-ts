import type {Color} from "../data/Color.ts";

/**
 * The common interface of all lights. Lights are plain data; in a scene, a light node's transform drives them.
 * @public
 */
export interface ILight {

    /** The unique id of this light. */
    readonly id: number;

    /** The optional name for a light. */
    name?: string;

    /** The light colour. Alpha is ignored. */
    color: Color;

    /** Multiplies {@link color} when written to the lights buffer. */
    intensity: number;
}
