/**
 * How {@link InspectTextureMipsMaterial} shows the sampled channels.
 */
export enum InspectTextureChannelMode {
    /** The sampled color as is. */
    RGBA = 0,
    /** Red as grayscale: `(r, r, r, 1)`. */
    R = 1,
    /** Red and green: `(r, g, 0, 1)`. */
    RG = 2,
}
