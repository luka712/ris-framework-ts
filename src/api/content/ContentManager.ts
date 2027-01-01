import { ColorSpace } from "../gpu/enums.ts";
import {
    type IShaderModule,
    type IContentManager,
    type IShaderModuleLoader,
    type ITexture2D,
    type IFramework,
    type ITextureDescriptor,
    TextureFormat,
    ContentConfig,
    type IMesh,
    type IRenderableMesh,
    type GeometryFormat,
    Color,
    type ICamera,
    type IDisposable, type ITexture2DArray,
    type ICubeTexture,
} from "../index.ts";
import {ObjGeometryMapper} from "../loaders/ObjGeometryMapper.ts";
import {ObjLoader} from "../loaders/ObjLoader.ts";
import {Ktx2Factory} from "ris-ktx2";
import type {Ktx2Texture} from "ris-ktx2";

const KTX2_EXTENSION = ".ktx2";


/**
 * The content manager.
 * The content manager is responsible for managing the content modules and loading the content with the given asset file path or identifier.
 */
export class ContentManager implements IContentManager {

    private readonly _ktx2Factory = new Ktx2Factory();
    private readonly _ktx2TextureCache: { [key: string]: Ktx2Texture } = {};
    /** KTX2 containers loaded as texture arrays, with their layer count. Only filled with `keepDataCached`. */
    private readonly _ktx2ArrayCache: { [key: string]: { texture: Ktx2Texture, layers: number } } = {};

    /**
     * The constructor.
     * @param _framework The framework.
     * @param shaderModuleLoader The shader module loader.
     */
    public constructor(private readonly _framework: IFramework, public readonly shaderModuleLoader: IShaderModuleLoader) {
    }

    /** @inheritDoc */
    public async loadKtx2Async(path: string, contentConfig?: ContentConfig): Promise<Ktx2Texture> {

        // it's fine to call it, handled internally if called multiple times.
        await this._ktx2Factory.initializeAsync();

        let ktx2Texture = this._ktx2TextureCache[path];
        if (ktx2Texture) {
            return ktx2Texture;
        }

        ktx2Texture = await this._ktx2Factory.loadAsync(path);
        if (contentConfig?.keepDataCached == true) {
            this._ktx2TextureCache[path] = ktx2Texture;
        }
        return ktx2Texture;
    }

    /**
     * Disposes the cached shader modules (their GL programs) and forgets cached KTX2 data.
     * Called from `Framework.dispose()`.
     */
    public dispose(): void {
        (this.shaderModuleLoader as Partial<IDisposable>).dispose?.();
        for (const key of Object.keys(this._ktx2TextureCache)) {
            this._ktx2TextureCache[key].delete();
            delete this._ktx2TextureCache[key];
        }
        for (const key of Object.keys(this._ktx2ArrayCache)) {
            this._ktx2ArrayCache[key].texture.delete();
            delete this._ktx2ArrayCache[key];
        }
    }

    /** @inheritDoc */
    public loadShaderModule(shaderModuleId: string, keyValueDictionary?: { [id: string]: number }): IShaderModule {
        return this.shaderModuleLoader.load(shaderModuleId, keyValueDictionary);
    }

    /** @inheritDoc */
    public async loadTexture2DAsync(path: string,
        textureDescriptor?: ITextureDescriptor,
        contentConfig?: ContentConfig,
    ): Promise<ITexture2D> {

        // TODO: check texture cache
        if (path.endsWith(KTX2_EXTENSION)) {

            const ktx2Texture = await this.loadKtx2Async(path);
            const tex = this._framework.textureFactory.createFromKtx2(
                ktx2Texture,
                textureDescriptor?.textureFormat,
                textureDescriptor?.preferredColorSpace,
                textureDescriptor?.generateMipmaps);
            if (contentConfig?.keepDataCached !== true) {
                ktx2Texture.delete();
            }
            return tex;
        }

        // The descriptor's color space overrides the renderer's; an explicit format overrides both.
        let format = textureDescriptor?.preferredColorSpace
            ? (textureDescriptor.preferredColorSpace == ColorSpace.SRGB ? TextureFormat.RGBA8_UNORM_SRGB : TextureFormat.RGBA8_UNORM)
            : this._framework.renderer.preferredTextureFormat;

        if (textureDescriptor?.textureFormat && textureDescriptor.textureFormat != TextureFormat.UNDEFINED) {
            format = textureDescriptor.textureFormat;
        }

        const imageLoader = this._framework.imageLoader;
        const data = await imageLoader.loadAsync(path, contentConfig?.keepDataCached);
        
        return this._framework.textureFactory.create({
            width: data.baseWidth,
            height: data.baseHeight,
            data: [data.getData(0) as Uint8Array],
            label: textureDescriptor?.label ?? path,
            textureUsage: textureDescriptor?.textureUsage,
            textureFormat: format,
            generateMipmaps: textureDescriptor?.generateMipmaps ?? false
        });
    }

    /** @inheritDoc */
    public async loadTexture2DArrayAsync(path: string, textureDescriptor?: ITextureDescriptor, contentConfig?: ContentConfig): Promise<ITexture2DArray> {

        // TODO: check texture cache
        if (path.endsWith(KTX2_EXTENSION)) {

            const ktx2Texture = await this.loadKtx2Async(path);
            const tex = this._framework.textureFactory.createTexture2DArrayFromKtx2(
                ktx2Texture,
                ktx2Texture.isArray ? ktx2Texture.numLayers : 1,
                textureDescriptor?.textureFormat,
                textureDescriptor?.preferredColorSpace,
                textureDescriptor?.label,
                textureDescriptor?.generateMipmaps);
            if (contentConfig?.keepDataCached !== true) {
                ktx2Texture.delete();
            }
            return tex;
        }

        // The descriptor's color space overrides the renderer's; an explicit format overrides both.
        let format = textureDescriptor?.preferredColorSpace
            ? (textureDescriptor.preferredColorSpace == ColorSpace.SRGB ? TextureFormat.RGBA8_UNORM_SRGB : TextureFormat.RGBA8_UNORM)
            : this._framework.renderer.preferredTextureFormat;

        if (textureDescriptor?.textureFormat && textureDescriptor.textureFormat != TextureFormat.UNDEFINED) {
            format = textureDescriptor.textureFormat;
        }

        const imageLoader = this._framework.imageLoader;
        const data = await imageLoader.loadAsync(path, contentConfig?.keepDataCached);

        return this._framework.textureFactory.createTexture2DArray(
            data.baseWidth, data.baseHeight, 1,
            [[data.getData(0) as Uint8Array]],
            textureDescriptor?.label ?? path,
            textureDescriptor?.textureUsage,
            format,
            textureDescriptor?.generateMipmaps ?? false
        );
    }

    /** @inheritDoc */
    public async loadCubeTextureAsync(
        positiveX: string,
        negativeX: string,
        positiveY: string,
        negativeY: string,
        positiveZ: string,
        negativeZ: string,
        descriptor?: ITextureDescriptor,
        contentConfig?: ContentConfig,
    ): Promise<ICubeTexture> {
        // The descriptor's color space overrides the renderer's; an explicit format overrides both.
        let format = descriptor?.preferredColorSpace
            ? (descriptor.preferredColorSpace == ColorSpace.SRGB ? TextureFormat.RGBA8_UNORM_SRGB : TextureFormat.RGBA8_UNORM)
            : this._framework.renderer.preferredTextureFormat;

        if (descriptor?.textureFormat && descriptor.textureFormat != TextureFormat.UNDEFINED) {
            format = descriptor.textureFormat;
        }

        const imageLoader = this._framework.imageLoader;
        const result = await Promise.all([
            imageLoader.loadAsync(positiveX, contentConfig?.keepDataCached),
            imageLoader.loadAsync(negativeX, contentConfig?.keepDataCached),
            imageLoader.loadAsync(positiveY, contentConfig?.keepDataCached),
            imageLoader.loadAsync(negativeY, contentConfig?.keepDataCached),
            imageLoader.loadAsync(positiveZ, contentConfig?.keepDataCached),
            imageLoader.loadAsync(negativeZ, contentConfig?.keepDataCached),
        ]);

        const w = result[0].baseWidth;
        const h = result[0].baseHeight;
        for (let i = 1; i < result.length; i++) {
            if (result[i].baseWidth != w || result[i].baseHeight != h) {
                // TODO: remove from cache.
                throw new Error(
                    `ContentManager.loadCubeTextureAsync: face ${i} is ${result[i].baseWidth}x${result[i].baseHeight}; ` +
                    `all faces must match the +X size ${w}x${h}.`);
            }
        }

        return this._framework.textureFactory.createCubeTexture({
            width: w,
            height: h,
            dataCube: [{
                positiveX: result[0].getData(0) as Uint8Array,
                negativeX: result[1].getData(0) as Uint8Array,
                positiveY: result[2].getData(0) as Uint8Array,
                negativeY: result[3].getData(0) as Uint8Array,
                positiveZ: result[4].getData(0) as Uint8Array,
                negativeZ: result[5].getData(0) as Uint8Array,
            }],
            label: descriptor?.label,
            textureUsage: descriptor?.textureUsage,
            textureFormat: format,
            generateMipmaps: descriptor?.generateMipmaps ?? false,
        });
    }

    /** @inheritDoc */
    public async loadCubeTextureKtx2Async(
        filePath: string,
        desc?: ITextureDescriptor,
        contentConfig?: ContentConfig,
    ): Promise<ICubeTexture> {
        const ktx2Texture = await this.loadKtx2Async(filePath);
        const tex = this._framework.textureFactory.createCubeTextureFromKtx2(
            ktx2Texture,
            desc?.textureFormat,
            desc?.preferredColorSpace,
            desc?.label,
            desc?.generateMipmaps);
        if (contentConfig?.keepDataCached !== true) {
            ktx2Texture.delete();
        }
        return tex;
    }

    /** @inheritDoc */
    public async loadCubeTextureFacesKtx2Async(
        filePath: string,
        desc?: ITextureDescriptor,
        contentConfig?: ContentConfig,
    ): Promise<ITexture2D[]> {
        const ktx2Texture = await this.loadKtx2Async(filePath);

        const faces = this._framework.textureFactory.createCubeTextureFacesFromKtx2(
            ktx2Texture,
            desc?.textureFormat,
            desc?.preferredColorSpace,
            desc?.label,
            desc?.generateMipmaps);
        if (contentConfig?.keepDataCached !== true) {
            ktx2Texture.delete();
        }
        return faces;
    }

    /**
     * Creates a texture from raw RGBA8 pixels. The format is always {@link TextureFormat.RGBA8_UNORM} (linear).
     * @param width The width in pixels.
     * @param height The height in pixels.
     * @param pixels The pixels, 4 bytes per pixel, row by row.
     * @returns The Texture2D.
     */
    public loadTexture2DFromPixels(width: number, height: number, pixels: ArrayBuffer): ITexture2D {
        const view = new Uint8Array(pixels);
        // Raw pixels keep the old linear default.
        return this._framework.textureFactory.create({
            width,
            height,
            data: [view],
            textureFormat: TextureFormat.RGBA8_UNORM
        });
    }

    /** @inheritDoc */
    public async loadMeshAsync(path: string, geometryFormat: GeometryFormat): Promise<IMesh> {
        const model = await ObjLoader.parseAsync(path, { ignoreMaterials: true });
        const geometry = this._framework.geometryBuilder.create(ObjGeometryMapper.toDescriptor(model.geometry));
        return this._framework.meshFactory.createMesh(geometry, geometryFormat);
    }

    /** @inheritDoc */
    public loadUnlitMeshAsync(path: string, camera?: ICamera): Promise<IRenderableMesh> {
        return this._framework.objLoader.loadAsync(path, subMesh => {
            const material = this._framework.materialFactory.createUnlitMaterial({ camera });
            const diffuse = subMesh.material?.diffuseColor ?? [1, 1, 1];
            material.diffuseColor = new Color(diffuse[0], diffuse[1], diffuse[2], subMesh.material?.opacity ?? 1);
            return material;
        });
    }

    /** @inheritDoc */
    public loadBlinnPhongMeshAsync(path: string, camera: ICamera): Promise<IRenderableMesh> {
        if (!camera?.projectionViewBuffer || !camera?.positionBuffer) {
            throw new Error(`ContentManager.loadBlinnPhongMeshAsync("${path}"): the camera has no projectionViewBuffer/positionBuffer. Pass an initialized camera (the camera factory initializes it).`);
        }
        return this._framework.objLoader.loadAsync(path, {
            projectionViewBuffer: camera.projectionViewBuffer,
            cameraPositionBuffer: camera.positionBuffer,
        });
    }
}
