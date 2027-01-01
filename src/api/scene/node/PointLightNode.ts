import {vec3} from "gl-matrix";
import {LightNode} from "./LightNode.ts";
import type {PointLight} from "../../lights/PointLight.ts";
import type {IFramework} from "../../IFramework.ts";
import type {Color} from "../../data/Color.ts";
import {CameraTransformUtilities} from "../../camera/CameraTransformUtilities.ts";
import type {GameTime} from "../../time/GameTime.ts";

/**
 * Puts a point light in the scene. Every active `PointLightNode` is applied.
 * The node's world position is the light position; {@link update} copies it into the light (the scene calls it each frame).
 * Setting colour, intensity or attenuation updates the light.
 *
 * @example
 * ```ts
 * const lamp = new PointLightNode(framework);
 * lamp.setPosition(vec3.fromValues(0, 2, 0));
 * scene.add(lamp);
 * ```
 *
 * @public
 */
export class PointLightNode extends LightNode {

    /** The point light. The scene reads it. */
    public readonly light: PointLight;

    private _lastTransformVersion = -1;

    /**
     * The constructor.
     * @param framework The framework; its lights factory creates the light.
     * @ai-generated
     */
    public constructor(framework: IFramework) {
        super();
        this.light = framework.lightsFactory.createPointLight();
    }

    /** @inheritDoc */
    public readonly typeName: string = "PointLightNode";

    /** The optional name. */
    public get name(): string | undefined {
        return this.light.name;
    }

    public set name(value: string | undefined) {
        this.light.name = value;
    }

    /** @inheritDoc */
    public get color(): Color {
        return this.light.color;
    }

    public set color(value: Color) {
        this.light.color = value;
    }

    /** @inheritDoc */
    public get intensity(): number {
        return this.light.intensity;
    }

    public set intensity(value: number) {
        this.light.intensity = value;
    }

    /** Constant attenuation term. */
    public get constant(): number {
        return this.light.constant;
    }

    public set constant(value: number) {
        this.light.constant = value;
    }

    /** Linear attenuation term. */
    public get linear(): number {
        return this.light.linear;
    }

    public set linear(value: number) {
        this.light.linear = value;
    }

    /** Quadratic attenuation term. */
    public get quadratic(): number {
        return this.light.quadratic;
    }

    public set quadratic(value: number) {
        this.light.quadratic = value;
    }

    /**
     * Moves the node to a world position (converted into the parent's space when its transform is parented).
     * @param position The world position.
     * @ai-generated
     */
    public setPosition(position: vec3): void {
        CameraTransformUtilities.setWorldPosition(this.transform, position);
    }

    /**
     * Gets the node's world position.
     * @param out The optional output vector.
     * @ai-generated
     */
    public getPosition(out: vec3 = vec3.create()): vec3 {
        const m = this.transform.modelMatrix;
        return vec3.set(out, m[12], m[13], m[14]);
    }

    /**
     * Copies the node's world position into the light, only when the transform changed since the last call.
     * @param _time The game time.
     * @ai-generated
     */
    public override update(_time: GameTime): void {
        const version = this.transform.version;
        if (version === this._lastTransformVersion) {
            return;
        }
        this._lastTransformVersion = version;
        this.getPosition(this.light.position);
    }
}
