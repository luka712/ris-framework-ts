import {vec3} from "gl-matrix";
import {LightNode} from "./LightNode.ts";
import type {DirectionalLight} from "../../lights/DirectionalLight.ts";
import type {IFramework} from "../../IFramework.ts";
import type {Color} from "../../data/Color.ts";
import {CameraTransformUtilities} from "../../camera/CameraTransformUtilities.ts";
import type {GameTime} from "../../time/GameTime.ts";

const _target = vec3.create();

/**
 * Puts a directional light in the scene. Every active `DirectionalLightNode` is applied.
 * The light travels along the node's world forward (-Z); {@link update} copies it into the light
 * (the scene calls it each frame). Position and scale are ignored. Setting colour, intensity or name updates the light.
 *
 * @example
 * ```ts
 * const sun = new DirectionalLightNode(framework);
 * sun.setDirection([-0.4, -0.6, 1]);
 * sun.intensity = 0.8;
 * scene.add(sun);
 * ```
 *
 * @public
 */
export class DirectionalLightNode extends LightNode {

    /** The directional light. The scene reads it. */
    public readonly light: DirectionalLight;

    private _lastTransformVersion = -1;

    /**
     * The constructor.
     * @param framework The framework; its lights factory creates the light.
     * @ai-generated
     */
    public constructor(framework: IFramework) {
        super();
        this.light = framework.lightsFactory.createDirectionalLight();
        // Aim the node along the light's default direction.
        this.setDirection(this.light.direction);
    }

    /** @inheritDoc */
    public readonly typeName: string = "DirectionalLightNode";

    /** The optional name. */
    public get name(): string | undefined {
        return this.light.name;
    }

    public set name(value: string | undefined) {
        this.light.name = value;
    }

    /** The light colour. Alpha is ignored. */
    public get color(): Color {
        return this.light.color;
    }

    public set color(value: Color) {
        this.light.color = value;
    }

    /** Multiplies {@link color} when written to the lights buffer. */
    public get intensity(): number {
        return this.light.intensity;
    }

    public set intensity(value: number) {
        this.light.intensity = value;
    }

    /**
     * Rotates the node so the light travels along a world-space direction
     * (converted into the parent's space when its transform is parented). A zero vector leaves the rotation unchanged.
     * @param direction The world direction; it does not need to be normalized.
     * @ai-generated
     */
    public setDirection(direction: vec3): void {
        const m = this.transform.modelMatrix;
        vec3.set(_target, m[12] + direction[0], m[13] + direction[1], m[14] + direction[2]);
        CameraTransformUtilities.aimTransform(this.transform, _target, [0, 1, 0]);
    }

    /**
     * Gets the node's world forward (-Z), the direction in which the light travels (unit length).
     * @param out The optional output vector.
     * @ai-generated
     */
    public getDirection(out: vec3 = vec3.create()): vec3 {
        return CameraTransformUtilities.forwardFromWorld(out, this.transform.modelMatrix);
    }

    /**
     * Copies the node's world forward into the light, only when the transform changed since the last call.
     * @param _time The game time.
     * @ai-generated
     */
    public override update(_time: GameTime): void {
        const version = this.transform.version;
        if (version === this._lastTransformVersion) {
            return;
        }
        this._lastTransformVersion = version;
        this.getDirection(this.light.direction);
    }
}
