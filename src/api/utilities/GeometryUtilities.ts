import {GeometryFormat} from "../geometry/GeometryFormat.ts";
import {VertexFormat} from "../geometry/VertexFormat.ts";

/**The geometry utilities.*/
export class GeometryUtilities {

    private static readonly _vertexFormatSize: Partial<Record<VertexFormat, number>> = {
        [VertexFormat.FLOAT_32]: Float32Array.BYTES_PER_ELEMENT,
        [VertexFormat.FLOAT_32X2]: Float32Array.BYTES_PER_ELEMENT * 2,
        [VertexFormat.FLOAT_32X3]: Float32Array.BYTES_PER_ELEMENT * 3,
        [VertexFormat.FLOAT_32X4]: Float32Array.BYTES_PER_ELEMENT * 4,
    }

    /**
     * Gets the stride of the geometry format.
     * @param geometryFormat The geometry format.
     * @returns The stride in bytes.
     * @throws Error for an unknown geometry format.
     */
    public static stride(geometryFormat: GeometryFormat): number {
        switch (geometryFormat) {
            case GeometryFormat.POS3_COLOR4:
                return (3 + 4) * Float32Array.BYTES_PER_ELEMENT;
            case GeometryFormat.POS3_TEXTURECOORDS2:
                return (3 + 2) * Float32Array.BYTES_PER_ELEMENT;
            case GeometryFormat.POS3_COLOR4_TEXTURECOORDS2:
                return (3 + 4 + 2) * Float32Array.BYTES_PER_ELEMENT;
            case GeometryFormat.POS3_COLOR4_TEXTURECOORDS2_NORMAL3:
                return (3 + 4 + 2 + 3) * Float32Array.BYTES_PER_ELEMENT;
            default:
                throw new Error(`GeometryUtilities.stride: Unknown geometryFormat ${geometryFormat}; expected POS3_COLOR4, POS3_TEXTURECOORDS2, POS3_COLOR4_TEXTURECOORDS2 or POS3_COLOR4_TEXTURECOORDS2_NORMAL3.`);
        }
    }

    /**
     * Gets the vertex format size.
     * @param format The format
     * @return The size of the format.
     */
    public static vertexFormatSize(format: VertexFormat): number {
        const formatSize = this._vertexFormatSize[format];
        if(!formatSize) {
            throw new Error("Not implemented");
        }
        return formatSize;
    }
}