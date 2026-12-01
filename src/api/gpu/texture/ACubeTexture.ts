import {
    type ICubeTexture,
    type ICubeTextureDataDescriptor,
    type IGraphicsDevice,
    type ITextureDescriptor,
    type ITextureView2D,
    type ITextureViewDescriptor,
    State,
    TextureFormat,
    TextureUsage,
    TextureViewDimension,
} from "../../index.ts";
import { vec2 } from "gl-matrix";

/**
 * Abstract base for {@link ICubeTexture}. Holds size, format, usage, view-format list and a per-format view cache.
 * Backends that support views (WebGPU: `supportsTextureView`) create them in {@link _createTextureView};
 * WebGL2 rejects `viewFormats` in the constructor and throws from {@link _createTextureView} / {@link getTextureView}.
 */
export abstract class ACubeTexture implements ICubeTexture {

    private static _nextId: number = 1;

    /**
     * The created texture views, cached by view format. Views are created on the first request by {@link getTextureView}.
     * @protected
     */
    protected readonly _textureViews: Map<string, ITextureView2D> = new Map();

    /** The base (mip 0) size [width, height] in pixels. Returned by {@link size}. */
    protected _baseSize: vec2;
    /** The native texture handle (backend-specific). Returned by {@link nativeObject}. */
    protected _nativeObject: any;
    /** The lifecycle state. Defaults to {@link State.CREATED}. */
    protected _state: State = State.CREATED;
    /** The approximate VRAM size in bytes. Set by the backend in {@link initialize}. Defaults to `0`. */
    protected _vramSize = 0;

    /** Whether the backend generates mipmaps. Only true if generating mipmaps is request and no mips are provided. */
    protected readonly _generateMipmaps: boolean = false;

    /** The number of mip levels: the length of {@link _data}, or `1` without data. Backends update it when mipmaps are generated. */
    protected _mipLevels: number;
    /** The data per mip level, from {@link ITextureDescriptor.dataCube}. */
    protected _data?: ICubeTextureDataDescriptor[];
    /** The block size of a compressed format, from {@link ITextureDescriptor.blockSize}. Defaults to `[1, 1]`. */
    protected _blockSize: vec2;
    /** The label, from {@link ITextureDescriptor.label}. */
    protected _label?: string;

    /** The listeners raised by {@link dispose}. */
    protected _disposedListeners: ((tex: ICubeTexture) => void)[] = [];

    /**
     * The constructor.
     * @param graphicsDevice The graphics device. Used to reject `viewFormats` when {@link IGraphicsDeviceFeatures.supportsTextureView} is false.
     * @param descriptor The texture descriptor. `textureFormat`, `width` and `height` are required; `width` and `height` must be greater than `0`.
     * @throws Error when `viewFormats` are given on a device without texture views, or when the format or size is missing.
     */
    protected constructor(
        protected readonly _graphicsDevice: IGraphicsDevice,
        descriptor: ITextureDescriptor,
    ) {
        // Validate if texture views are supported.
        if(!_graphicsDevice.features.supportsTextureView && descriptor.viewFormats && descriptor.viewFormats.length > 0)
        {
            throw new Error(`ACubeTexture: "viewFormats" were given (${descriptor.viewFormats.join(", ")}), but this graphics device does not support texture views (e.g. WebGL2). Remove "viewFormats" from the texture descriptor.`);
        }

        this.id = ACubeTexture._generateId();
        this.textureFormat = descriptor.textureFormat ?? TextureFormat.RGBA8_UNORM;
        this.textureUsage = descriptor.textureUsage ?? (TextureUsage.TEXTURE_BINDING | TextureUsage.COPY_DST);
        this._baseSize = vec2.fromValues(descriptor.width ?? 0, descriptor.height ?? 0);
        this._data = descriptor.dataCube;
        this._mipLevels = descriptor.mipmapLevels ?? this._data?.length ?? 1;
        this._generateMipmaps = (descriptor?.generateMipmaps && this._mipLevels == 1) ? true : false;
        this._label = descriptor.label;
        this._blockSize = descriptor.blockSize ?? vec2.fromValues(1, 1);

        // TEXTURE VIEW. The texture's own format is always a valid view format.
        this.viewFormats = [this.textureFormat];
        if (descriptor.viewFormats) {
            for (const viewFormat of descriptor.viewFormats) {
                if (!this.viewFormats.includes(viewFormat)) {
                    this.viewFormats.push(viewFormat);
                }
            }
        }
        // Views need the native texture, so they are created lazily (after initializing) by getTextureView.
    }

    /** @inheritDoc */
    public addOnDisposedListener(event: (sender: ICubeTexture) => void): void {
        this._disposedListeners.push(event);
    }

    /** @inheritDoc */
    public removeOnDisposedListener(event: (sender: ICubeTexture) => void): void {

        const index = this._disposedListeners.indexOf(event);
        if (index > -1) {
            // splice removes in place. Its return value is the removed listener, not the remaining list.
            this._disposedListeners.splice(index, 1);
        }
    }

    /** @inheritDoc */
    public readonly id: number;

    /** @inheritDoc */
    public get defaultTextureView(): ITextureView2D {
        return this.getTextureView(this.textureFormat);
    }

    /** @inheritDoc */
    public readonly textureUsage: TextureUsage;

    /** @inheritDoc */
    public readonly viewFormats: TextureFormat[];

    /** @inheritDoc */
    public readonly textureFormat: TextureFormat;

    /** @inheritDoc */
    public get textureState(): State {
        return this._state;
    }

    /** @inheritDoc */
    public get nativeObject(): any {
        return this._nativeObject;
    }

    /**
     * Generates a unique ID for each texture instance.
     * @returns A unique ID for the texture instance.
     */
    private static _generateId(): number {
        return ACubeTexture._nextId++;
    }

    /**
     * Checks that the texture can still be initialized. Backends call this at the start of {@link initialize}.
     * @throws Error when the texture is already initialized or disposed.
     */
    protected _validateState(): void {

        if (this._state == State.INITIALIZED) {
            throw new Error(`Texture '${this.label ?? this.id}' is already initialized.`);
        } else if (this._state == State.DISPOSED) {
            throw new Error(`Texture '${this.label ?? this.id}' is already disposed.`);
        }
    }

    /** @inheritDoc */
    abstract initialize(): void;

    /** The current state. Same as {@link textureState}. */
    public get state(): State {
        return this._state;
    }

    /** @inheritdoc */
    public get size(): vec2 {
        return this._baseSize;
    }

    /** @inheritDoc */
    public get vramSize(): number {
        return this._vramSize;
    }

    /** @inheritDoc */
    public get mipLevels(): number {
        return this._mipLevels;
    }

    /** @inheritdoc */
    public get label(): string | undefined {
        return this._label;
    }

    /** @inheritDoc */
    public getTextureView(textureFormat: TextureFormat): ITextureView2D {
        return this.createView({ viewFormat: textureFormat, dimension: TextureViewDimension.DIMENSIONCUBE });
    }

    /** @inheritDoc */
    public createView(descriptor: ITextureViewDescriptor): ITextureView2D {
        let viewFormat = descriptor.viewFormat;
        if (viewFormat === undefined) {
            viewFormat = this.textureFormat;
        }
        if (!this.viewFormats.includes(viewFormat)) {
            throw new Error(`Texture '${this.label ?? this.id}': view format ${viewFormat} is not in viewFormats [${this.viewFormats.join(", ")}]. ` +
                `Add it to ITextureDescriptor.viewFormats when creating the texture.`);
        }

        if (this._state != State.INITIALIZED) {
            throw new Error(`Texture '${this.label ?? this.id}': a texture view can only be created for an initialized texture.`);
        }

        if (descriptor.baseMipLevel === undefined && descriptor.mipLevelCount === undefined
            && descriptor.baseArrayLayer === undefined && descriptor.arrayLayerCount === undefined) {
            let view = this._textureViews.get(viewFormat);
            if (!view) {
                view = this._createTextureView(descriptor);
                this._textureViews.set(viewFormat, view);
            }
            return view;
        }
        return this._createTextureView(descriptor);
    }

    /**
     * Creates a native texture view. Called once per descriptor by {@link createView}, which caches format-only views.
     * @param descriptor The view descriptor. `viewFormat` is always one of {@link viewFormats}.
     * @returns The new texture view.
     * @protected
     */
    protected abstract _createTextureView(descriptor: ITextureViewDescriptor): ITextureView2D;

    /**
     * Disposes all created texture views and clears the cache. Backends call this from dispose(), before releasing the native texture.
     * @protected
     */
    protected _disposeTextureViews(): void {
        for (const view of this._textureViews.values()) {
            view.dispose();
        }
        this._textureViews.clear();
    }

    /**
     * Queues the texture to be disposed at the end of the current frame, after submit, and sets {@link State.DISPOSING}.
     * The texture stays usable until then. Does nothing when already disposing or disposed.
     */
    public queueDispose(): void {
        if (this._state == State.DISPOSING || this._state == State.DISPOSED) {
            return;
        }
        this._state = State.DISPOSING;
        this._graphicsDevice.queueDisposable(this);
    }

    /**
     * Releases the backend's native texture. Called once by {@link dispose}, after the texture views are disposed.
     */
    protected abstract _dispose(): void;

    /**
     * Disposes the texture views and the native texture immediately, sets {@link State.DISPOSED}
     * and raises the disposed listeners. Does nothing when already disposed.
     */
    public dispose(): void {
        if (this._state == State.DISPOSED) {
            return;
        }
        this._disposeTextureViews();
        this._dispose();
        this._state = State.DISPOSED;

        // Iterate a copy. A listener may remove itself while this loop runs.
        for (const listener of this._disposedListeners.slice()) {
            listener(this);
        }
    }
}
