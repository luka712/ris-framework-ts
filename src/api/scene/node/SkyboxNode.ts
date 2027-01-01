import {Node3D} from "./Node3D.ts";
import type {IDisposable} from "../../core/IDisposable.ts";
import type {IFramework} from "../../IFramework.ts";
import type {ICubeTexture} from "../../gpu/texture/ICubeTexture.ts";
import type {IVertexBuffer} from "../../gpu/buffers/IVertexBuffer.ts";
import type {IIndexBuffer} from "../../gpu/buffers/IIndexBuffer.ts";
import type {SkyboxMaterial} from "../../material/SkyboxMaterial.ts";
import {BufferUsage} from "../../gpu/buffers/BufferUsage.ts";

/**
 * A skybox: a unit cube drawn around the camera with a cube texture. Every active `SkyboxNode` is rendered,
 * so keep only one active. The scene draws skyboxes before meshes and gives the material its camera.
 * The node owns its cube buffers and material; it does not dispose the texture. Its transform has no effect.
 *
 * @example
 * ```ts
 * const texture = await framework.content.loadCubeTextureKtx2Async("/assets/skybox.ktx2");
 * scene.add(new SkyboxNode(framework, texture));
 * ```
 *
 * @public
 */
export class SkyboxNode extends Node3D implements IDisposable {

    private readonly _vertexBuffer: IVertexBuffer;
    private readonly _indexBuffer: IIndexBuffer;
    private _disposed = false;

    /** The skybox material. */
    public readonly material: SkyboxMaterial;

    /**
     * The constructor.
     * @param framework The framework.
     * @param texture The cube texture.
     * @ai-generated
     */
    public constructor(framework: IFramework, texture: ICubeTexture) {
        super();
        this.material = framework.materialFactory.createSkyboxMaterial({texture});

        // Clockwise from outside = counter-clockwise from inside, so back-face culling keeps the faces the camera sees.
        const geometry = framework.geometryBuilder.cubeGeometry(undefined, false);
        if (!geometry.indices) {
            throw new Error("SkyboxNode: the cube geometry has no indices.");
        }
        this._vertexBuffer = framework.bufferFactory.createVertexBuffer(geometry.toInterleaved(this.material.geometryFormat), 7 * Float32Array.BYTES_PER_ELEMENT, BufferUsage.VERTEX, "SkyboxNode vertices");
        this._indexBuffer = framework.bufferFactory.createIndexBuffer(geometry.indices, "SkyboxNode indices");
    }

    /**
     * The cube texture.
     * @ai-generated
     */
    public get texture(): ICubeTexture {
        return this.material.texture!;
    }

    public set texture(value: ICubeTexture) {
        this.material.texture = value;
    }

    /**
     * Draws the skybox. The material needs a camera (the scene assigns it).
     * @ai-generated
     */
    public render(): void {
        this.material.beforeRender();
        this.material.render(this._vertexBuffer, this._indexBuffer);
    }

    /**
     * Disposes the cube buffers and the material, not the texture. Calling it twice does nothing.
     * @ai-generated
     */
    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this._vertexBuffer.dispose();
        this._indexBuffer.dispose();
        this.material.dispose();
    }
}
