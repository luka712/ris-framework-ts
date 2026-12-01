import {LightNode} from "./LightNode.ts";
import type {AmbientLight} from "../../lights/AmbientLight.ts";
import type {IFramework} from "../../IFramework.ts";
import type {Color} from "../../data/Color.ts";

/**
 * Puts an ambient light in the scene. The last active `AmbientLightNode` is used; without one, the scene's default ambient is used.
 * The node's transform has no effect on ambient lighting.
 * Setting {@link color}, {@link intensity} or {@link name} updates the light.
 * @public
 */
export class AmbientLightNode extends LightNode {

    private readonly _ambientLight: AmbientLight;

    /**
     * The constructor.
     * @param framework The framework.
     */
    public constructor(framework: IFramework) {
        super();
        this._ambientLight = framework.lightsFactory.createAmbientLight();
    }

    /** @inheritDoc */
    public readonly typeName: string = "AmbientLightNode";

    /**
     * The ambient light. The scene reads it.
     * @ai-generated
     */
    public get light(): AmbientLight {
        return this._ambientLight;
    }

    /** @inheritDoc */
    public get color(): Color {
        return this._ambientLight.color;
    }

    public set color(value: Color) {
        this._ambientLight.color = value;
    }

    /** @inheritDoc */
    public get intensity(): number {
        return this._ambientLight.intensity;
    }

    public set intensity(value: number) {
        this._ambientLight.intensity = value;
    }
}
