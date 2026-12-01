import { vec2, vec3 } from "gl-matrix"
import { BaseGeometry } from "./BaseGeometry.ts";
import type {IGeometry, IGeometryBuilder, GeometryDescriptor} from "../index.ts";

/**
 * The GeometryBuilder class provides methods for creating various types of geometries, such as quads, with specified parameters like scale and winding order.
 */
export class GeometryBuilder implements IGeometryBuilder {

    static DEFAULT_SCALE = vec2.fromValues(1, 1);
    static DEFAULT_CUBE_SCALE = vec3.fromValues(1, 1, 1);

    /** @inheritdoc */
    public quadGeometry(scale?: vec2 | null, counterClockwise: boolean = true): IGeometry {

        scale = scale ?? GeometryBuilder.DEFAULT_SCALE;

        const geometry = new BaseGeometry();
        geometry.vertexCount = 4;
        geometry.positions = [
            -0.5 * scale[0], -0.5 * scale[1], 0.0, // bottom left
            -0.5 * scale[0], 0.5 * scale[1], 0.0, // top left
            0.5 * scale[0], -0.5 * scale[1], 0.0, // bottom right
            0.5 * scale[0], 0.5 * scale[1], 0.0, // top right
        ];
        if (counterClockwise) {
            geometry.indices = [
                    2, 3, 1, // t1
                    1, 0, 2 // t2 
                ];
        }
        else {
            geometry.indices = [
                    1, 3, 2, // t1
                    2, 0, 1 // t2 
                ];
        }
        geometry.colors = [
                1, 1, 1, 1,
                1, 1, 1, 1,
                1, 1, 1, 1,
                1, 1, 1, 1
            ];
        geometry.textureCoords = [
                0, 1, // bottom left
                0, 0, // top left
                1, 1, // bottom right
                1, 0 // top right
            ];
        geometry.normals =  [
                0, 0, 1,
                0, 0, 1,
                0, 0, 1,
                0, 0, 1,
            ];

        return geometry;
    }

    /** @inheritdoc */
    public cubeGeometry(scale?: vec3 | null, counterClockwise: boolean = true): IGeometry {

        scale = scale ?? GeometryBuilder.DEFAULT_CUBE_SCALE;

        const hx = 0.5 * scale[0];
        const hy = 0.5 * scale[1];
        const hz = 0.5 * scale[2];

        // Per face: bottom-left, top-left, bottom-right, top-right when looking from outside.
        // Matches quadGeometry vertex/UV order so the same winding indices apply.
        const faces: { positions: number[]; normal: number[] }[] = [
            { // +Z
                positions: [-hx, -hy, hz, -hx, hy, hz, hx, -hy, hz, hx, hy, hz],
                normal: [0, 0, 1],
            },
            { // -Z
                positions: [hx, -hy, -hz, hx, hy, -hz, -hx, -hy, -hz, -hx, hy, -hz],
                normal: [0, 0, -1],
            },
            { // +X
                positions: [hx, -hy, hz, hx, hy, hz, hx, -hy, -hz, hx, hy, -hz],
                normal: [1, 0, 0],
            },
            { // -X
                positions: [-hx, -hy, -hz, -hx, hy, -hz, -hx, -hy, hz, -hx, hy, hz],
                normal: [-1, 0, 0],
            },
            { // +Y
                positions: [-hx, hy, hz, -hx, hy, -hz, hx, hy, hz, hx, hy, -hz],
                normal: [0, 1, 0],
            },
            { // -Y
                positions: [-hx, -hy, -hz, -hx, -hy, hz, hx, -hy, -hz, hx, -hy, hz],
                normal: [0, -1, 0],
            },
        ];

        const faceUvs = [0, 1, 0, 0, 1, 1, 1, 0];
        const faceIndicesCc = [2, 3, 1, 1, 0, 2];
        const faceIndicesCw = [1, 3, 2, 2, 0, 1];

        const geometry = new BaseGeometry();
        geometry.vertexCount = 24;
        geometry.positions = [];
        geometry.normals = [];
        geometry.textureCoords = [];
        geometry.colors = [];
        geometry.indices = [];

        for (let f = 0; f < faces.length; f++) {
            const face = faces[f];
            const base = f * 4;
            geometry.positions.push(...face.positions);
            for (let v = 0; v < 4; v++) {
                geometry.normals.push(...face.normal);
                geometry.colors.push(1, 1, 1, 1);
            }
            geometry.textureCoords.push(...faceUvs);
            const faceIndices = counterClockwise ? faceIndicesCc : faceIndicesCw;
            for (const i of faceIndices) {
                geometry.indices.push(base + i);
            }
        }

        return geometry;
    }

    /** @inheritdoc */
    public create(descriptor: GeometryDescriptor): IGeometry {
        const vertexCount = descriptor.positions.length / 3;
        return new BaseGeometry(
            [...descriptor.positions],
            descriptor.indices ? [...descriptor.indices] : undefined,
            descriptor.normals ? [...descriptor.normals] : new Array(vertexCount * 3).fill(0),
            descriptor.textureCoords ? [...descriptor.textureCoords] : new Array(vertexCount * 2).fill(0),
            descriptor.colors ? [...descriptor.colors] : new Array(vertexCount * 4).fill(1),
        );
    }
}
