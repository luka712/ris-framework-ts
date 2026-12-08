import {mat4, quat, vec3} from "gl-matrix";
import type {GameTime} from "../time/GameTime.ts";

/**
 * Position, rotation and scale in the world (or relative to a parent {@link Transform}).
 *
 * The matrices are computed lazily: reading {@link modelMatrix} recomputes them when position, rotation or scale
 * changed (also through in-place edits), so {@link update} does not have to be called before the first render.
 * When this transform has a parent, {@link modelMatrix} is the world matrix `parent.modelMatrix * localMatrix`.
 * @public
 */
export class Transform {

    private readonly _children: Transform[] = [];
    private _parent?: Transform;

    private readonly _rotationQuat = quat.create();
    private readonly _localMatrix = mat4.create();
    private readonly _worldMatrix = mat4.create();
    // Cached copies to detect in-place edits; NaN forces the first computation.
    private readonly _lastPosition = vec3.fromValues(NaN, NaN, NaN);
    private readonly _lastRotation = vec3.create();
    private readonly _lastScale = vec3.create();
    private _localVersion = 0;

    /**
     * The constructor.
     */
    public constructor() {
        this.position = vec3.fromValues(0, 0, 0);
        this.rotation = vec3.fromValues(0, 0, 0);
        this.scale = vec3.fromValues(1, 1, 1);
    }

    /** The child transforms. */
    public get children(): readonly Transform[] {
        return this._children;
    }

    /** The parent transform, if any. */
    public get parent(): Transform | undefined {
        return this._parent;
    }

    /**
     * Adds a child. It is removed from its previous parent first. Adding an existing child does nothing.
     * @param child The child to add.
     * @throws Error when adding the transform to itself or to one of its descendants.
     */
    public addChild(child: Transform): void {
        if (child._parent === this) {
            return;
        }
        for (let t: Transform | undefined = this; t; t = t._parent) {
            if (t === child) {
                throw new Error("Transform.addChild: a transform cannot be added to itself or to one of its descendants.");
            }
        }
        child._parent?.removeChild(child);
        child._parent = this;
        child._localVersion++;
        this._children.push(child);
    }

    /**
     * Removes a child.
     * @param child The child to remove.
     * @returns True when it was a child of this transform.
     */
    public removeChild(child: Transform): boolean {
        const index = this._children.indexOf(child);
        if (index < 0) {
            return false;
        }
        this._children.splice(index, 1);
        child._parent = undefined;
        child._localVersion++;
        return true;
    }

    /** Position relative to the parent (the world, without one). Defaults to the origin. In-place edits are detected. */
    public position: vec3;

    /**
     * Euler rotation in radians, applied in Y, X, Z order (yaw, pitch, roll): `R = Ry * Rx * Rz`.
     * Defaults to (0, 0, 0). In-place edits are detected.
     */
    public rotation: vec3;

    /** Scale. Defaults to (1, 1, 1). In-place edits are detected. */
    public scale: vec3;

    /** The local matrix'T * R * S`, recomputed only when position, rotation or scale changed. */
    public get localMatrix(): mat4 {
        if (!vec3.exactEquals(this._lastPosition, this.position)
            || !vec3.exactEquals(this._lastRotation, this.rotation)
            || !vec3.exactEquals(this._lastScale, this.scale)) {
            vec3.copy(this._lastPosition, this.position);
            vec3.copy(this._lastRotation, this.rotation);
            vec3.copy(this._lastScale, this.scale);
            const q = quat.identity(this._rotationQuat);
            quat.rotateY(q, q, this.rotation[1]);
            quat.rotateX(q, q, this.rotation[0]);
            quat.rotateZ(q, q, this.rotation[2]);
            mat4.fromRotationTranslationScale(this._localMatrix, q, this.position, this.scale);
            this._localVersion++;
        }
        return this._localMatrix;
    }

    /**
     * A number that changes whenever this transform's world matrix may have changed: its position, rotation or scale
     * was edited, it was reparented, or an ancestor's was. Compare it with a stored value to skip work when nothing moved.
     * Reading it refreshes the matrices of this transform and its ancestors.
     * @ai-generated
     */
    public get version(): number {
        void this.localMatrix;
        return this._parent ? this._localVersion + this._parent.version : this._localVersion;
    }

    /**
     * The model (world) matrix: {@link localMatrix}, or `parent.modelMatrix * localMatrix` when this transform
     * has a parent. Always the same matrix object for a transform without a parent.
     */
    public get modelMatrix(): mat4 {
        const parent = this._parent;
        if (parent) {
            return mat4.multiply(this._worldMatrix, parent.modelMatrix, this.localMatrix);
        }
        return this.localMatrix;
    }

    /**
     * Updates this transform and its children, recomputing the matrices if needed.
     * Optional: the matrices are computed lazily.
     * @param gameTime The {@link GameTime}
     */
    public update(gameTime: GameTime): void {
        void this.modelMatrix;
        for (const child of this._children) {
            child.update(gameTime);
        }
    }
}
