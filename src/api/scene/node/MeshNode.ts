import {Node3D} from "./Node3D.ts";
import type {IDisposable} from "../../core/IDisposable.ts";
import type {IRenderableMesh} from "../../meshes/IRenderableMesh.ts";
import type {IMaterial} from "../../material/IMaterial.ts";

/**
 * Puts a root-renderable mesh in the scene. Every active `MeshNode` is rendered.
 * The node shares the mesh's transform and owns the mesh and its materials:
 * {@link dispose} disposes the mesh and each distinct material once.
 *
 * @example
 * ```ts
 * const cube = await framework.content.loadUnlitMeshAsync("/assets/cube.obj");
 * scene.add(new MeshNode(cube));
 * ```
 *
 * @public
 */
export class MeshNode extends Node3D implements IDisposable {

    private _disposed = false;

    /**
     * The constructor.
     * @param mesh The root mesh.
     * @throws Error when `mesh` is a sub mesh.
     * @ai-generated
     */
    public constructor(public readonly mesh: IRenderableMesh) {
        if (mesh.parent) {
            throw new Error("MeshNode: expected a root mesh, got a sub mesh.");
        }
        super(mesh.transform);
    }

    /**
     * The distinct materials of the mesh and its sub meshes.
     * @ai-generated
     */
    public get materials(): IMaterial[] {
        const result: IMaterial[] = [];
        const visit = (m: IRenderableMesh) => {
            if (m.material && !result.includes(m.material)) {
                result.push(m.material);
            }
            m.subMeshes.forEach(visit);
        };
        visit(this.mesh);
        return result;
    }

    /**
     * Draws the mesh and its sub meshes.
     * @ai-generated
     */
    public render(): void {
        this.mesh.render();
    }

    /**
     * Disposes the mesh and its materials. Calling it twice does nothing.
     * @ai-generated
     */
    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        const materials = this.materials;
        this.mesh.dispose();
        for (const material of materials) {
            material.dispose();
        }
    }
}
