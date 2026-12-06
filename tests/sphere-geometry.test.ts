import { describe, expect, it } from "vitest";
import { GeometryBuilder } from "../src/api/geometry/GeometryBuilder.ts";
import { BaseGeometry } from "../src/api/geometry/BaseGeometry.ts";

const close = (actual: number, expected: number) => expect(actual).toBeCloseTo(expected, 5);

describe("GeometryBuilder.sphereGeometry", () => {
    it("uses the default vertex and index counts, unit outward normals, and white colours", () => {
        const geometry = new GeometryBuilder().sphereGeometry();
        expect(geometry).toBeInstanceOf(BaseGeometry);
        const widthSegments = 32;
        const heightSegments = 16;
        expect(geometry.vertexCount).toBe((widthSegments + 1) * (heightSegments + 1));
        expect(geometry.positions).toHaveLength(geometry.vertexCount * 3);
        expect(geometry.normals).toHaveLength(geometry.vertexCount * 3);
        expect(geometry.textureCoords).toHaveLength(geometry.vertexCount * 2);
        expect(geometry.colors).toEqual(new Array(geometry.vertexCount * 4).fill(1));
        // Pole rows contribute one triangle per meridian; the rest contribute two.
        expect(geometry.indices).toHaveLength(widthSegments * (heightSegments - 1) * 6);

        const positions = geometry.positions!;
        const normals = geometry.normals!;
        for (let i = 0; i < geometry.vertexCount; i++) {
            const px = positions[i * 3], py = positions[i * 3 + 1], pz = positions[i * 3 + 2];
            const nx = normals[i * 3], ny = normals[i * 3 + 1], nz = normals[i * 3 + 2];
            close(Math.hypot(nx, ny, nz), 1);
            close(Math.hypot(px, py, pz), 0.5);
            close(px / 0.5, nx);
            close(py / 0.5, ny);
            close(pz / 0.5, nz);
        }
    });

    it("flips winding with counterClockwise and keeps outward CCW as the default", () => {
        const builder = new GeometryBuilder();
        const ccw = builder.sphereGeometry(0.5, 8, 4, true);
        const cw = builder.sphereGeometry(0.5, 8, 4, false);
        expect(ccw.indices).toHaveLength(8 * (4 - 1) * 6);
        expect(cw.indices).toEqual(ccw.indices!.map((_, i, arr) => {
            const base = Math.floor(i / 3) * 3;
            return arr[base + (2 - (i % 3))];
        }));

        const sign = (geometry: typeof ccw) => {
            const p = geometry.positions!;
            const idx = geometry.indices!;
            let sum = 0;
            for (let i = 0; i < idx.length; i += 3) {
                const ax = p[idx[i] * 3], ay = p[idx[i] * 3 + 1], az = p[idx[i] * 3 + 2];
                const bx = p[idx[i + 1] * 3], by = p[idx[i + 1] * 3 + 1], bz = p[idx[i + 1] * 3 + 2];
                const cx = p[idx[i + 2] * 3], cy = p[idx[i + 2] * 3 + 1], cz = p[idx[i + 2] * 3 + 2];
                const abx = bx - ax, aby = by - ay, abz = bz - az;
                const acx = cx - ax, acy = cy - ay, acz = cz - az;
                const nx = aby * acz - abz * acy;
                const ny = abz * acx - abx * acz;
                const nz = abx * acy - aby * acx;
                sum += nx * (ax + bx + cx) + ny * (ay + by + cy) + nz * (az + bz + cz);
            }
            return sum;
        };
        expect(sign(ccw)).toBeGreaterThan(0);
        expect(sign(cw)).toBeLessThan(0);
    });

    it("throws for a non-positive radius or too few segments", () => {
        const builder = new GeometryBuilder();
        expect(() => builder.sphereGeometry(0)).toThrow(/radius is 0; it must be greater than 0/);
        expect(() => builder.sphereGeometry(-1)).toThrow(/radius is -1; it must be greater than 0/);
        expect(() => builder.sphereGeometry(0.5, 2)).toThrow(/widthSegments is 2; it must be at least 3/);
        expect(() => builder.sphereGeometry(0.5, 8, 1)).toThrow(/heightSegments is 1; it must be at least 2/);
    });
});
