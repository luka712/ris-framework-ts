import type {VertexFormat} from "../geometry/VertexFormat.ts";

/** Describes the stage input. */
export interface StageInput {
    /** The name of input attribute. */
    name: string;

    /** The format of vertex attribute. */
    format: VertexFormat;

    /** The location of vertex attribute. */
    location: number;

    /** The size of input. Used when attribute is array type. Default value is 1 for non-array types. */
    size: number;
}

/** Describes the uniform block in shader. */
export interface ShaderUniformBlock {
    /** The name of the uniform block. */
    name: string;

    /** The size of the uniform block. */
    blockSize: number;

    /** The binding point. */
    location: number;

    /** The bind group. WebGL has no groups and always uses 0. */
    group: number;
}

/** The shader metadata. */
export interface ShaderReflection {

    /** The stage inputs. */
    inputs: StageInput[];

    /** The active uniform blocks in shader. */
    activeUniformBlocks: ShaderUniformBlock[];
}