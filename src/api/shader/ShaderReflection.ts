
/** Describes the uniform block in shader. */
export interface ShaderUniformBlock {
    /** The name of the uniform block. */
    name: string;

    /** The size of the uniform block. */
    blockSize: number;

    /** The binding point. */
    binding: number;
}
/** The shader metadata. */
export interface ShaderReflection {

    /** The active uniform blocks in shader. */
    activeUniformBlocks: ShaderUniformBlock[];
}