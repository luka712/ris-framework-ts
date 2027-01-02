import { describe, expect, it } from "vitest";
import { GeometryFormat, GeometryUtilities } from "../src/api/index.ts";

describe("GeometryUtilities", () => {
    it("returns the byte stride of an interleaved position, color, and uv vertex", () => {
        expect(GeometryUtilities.stride(GeometryFormat.POS3_COLOR4_TEXTURECOORDS2))
            .toBe(9 * Float32Array.BYTES_PER_ELEMENT);
    });

    it("returns the byte stride of an interleaved position, color, uv and normal vertex", () => {
        expect(GeometryUtilities.stride(GeometryFormat.POS3_COLOR4_TEXTURECOORDS2_NORMAL3))
            .toBe(12 * Float32Array.BYTES_PER_ELEMENT);
    });

    it("returns the byte stride of the skybox and main render target vertices", () => {
        expect(GeometryUtilities.stride(GeometryFormat.POS3_COLOR4)).toBe(7 * Float32Array.BYTES_PER_ELEMENT);
        expect(GeometryUtilities.stride(GeometryFormat.POS3_TEXTURECOORDS2)).toBe(5 * Float32Array.BYTES_PER_ELEMENT);
    });

    it("throws for geometry formats that have no stride", () => {
        const unsupported = [
            GeometryFormat.POS3_COLOR4_TEXTURECOORDS2_ALIGNED,
        ];

        for (const format of unsupported) {
            expect(() => GeometryUtilities.stride(format)).toThrow("Unknown geometryFormat");
        }

        expect(() => GeometryUtilities.stride(99 as GeometryFormat)).toThrow("Unknown geometryFormat");
    });
});
