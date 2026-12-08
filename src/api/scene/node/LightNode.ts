import {Node3D} from "./Node3D.ts";
import type {Color} from "../../data/Color.ts";


/**
 * Base for light nodes. Every active light node is applied by the scene; for ambient lights the last active one is used.
 * Property accessors forward to {@link light}.
 * @public
 */
export abstract class LightNode extends Node3D {

    /**
     * The constructor. The node has its own transform.
     */
    protected constructor() {
        super();
    }

    /** The light's intensity. */
    abstract intensity: number;

    /** The light colour. Alpha is ignored. */
    abstract color: Color;
}
