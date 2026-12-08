import type {AmbientLight, AmbientLightDescriptor} from "./AmbientLight.ts";
import type {DirectionalLight, DirectionalLightDescriptor} from "./DirectionalLight.ts";
import type {PointLight, PointLightDescriptor} from "./PointLight.ts";
import type {LightsBuffer, LightsBufferDescriptor} from "./LightsBuffer.ts";

/** The light factory */
export interface LightsFactory {

    /**
     * Creates the ambient light.
     * @param desc The descriptor for ambient light. The colour defaults to a dim grey; the id is assigned automatically.
     */
    createAmbientLight(desc?: AmbientLightDescriptor): AmbientLight;

    /**
     * Creates a directional light.
     * @param desc The optional descriptor; omitted fields use the {@link DirectionalLight} defaults.
     */
    createDirectionalLight(desc?: DirectionalLightDescriptor): DirectionalLight;

    /**
     * Creates a point light.
     * @param desc The optional descriptor; omitted fields use the {@link PointLight} defaults.
     */
    createPointLight(desc?: PointLightDescriptor): PointLight;

    /**
     * Creates a lights buffer, which owns the uniform buffer with all lights for shaders.
     * @param desc The optional descriptor with the initial lights and directional light count.
     */
    __createLightsBuffer(desc?: LightsBufferDescriptor): LightsBuffer;

}
