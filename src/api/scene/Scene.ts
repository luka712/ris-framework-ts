import {AmbientLight} from "../lights/AmbientLight.ts";
import {DirectionalLight} from "../lights/DirectionalLight.ts";
import {PointLight} from "../lights/PointLight.ts";
import type {IDisposable} from "../core/IDisposable.ts";
import type {IFramework} from "../IFramework.ts";
import type {ICamera} from "../camera/ICamera.ts";
import type {GameTime} from "../time/GameTime.ts";
import {isLightsMaterial} from "../material/ILightsMaterial.ts";
import {ForwardBlinnPhongMaterial} from "../material/ForwardBlinnPhongMaterial.ts";
import {Node} from "./node/Node.ts";
import {CameraNode3D} from "./node/CameraNode3D.ts";
import {AmbientLightNode} from "./node/AmbientLightNode.ts";
import {DirectionalLightNode} from "./node/DirectionalLightNode.ts";
import {MeshNode} from "./node/MeshNode.ts";
import {PointLightNode} from "./node/PointLightNode.ts";
import {SkyboxNode} from "./node/SkyboxNode.ts";

/**
 * The scene: a tree of nodes under {@link root}. See `scene/README.md` for how it is assembled.
 * Call {@link update} once per frame and {@link render} in the render listener.
 *
 * @example
 * ```ts
 * const scene = new Scene(framework);
 * const camera = framework.cameraFactory.createPerspectiveCamera({position: [0, 0, 3]});
 * scene.add(new CameraNode3D(camera));
 * scene.add(new MeshNode(mesh));
 * const sun = new DirectionalLightNode(framework);
 * sun.setDirection([-0.4, -0.6, 1]);
 * scene.add(sun);
 * ```
 *
 * @public
 */
export class Scene implements IDisposable {

    private readonly _defaultAmbientLight: AmbientLight;
    private _ambientLight: AmbientLight;
    private _camera?: ICamera;
    private readonly _directionalLights: DirectionalLight[] = [];
    private readonly _pointLights: PointLight[] = [];
    private readonly _meshes: MeshNode[] = [];
    private readonly _skyboxes: SkyboxNode[] = [];
    private _disposed = false;

    /** The root node. Every node in the scene is a descendant of it. */
    public readonly root = new Node();

    /**
     * The constructor.
     * @param framework The framework. Its lights factory creates the ambient light used when no ambient `AmbientLightNode` is active.
     * @ai-generated
     */
    public constructor(framework: IFramework) {
        this._defaultAmbientLight = framework.lightsFactory.createAmbientLight();
        this._ambientLight = this._defaultAmbientLight;
    }

    /** The camera of the last active `CameraNode3D`, as of the last {@link update}. */
    public get camera(): ICamera | undefined {
        return this._camera;
    }

    /** The ambient light in use, as of the last {@link update}. */
    public get ambientLight(): AmbientLight {
        return this._ambientLight;
    }

    /** The active directional lights, as of the last {@link update}. */
    public get directionalLights(): readonly DirectionalLight[] {
        return this._directionalLights;
    }

    /** The active point lights, as of the last {@link update}. */
    public get pointLights(): readonly PointLight[] {
        return this._pointLights;
    }

    /** The active mesh nodes, as of the last {@link update}. */
    public get meshes(): readonly MeshNode[] {
        return this._meshes;
    }

    /** The active skybox nodes, as of the last {@link update}. */
    public get skyboxes(): readonly SkyboxNode[] {
        return this._skyboxes;
    }

    /**
     * Adds a node under {@link root}.
     * @param node The node.
     * @ai-generated
     */
    public add(node: Node): void {
        this.root.addChild(node);
    }

    /**
     * Removes a node from {@link root}. The node is not disposed.
     * @param node The node.
     * @returns True when it was a child of the root.
     * @ai-generated
     */
    public remove(node: Node): boolean {
        return this.root.removeChild(node);
    }

    /**
     * Walks the active nodes in hierarchy order, picks the camera, lights, meshes and skyboxes,
     * and gives the camera and lights to the materials.
     * @param time The game time, passed to every active node's `update`.
     * @throws Error when more directional or point lights are active than the Blinn-Phong material has slots for,
     * or when the camera is not initialized.
     * @ai-generated
     */
    public update(time: GameTime): void {
        this._collectAll(time);

        if (this._directionalLights.length > ForwardBlinnPhongMaterial.MAX_DIRECTIONAL_LIGHTS) {
            throw new Error(`Scene.update: ${this._directionalLights.length} directional lights are active; at most ${ForwardBlinnPhongMaterial.MAX_DIRECTIONAL_LIGHTS} are supported.`);
        }
        if (this._pointLights.length > ForwardBlinnPhongMaterial.MAX_POINT_LIGHTS) {
            throw new Error(`Scene.update: ${this._pointLights.length} point lights are active; at most ${ForwardBlinnPhongMaterial.MAX_POINT_LIGHTS} are supported.`);
        }
        const camera = this._camera;
        if (camera && (!camera.projectionViewBuffer || !camera.positionBuffer)) {
            throw new Error("Scene.update: the active camera is not initialized; call camera.initialize() (camera factories do).");
        }

        for (const mesh of this._meshes) {
            for (const material of mesh.materials) {
                // The setters rebind buffers, so only assign on change.
                if (camera && material.camera !== camera) {
                    material.camera = camera;
                }
                if (isLightsMaterial(material)) {
                    if (material.ambientLight !== this._ambientLight) {
                        material.ambientLight = this._ambientLight;
                    }
                    if (material.directionalLights !== this._directionalLights) {
                        material.directionalLights = this._directionalLights;
                    }
                    if (material.pointLights !== this._pointLights) {
                        material.pointLights = this._pointLights;
                    }
                }
            }
        }
        if (camera) {
            for (const skybox of this._skyboxes) {
                skybox.material.camera = camera;
            }
        }
    }

    /** Clears the collected items and collects them again from {@link root}. */
    private _collectAll(time: GameTime): void {
        this._camera = undefined;
        this._ambientLight = this._defaultAmbientLight;
        this._directionalLights.length = 0;
        this._pointLights.length = 0;
        this._meshes.length = 0;
        this._skyboxes.length = 0;
        this._collect(this.root, time);
    }

    /** Pre-order walk; an inactive node is skipped with its subtree. Each active node is updated first. */
    private _collect(node: Node, time: GameTime): void {
        if (!node.active) {
            return;
        }
        node.update(time);
        if (node instanceof CameraNode3D) {
            this._camera = node.camera;
        } else if (node instanceof SkyboxNode) {
            this._skyboxes.push(node);
        } else if (node instanceof MeshNode) {
            this._meshes.push(node);
        } else if (node instanceof AmbientLightNode) {
            this._ambientLight = node.light;
        } else if (node instanceof DirectionalLightNode) {
            this._directionalLights.push(node.light);
        } else if (node instanceof PointLightNode) {
            this._pointLights.push(node.light);
        }
        for (const child of node.children) {
            this._collect(child, time);
        }
    }

    /**
     * Draws the active skyboxes, then the active meshes, as collected by the last {@link update}.
     * @ai-generated
     */
    public render(): void {
        for (const skybox of this._skyboxes) {
            skybox.render();
        }
        for (const mesh of this._meshes) {
            mesh.render();
        }
    }

    /**
     * Disposes every mesh and skybox node in the tree, active or not. Cameras and lights are not disposed.
     * Calling it twice does nothing.
     * @ai-generated
     */
    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        const visit = (node: Node) => {
            if (node instanceof MeshNode || node instanceof SkyboxNode) {
                node.dispose();
            }
            node.children.forEach(visit);
        };
        visit(this.root);
        this._meshes.length = 0;
        this._skyboxes.length = 0;
    }
}
