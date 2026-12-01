import {WebGlUtilities} from "../utilities/WebGlUtilities.ts";
import {
    type IFramework, State,
    type ITextureView2D,
    type ITextureViewDescriptor,
    TextureUtilities,
    type ITextureDescriptor,
} from "../../api";
import type {WebGlGraphicsDevice} from "../WebGlGraphicsDevice.ts";
import {ACubeTexture} from "../../api/gpu/texture/ACubeTexture.ts";

/**
 * WebGL2 cube texture.
 *
 * WebGL2 does not support texture views ({@link IGraphicsDeviceFeatures.supportsTextureView} is false).
 * Use the texture directly (e.g. {@link glTexture} / render-pass `texture`). Calling {@link getTextureView} throws.
 */
export class WebGlCubeTexture extends ACubeTexture {

    declare protected readonly _graphicsDevice: WebGlGraphicsDevice;

    private _glTexture: WebGLTexture | null = null;

    /**
     * The constructor.
     * @param framework The framework instance.
     * @param textureDescriptor The texture descriptor.
     */
    constructor(
        framework: IFramework,
        textureDescriptor: ITextureDescriptor
    ) {
        const graphicsDevice = framework.graphicsDevice as WebGlGraphicsDevice;
        super(graphicsDevice, textureDescriptor);
        this.gl = this._graphicsDevice.gl!;
    }

    /**
     * The {@link WebGL2RenderingContext} of the framework's graphics device.
     * @internal
     */
    public readonly gl: WebGL2RenderingContext;

    /**
     * Gets the underlying WebGL texture (a `TEXTURE_CUBE_MAP`). Null-asserted; only valid after {@link initialize} and before {@link dispose}.
     * @returns The WebGL texture.
     */
    public get glTexture(): WebGLTexture {
        return this._glTexture!;
    }

    /** @inheritdoc */
    public initialize(): void {
        this._validateState();

        if (TextureUtilities.isCompressedTextureFormat(this.textureFormat)) {
            this._glTexture = WebGlUtilities.texture.createCompressedCubeTexture(
                this.gl,
                this.size[0], this.size[1],
                this._blockSize,
                this._data ?? null,
                this.label ?? null,
                this.textureFormat,
                0);
        } else {
            this._glTexture = WebGlUtilities.texture.createCubeTexture(
                this.gl,
                this.size[0], this.size[1],
                this._data ?? null,
                this.textureFormat,
                this._generateMipmaps,
                0,
                this.label ?? null
            );
        }

        this._state = State.INITIALIZED;


        let width = this.size[0];
        let height = this.size[1];

        // If we can generate mipmaps, we need to calculate the number of mip levels.
        if(this._generateMipmaps) {
            this._mipLevels = TextureUtilities.mipLevels(width, height);
        }
        this._vramSize = 0;

        for (let i = 0; i < this.mipLevels; i++) {
            this._vramSize += TextureUtilities.getVRamSize(this.textureFormat, width, height) * 6;
            // Each mip is at least 1x1 and has whole-pixel dimensions.
            width = Math.max(1, Math.floor(width / 2));
            height = Math.max(1, Math.floor(height / 2));
        }
    }

    /**
     * WebGL2 does not support texture views. Always throws.
     * @inheritdoc
     */
    protected _createTextureView(_descriptor: ITextureViewDescriptor): ITextureView2D {
        throw new Error(
            `WebGL2 does not support texture views (graphicsDevice.features.supportsTextureView is false). ` +
            `Use the texture directly (RenderPassColorAttachment.texture / WebGlCubeTexture.glTexture).`
        );
    }

    /**
     * Deletes the WebGL texture.
     * @inheritDoc
     * @ai-generated
     */
    protected _dispose(): void {
        this.gl.deleteTexture(this._glTexture);
        this._glTexture = null;
    }
}
