import type {IGeometry} from "./IGeometry.ts";
import {vec2, vec3} from "gl-matrix";

/**
 * The geometry descriptor.
 * @public
 */
export interface GeometryDescriptor {

    /** Positions, 3 per vertex. */
    readonly positions: number[];

    /** Triangle indices, 3 per triangle. Optional for non-indexed geometry. */
    readonly indices?: number[];

    /** Normals, 3 per vertex. */
    readonly normals?: number[];

    /** Texture coordinates, 2 per vertex. */
    readonly textureCoords?: number[];

    /** RGBA colours, 4 per vertex. */
    readonly colors?: number[];
}

/**
 * The geometry builder.
 */
export interface IGeometryBuilder {

    /**
     * Creates the geometry of a quad.
     * @param scale - The scale of the quad. If omitted it is set to (1,1).
     * @param counterClockwise - True for counter-clockwise winding (the default), false for clockwise.
     * @returns The geometry.
     */
    quadGeometry(scale?: vec2, counterClockwise?: boolean): IGeometry;

    /**
     * Creates the geometry of a cube.
     * Unit cube centred at the origin (-0.5..0.5 on each axis before scale).
     * Uses 24 vertices (4 per face) so each face has its own normals and UVs.
     * @param scale - The scale of the cube. If omitted it is set to (1,1,1).
     * @param counterClockwise - True for outward counter-clockwise winding (the default), false for clockwise.
     * @returns The geometry.
     */
    cubeGeometry(scale?: vec3, counterClockwise?: boolean): IGeometry;

    /**
     * Creates the geometry of a UV sphere centred at the origin.
     * The seam column is duplicated so UVs wrap cleanly (u around, v from top to bottom).
     * @param radius - The radius. If omitted it is 0.5 (matching the unit cube).
     * @param widthSegments - Meridians around the sphere. If omitted it is 32. Must be at least 3.
     * @param heightSegments - Parallels from pole to pole. If omitted it is 16. Must be at least 2.
     * @param counterClockwise - True for outward counter-clockwise winding (the default), false for clockwise.
     * @returns The geometry.
     * @ai-generated
     */
    sphereGeometry(radius?: number, widthSegments?: number, heightSegments?: number, counterClockwise?: boolean): IGeometry;

    /**
     * Creates geometry from a plain descriptor.
     * Attributes a material's geometry format needs but the descriptor lacks are filled with defaults:
     * white colours, zero texture coordinates and zero normals.
     * @param descriptor - The geometry descriptor. Its arrays are copied.
     * @returns The geometry.
     */
    create(descriptor: GeometryDescriptor): IGeometry;
}
