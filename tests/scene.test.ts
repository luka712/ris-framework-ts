import { describe, expect, it, vi } from "vitest";
import { Scene } from "../src/api/scene/Scene.ts";
import { Node } from "../src/api/scene/node/Node.ts";
import { CameraNode3D } from "../src/api/scene/node/CameraNode3D.ts";
import { AmbientLightNode } from "../src/api/scene/node/AmbientLightNode.ts";
import { DirectionalLightNode } from "../src/api/scene/node/DirectionalLightNode.ts";
import { MeshNode } from "../src/api/scene/node/MeshNode.ts";
import { PointLightNode } from "../src/api/scene/node/PointLightNode.ts";
import { SkyboxNode } from "../src/api/scene/node/SkyboxNode.ts";
import { MeshFactory } from "../src/api/meshes/MeshFactory.ts";
import { GeometryBuilder } from "../src/api/geometry/GeometryBuilder.ts";
import { GeometryFormat } from "../src/api/geometry/GeometryFormat.ts";
import { AmbientLight } from "../src/api/lights/AmbientLight.ts";
import { PointLight } from "../src/api/lights/PointLight.ts";
import { DirectionalLight } from "../src/api/lights/DirectionalLight.ts";
import { Transform } from "../src/api/scene/Transform.ts";
import type { IFramework } from "../src/api/IFramework.ts";
import type { IMaterial } from "../src/api/material/IMaterial.ts";
import type { GameTime } from "../src/api/time/GameTime.ts";
import type { ICamera } from "../src/api/camera/ICamera.ts";
import type { ICubeTexture } from "../src/api/gpu/texture/ICubeTexture.ts";

const skyboxMaterial = () => ({ camera: undefined as unknown, texture: undefined as unknown, beforeRender: vi.fn(), render: vi.fn(), dispose: vi.fn() });

function fakeFramework() {
    const skyboxMaterials: ReturnType<typeof skyboxMaterial>[] = [];
    const framework = {
        lightsFactory: {
            createAmbientLight: vi.fn(() => new AmbientLight()),
            createDirectionalLight: vi.fn(() => new DirectionalLight()),
            createPointLight: vi.fn(() => new PointLight()),
        },
        geometryBuilder: new GeometryBuilder(),
        bufferFactory: { createVertexBuffer: vi.fn(() => ({ dispose: vi.fn() })), createIndexBuffer: vi.fn(() => ({ dispose: vi.fn() })) },
        materialFactory: {
            createSkyboxMaterial: vi.fn((desc: { texture: unknown }) => {
                const m = { ...skyboxMaterial(), texture: desc.texture };
                skyboxMaterials.push(m);
                return m;
            }),
        },
    } as unknown as IFramework;
    (framework as unknown as { meshFactory: MeshFactory }).meshFactory = new MeshFactory(framework);
    return { framework, skyboxMaterials };
}

const material = () => ({
    geometryFormat: GeometryFormat.POS3_COLOR4_TEXTURECOORDS2,
    camera: undefined as unknown,
    beforeRender: vi.fn(),
    renderMesh: vi.fn(),
    dispose: vi.fn(),
}) as unknown as IMaterial & { beforeRender: ReturnType<typeof vi.fn>; renderMesh: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> };

const lightsMaterial = () => ({
    ...material(),
    ambientLight: new AmbientLight(),
    directionalLights: [] as DirectionalLight[],
    pointLights: [] as PointLight[],
});

const camera = () => ({ transform: new Transform(), projectionViewBuffer: {}, positionBuffer: {} }) as unknown as ICamera;
const triangles = () => new GeometryBuilder().create({ positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], indices: [0, 1, 2, 2, 1, 0] });
const time = {} as GameTime;

describe("Scene", () => {
    it("uses the last active camera in hierarchy order and gives it to the mesh materials", () => {
        const { framework } = fakeFramework();
        const scene = new Scene(framework);
        const m = material();
        const [a, b, c] = [camera(), camera(), camera()];
        const group = new Node();
        group.addChild(new CameraNode3D(b));
        const last = new CameraNode3D(c);
        scene.add(new CameraNode3D(a));
        scene.add(group);
        scene.add(last);
        scene.add(new MeshNode(framework.meshFactory.create(triangles(), m)));

        scene.update(time);
        expect(scene.camera).toBe(c);
        expect(m.camera).toBe(c);

        last.active = false;
        scene.update(time);
        expect(scene.camera).toBe(b);
        expect(m.camera).toBe(b);
    });

    it("skips an inactive node together with its subtree", () => {
        const { framework } = fakeFramework();
        const scene = new Scene(framework);
        const group = new Node();
        const meshNode = new MeshNode(framework.meshFactory.create(triangles(), material()));
        group.addChild(meshNode);
        scene.add(group);

        scene.update(time);
        expect(scene.meshes).toEqual([meshNode]);
        group.active = false;
        scene.update(time);
        expect(scene.meshes).toEqual([]);
    });

    it("hands the active lights to lights materials; the last active ambient light wins", () => {
        const { framework } = fakeFramework();
        const scene = new Scene(framework);
        const m = lightsMaterial();
        scene.add(new MeshNode(framework.meshFactory.create(triangles(), m as unknown as IMaterial)));
        const defaultAmbient = scene.ambientLight;

        const ambientNode = new AmbientLightNode(framework);
        const sunNode = new DirectionalLightNode(framework);
        const pointNode = new PointLightNode(framework);
        const off = new PointLightNode(framework);
        off.active = false;
        [ambientNode, sunNode, pointNode, off].forEach(n => scene.add(n));
        const [ambient, sun, point] = [ambientNode.light, sunNode.light, pointNode.light];

        scene.update(time);
        expect(m.ambientLight).toBe(ambient);
        expect(m.directionalLights).toEqual([sun]);
        expect(m.pointLights).toEqual([point]);
        expect(m.pointLights).toBe(scene.pointLights);

        ambientNode.intensity = 2;
        expect(ambient.intensity).toBe(2);

        expect(scene.remove(ambientNode)).toBe(true);
        scene.update(time);
        expect(m.ambientLight).toBe(defaultAmbient);
    });

    it("throws when more lights are active than there are slots", () => {
        const { framework } = fakeFramework();
        const scene = new Scene(framework);
        for (let i = 0; i < 4; i++) {
            scene.add(new DirectionalLightNode(framework));
        }
        expect(() => scene.update(time)).toThrow("directional lights are active");
    });

    it("throws for a camera that is not initialized", () => {
        const { framework } = fakeFramework();
        const scene = new Scene(framework);
        scene.add(new CameraNode3D({ transform: new Transform() } as unknown as ICamera));
        expect(() => scene.update(time)).toThrow("not initialized");
    });

    it("renders active skyboxes before meshes and gives them the camera", () => {
        const { framework, skyboxMaterials } = fakeFramework();
        const scene = new Scene(framework);
        const order: string[] = [];
        const m = material();
        m.beforeRender.mockImplementation(() => order.push("mesh"));
        scene.add(new MeshNode(framework.meshFactory.create(triangles(), m)));
        const skybox = new SkyboxNode(framework, {} as ICubeTexture);
        const inactiveSkybox = new SkyboxNode(framework, {} as ICubeTexture);
        inactiveSkybox.active = false;
        scene.add(skybox);
        scene.add(inactiveSkybox);
        const cam = camera();
        scene.add(new CameraNode3D(cam));
        skyboxMaterials[0].render.mockImplementation(() => order.push("skybox"));

        scene.update(time);
        scene.render();
        expect(order).toEqual(["skybox", "mesh"]);
        expect(skyboxMaterials[0].camera).toBe(cam);
        expect(skyboxMaterials[1].render).not.toHaveBeenCalled();
    });

    it("MeshNode rejects a sub mesh and shares the mesh transform", () => {
        const { framework } = fakeFramework();
        const mesh = framework.meshFactory.createWithSubMeshes(triangles(), [{ material: material(), indexStart: 0, indexCount: 3 }]);
        expect(new MeshNode(mesh).transform).toBe(mesh.transform);
        expect(() => new MeshNode(mesh.subMeshes[0])).toThrow("expected a root mesh");
    });

    it("dispose() disposes every mesh and skybox node once, active or not", () => {
        const { framework, skyboxMaterials } = fakeFramework();
        const scene = new Scene(framework);
        const shared = material();
        const mesh = framework.meshFactory.createWithSubMeshes(triangles(), [
            { material: shared, indexStart: 0, indexCount: 3 },
            { material: shared, indexStart: 3, indexCount: 3 },
        ]);
        const meshNode = new MeshNode(mesh);
        meshNode.active = false;
        scene.add(meshNode);
        scene.add(new SkyboxNode(framework, {} as ICubeTexture));
        const dispose = vi.spyOn(mesh, "dispose");

        scene.dispose();
        scene.dispose();
        expect(dispose).toHaveBeenCalledOnce();
        expect(shared.dispose).toHaveBeenCalledOnce();
        expect(skyboxMaterials[0].dispose).toHaveBeenCalledOnce();
    });
});
