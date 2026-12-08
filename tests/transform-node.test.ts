import { describe, expect, it } from "vitest";
import { mat4 } from "gl-matrix";
import { Node, Transform } from "../src/api/index.ts";

describe("Transform", () => {
    it("computes T * Ry * Rx * Rz * S without update() and detects in-place edits", () => {
        const node = new Transform();
        expect(mat4.equals(node.modelMatrix, mat4.create())).toBe(true);

        node.position = [1, 2, 3];
        node.rotation[1] = 0.5;
        node.scale[0] = 2;
        const expected = mat4.fromTranslation(mat4.create(), [1, 2, 3]);
        mat4.rotateY(expected, expected, 0.5);
        mat4.scale(expected, expected, [2, 1, 1]);
        expect(mat4.equals(node.modelMatrix, expected)).toBe(true);

        const first = node.modelMatrix;
        node.position[1] = 5;
        expect(node.modelMatrix).toBe(first);
        expect(node.modelMatrix[13]).toBeCloseTo(5);
    });

    it("multiplies the parent's world matrix with the local matrix", () => {
        const parent = new Transform();
        const child = new Transform();
        parent.addChild(child);
        expect(child.parent).toBe(parent);
        expect(parent.children).toEqual([child]);

        parent.position = [10, 0, 0];
        parent.scale = [2, 2, 2];
        child.position = [1, 0, 0];
        expect(child.modelMatrix[12]).toBeCloseTo(12);
        expect(child.modelMatrix[0]).toBeCloseTo(2);

        parent.position[0] = 20;
        expect(child.modelMatrix[12]).toBeCloseTo(22);

        expect(parent.removeChild(child)).toBe(true);
        expect(child.parent).toBeUndefined();
        expect(child.modelMatrix[12]).toBeCloseTo(1);
    });

    it("version changes with its own edits, reparenting and ancestor edits only", () => {
        const parent = new Transform(), child = new Transform();
        const v0 = child.version;
        expect(child.version).toBe(v0);
        child.position[0] = 1;
        const v1 = child.version;
        expect(v1).not.toBe(v0);
        parent.addChild(child);
        const v2 = child.version;
        expect(v2).not.toBe(v1);
        expect(child.version).toBe(v2);
        parent.scale[0] = 2;
        expect(child.version).not.toBe(v2);
    });

    it("moves a child between parents and rejects cycles", () => {
        const a = new Node(), b = new Node(), c = new Node();
        a.addChild(c);
        b.addChild(c);
        expect(a.children).toHaveLength(0);
        expect(c.parent).toBe(b);
        expect(() => c.addChild(b)).toThrow();
    });
});
