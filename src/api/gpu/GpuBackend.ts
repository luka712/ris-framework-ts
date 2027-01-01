/**
 * The renderer type.
 */
export enum GpuBackend {

    /** If default is set, the renderer will be chosen automatically. */
    DEFAULT = "default",

    /** The WebGPU rendering backend. */
    WEB_GPU = "web-gpu",

    /** The WebGL rendering backend. */
    WEB_GL = "web-gl",
}
