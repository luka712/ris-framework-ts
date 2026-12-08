import {
    AmbientLight,
    Color,
    DirectionalLight,
    PointLight,
    type AmbientLightDescriptor,
    type DirectionalLightDescriptor,
    type PointLightDescriptor,
    type LightsFactory,
    type IFramework,
    type LightsBuffer,
    type LightsBufferDescriptor,
} from "../../api/index.ts";
import {WebGlLightsBuffer} from "./WebGlLightsBuffer.ts";

/** A WebGL light factory. */
export class WebGlLightsFactory implements LightsFactory {

    /** The colour used when no descriptor is given. */
    public static readonly DEFAULT_COLOR = new Color(0.1, 0.1, 0.1);

    /**
     * The constructor.
     * @param _framework The framework.
     */
    public constructor(private readonly _framework: IFramework) {
    }

    /** @inheritDoc */
    public createAmbientLight(desc?: AmbientLightDescriptor): AmbientLight {
        return new AmbientLight({...desc, color: desc?.color ?? WebGlLightsFactory.DEFAULT_COLOR});
    }

    /**
     * @inheritDoc
     * @ai-generated
     */
    public createDirectionalLight(desc?: DirectionalLightDescriptor): DirectionalLight {
        return new DirectionalLight(desc);
    }

    /**
     * @inheritDoc
     * @ai-generated
     */
    public createPointLight(desc?: PointLightDescriptor): PointLight {
        return new PointLight(desc);
    }

    /** @inheritDoc */
    public __createLightsBuffer(desc?: LightsBufferDescriptor): LightsBuffer {
        return new WebGlLightsBuffer(this._framework, desc);
    }
}
