import {Node} from "./Node.ts";
import {Transform} from "../Transform.ts";

/**
 * A node with a {@link Transform}. Adding a child node does not parent transforms;
 * use {@link Transform.addChild} for that.
 * @public
 */
export class Node3D extends Node {

    /** The transform. Camera and mesh nodes share it with what they wrap; light nodes push it into their light. */
    public readonly transform: Transform;

    /**
     * The constructor.
     * @param transform The transform. Defaults to a new one.
     * @ai-generated
     */
    public constructor(transform: Transform = new Transform()) {
        super();
        this.transform = transform;
    }

    /** The node's type name. */
    public readonly typeName: string = "Node3D";
}
