import {Node3D} from "./Node3D.ts";
import type {ICamera} from "../../camera/ICamera.ts";

/**
 * Puts a camera in the scene. The scene uses the last active `CameraNode3D` in hierarchy order.
 * The node shares the camera's transform and does not dispose the camera.
 *
 * @example
 * ```ts
 * const camera = framework.cameraFactory.createPerspectiveCamera({position: [0, 0, 3]});
 * scene.add(new CameraNode3D(camera));
 * ```
 *
 * @public
 */
export class CameraNode3D extends Node3D {

    /**
     * The constructor.
     * @param camera The camera. Call `camera.update(time)` yourself; the scene only hands it to the materials.
     * @ai-generated
     */
    public constructor(public readonly camera: ICamera) {
        super(camera.transform);
    }
}
