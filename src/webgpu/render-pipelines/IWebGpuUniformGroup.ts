import type {IUniformBuffer} from "../../api/index.ts";

/**
 * One uniform buffer binding of a uniform bind group.
 * @internal
 */
export interface IWebGpuUniformBinding {
    /** The WGSL `@binding`. */
    binding: number;
    /** The shader stages that read it. */
    visibility: number;
    /** Returns the current buffer. */
    buffer: () => IUniformBuffer;
}

/**
 * A uniform-buffer-only bind group. The bind group is rebuilt when any of its buffers change (dirty check).
 * @internal
 */
export interface IWebGpuUniformGroup {
    /** The WGSL `@group`. */
    group: number;
    /** The bindings. */
    bindings: IWebGpuUniformBinding[];
}

export interface UniformGroupState {
    descriptor: IWebGpuUniformGroup;
    layout: GPUBindGroupLayout;
    bindGroup: GPUBindGroup | null;
    lastBuffers: GPUBuffer[];
}
