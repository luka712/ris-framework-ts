import {describe, expect, it, vi} from "vitest";
import {vec3} from "gl-matrix";
import {AmbientLight} from "../src/api/lights/AmbientLight.ts";
import {DirectionalLight} from "../src/api/lights/DirectionalLight.ts";
import {PointLight} from "../src/api/lights/PointLight.ts";
import {PointLightNode} from "../src/api/scene/node/PointLightNode.ts";
import {DirectionalLightNode} from "../src/api/scene/node/DirectionalLightNode.ts";
import {Scene} from "../src/api/scene/Scene.ts";
import {Transform} from "../src/api/scene/Transform.ts";
import type {IFramework} from "../src/api/IFramework.ts";
import type {GameTime} from "../src/api/time/GameTime.ts";

const close = (actual: ArrayLike<number>, expected: number[]) =>
    expected.forEach((v, i) => expect(actual[i]).toBeCloseTo(v, 5));

const framework = () => ({
    lightsFactory: {
        createAmbientLight: vi.fn(() => new AmbientLight()),
        createDirectionalLight: vi.fn(() => new DirectionalLight()),
        createPointLight: vi.fn(() => new PointLight()),
    },
}) as unknown as IFramework;

const time = {} as GameTime;

describe("lights are plain data", () => {
    it("have no transform; position and direction are plain properties", () => {
        [new AmbientLight(), new DirectionalLight(), new PointLight()].forEach(l => expect("transform" in l).toBe(false));
        close(new PointLight({position: [1, 2, 3]}).position, [1, 2, 3]);
        close(new DirectionalLight({direction: [0, 0, -2]}).direction, [0, 0, -1]);
    });
});

describe("the node transform drives the light", () => {
    it("PointLightNode: the light position is the node world position after scene.update", () => {
        const node = new PointLightNode(framework());
        const scene = new Scene(framework());
        scene.add(node);
        node.setPosition([4, 5, 6]);
        close(node.light.position, [0, 0, 0]);
        scene.update(time);
        close(node.light.position, [4, 5, 6]);

        node.transform.position[0] = 7;
        scene.update(time);
        close(node.light.position, [7, 5, 6]);
    });

    it("PointLightNode: world position when the transform is parented", () => {
        const node = new PointLightNode(framework());
        const parent = new Transform();
        vec3.set(parent.position, 10, 0, 0);
        parent.rotation[1] = Math.PI / 2;
        parent.addChild(node.transform);
        vec3.set(node.transform.position, 1, 0, 0);
        node.update(time);
        // Local (1,0,0) rotated 90° about Y is (0,0,-1), then offset by the parent.
        close(node.light.position, [10, 0, -1]);
        node.setPosition([0, 3, 0]);
        node.update(time);
        close(node.light.position, [0, 3, 0]);
    });

    it("DirectionalLightNode: starts pointing down; the light direction is the node world forward (-Z)", () => {
        const node = new DirectionalLightNode(framework());
        node.update(time);
        close(node.light.direction, [0, -1, 0]);

        node.setDirection([-0.4, -0.6, 1]);
        node.update(time);
        close(node.light.direction, Array.from(vec3.normalize(vec3.create(), [-0.4, -0.6, 1])));

        vec3.set(node.transform.rotation, 0, Math.PI / 2, 0);
        node.update(time);
        close(node.light.direction, [-1, 0, 0]);
    });

    it("DirectionalLightNode: world direction when parented, ignores position, applied by scene.update", () => {
        const node = new DirectionalLightNode(framework());
        const parent = new Transform();
        vec3.set(parent.position, 5, 5, 5);
        parent.rotation[1] = Math.PI / 2;
        parent.addChild(node.transform);
        vec3.set(node.transform.rotation, 0, 0, 0);
        const scene = new Scene(framework());
        scene.add(node);
        scene.update(time);
        close(node.light.direction, [-1, 0, 0]);

        node.setDirection([0, -1, 0]);
        node.transform.position[0] = 100;
        scene.update(time);
        close(node.light.direction, [0, -1, 0]);
    });
});

describe("light nodes only update the light when the transform changed", () => {
    it("PointLightNode", () => {
        const node = new PointLightNode(framework());
        node.setPosition([1, 2, 3]);
        node.update(time);
        close(node.light.position, [1, 2, 3]);

        vec3.set(node.light.position, 9, 9, 9);
        node.update(time);
        close(node.light.position, [9, 9, 9]);

        node.transform.position[1] = 5;
        node.update(time);
        close(node.light.position, [1, 5, 3]);
    });

    it("DirectionalLightNode, also when an ancestor transform changes", () => {
        const node = new DirectionalLightNode(framework());
        const parent = new Transform();
        parent.addChild(node.transform);
        node.update(time);
        close(node.light.direction, [0, -1, 0]);

        vec3.set(node.light.direction, 0, 0, 1);
        node.update(time);
        close(node.light.direction, [0, 0, 1]);

        parent.rotation[2] = Math.PI;
        node.update(time);
        close(node.light.direction, [0, 1, 0]);
    });
});
