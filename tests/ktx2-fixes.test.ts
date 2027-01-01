import { describe, expect, it, vi } from "vitest";
import { KtxDFTransfer, KtxErrorCode, KtxTranscodeFormat, VkFormat, type Ktx2Texture } from "ris-ktx2";
import { Framework } from "../src/Framework.ts";
import { ContentManager } from "../src/api/content/ContentManager.ts";
import type { IFramework } from "../src/api/IFramework.ts";
import type { IShaderModuleLoader } from "../src/api/shader/IShaderModuleLoader.ts";
import { ColorSpace } from "../src/api/gpu/enums.ts";
import { ATextureFactory } from "../src/api/gpu/texture/ATextureFactory.ts";
import { TextureFormat } from "../src/api/gpu/texture/TextureFormat.ts";
import type { ITextureDescriptor } from "../src/api/gpu/texture/ITextureDescriptor.ts";
import type { ITexture2D } from "../src/api/gpu/texture/ITexture2D.ts";
import type { ITexture2DArray } from "../src/api/gpu/texture/ITexture2DArray.ts";

class TestFactory extends ATextureFactory {
    public last: ITextureDescriptor | null = null;
    protected _createAndInitializeTexture(descriptor: ITextureDescriptor): ITexture2D {
        this.last = descriptor;
        return {} as ITexture2D;
    }
    protected _createAndInitializeTexture2DArray(descriptor: ITextureDescriptor): ITexture2DArray {
        this.last = descriptor;
        return { descriptor } as unknown as ITexture2DArray;
    }
    protected _createAndInitializeCubeTexture(): never {
        throw new Error("Not implemented.");
    }
}

function createFactory(pvrtc = false): TestFactory {
    const framework = {
        graphicsDevice: {
            features: {
                supportsTextureCompressionBC: false,
                supportsTextureCompressionASTC: false,
                supportsTextureCompressionS3TC: false,
                supportsTextureCompressionETC2: false,
                supportsTextureCompressionPVRTC: pvrtc,
                supportsTextureFormat: () => true,
            },
        },
    };
    return new TestFactory(framework as unknown as IFramework);
}

function ktx(overrides: Partial<Ktx2Texture> = {}): Ktx2Texture {
    return {
        oetf: KtxDFTransfer.LINEAR,
        vkFormat: VkFormat.UNDEFINED,
        needsTranscoding: true,
        numLevels: 1,
        numLayers: 0,
        isArray: false,
        baseWidth: 4,
        baseHeight: 4,
        filePath: "test.ktx2",
        transcodeBasis: vi.fn(() => KtxErrorCode.Success),
        getImage: () => new Uint8Array(64),
        delete: vi.fn(),
        ...overrides,
    } as unknown as Ktx2Texture;
}

describe("KTX2 transcoding", () => {
    it("throws when transcoding returns an error", () => {
        const factory = createFactory();
        const texture = ktx({ transcodeBasis: vi.fn(() => KtxErrorCode.UnsupportedFeature) });
        expect(() => factory.createFromKtx2(texture, TextureFormat.PVRTC1_RGBA_4BPP_UNORM))
            .toThrow("ATextureFactory.createFromKtx2: transcoding 'test.ktx2' to PVRTC1_4_RGBA failed with UnsupportedFeature.");
        expect(factory.last).toBeNull();
    });

    it("does not auto-select PVRTC and uses RGBA32 instead", () => {
        const factory = createFactory(true);
        const texture = ktx();
        factory.createFromKtx2(texture);
        expect(texture.transcodeBasis).toHaveBeenCalledWith(KtxTranscodeFormat.RGBA32, expect.anything());
        expect(factory.last!.textureFormat).toBe(TextureFormat.RGBA8_UNORM);
    });
});

describe("ContentManager.loadTexture2DArrayAsync", () => {
    it("loads all layers of a KTX2 file as a 2D texture array", async () => {
        const factory = createFactory();
        const array = vi.spyOn(factory, "createTexture2DArrayFromKtx2");
        const single = vi.spyOn(factory, "createFromKtx2");
        const content = new ContentManager({ textureFactory: factory } as unknown as IFramework, {} as IShaderModuleLoader);
        const texture = ktx({ vkFormat: VkFormat.R8G8B8A8_UNORM, needsTranscoding: false, isArray: true, numLayers: 3 });
        vi.spyOn(content, "loadKtx2Async").mockResolvedValue(texture);

        const result = await content.loadTexture2DArrayAsync("test.ktx2", {
            textureFormat: TextureFormat.RGBA8_UNORM,
            preferredColorSpace: ColorSpace.LINEAR,
            label: "layers",
            generateMipmaps: false,
        } as ITextureDescriptor);

        expect(array).toHaveBeenCalledExactlyOnceWith(texture, 3, TextureFormat.RGBA8_UNORM, ColorSpace.LINEAR, "layers", false);
        expect(single).not.toHaveBeenCalled();
        expect(result).toEqual({ descriptor: factory.last });
        expect(factory.last!.layers).toBe(3);
        expect(factory.last!.dataArray).toHaveLength(3);
        expect(texture.delete).toHaveBeenCalledOnce();
    });

    it("loads a non-array KTX2 file as a one-layer array", async () => {
        const factory = createFactory();
        const array = vi.spyOn(factory, "createTexture2DArrayFromKtx2");
        const content = new ContentManager({ textureFactory: factory } as unknown as IFramework, {} as IShaderModuleLoader);
        const texture = ktx({ vkFormat: VkFormat.R8G8B8A8_UNORM, needsTranscoding: false });
        vi.spyOn(content, "loadKtx2Async").mockResolvedValue(texture);

        await content.loadTexture2DArrayAsync("test.ktx2");
        expect(array).toHaveBeenCalledExactlyOnceWith(texture, 1, undefined, undefined, undefined, undefined);
    });
});

describe("Framework.initializeAsync", () => {
    it("waits for the KTX2 factory before initializing the core", async () => {
        let finish!: () => void;
        const pending = new Promise<void>(resolve => { finish = resolve; });
        const ktxInit = vi.fn(() => pending);
        const core = vi.fn();
        const framework = {
            _graphicsDevice: { initializeAsync: vi.fn(async () => {}) },
            _computeContext: null,
            _disposed: false,
            renderer: { initializeAsync: vi.fn(async () => {}) },
            ktx2Factory: { initializeAsync: ktxInit },
            _initializeCore: core,
        };

        let done = false;
        const init = Framework.prototype.initializeAsync.call(framework as unknown as Framework).then(() => { done = true; });
        await vi.waitFor(() => expect(ktxInit).toHaveBeenCalledOnce());
        expect(core).not.toHaveBeenCalled();
        expect(done).toBe(false);

        finish();
        await init;
        expect(core).toHaveBeenCalledOnce();
    });

    it("does not initialize the core when disposed during KTX2 initialization", async () => {
        let finish!: () => void;
        const pending = new Promise<void>(resolve => { finish = resolve; });
        const ktxInit = vi.fn(() => pending);
        const core = vi.fn();
        const framework = {
            _graphicsDevice: { initializeAsync: vi.fn(async () => {}) },
            _computeContext: null,
            _disposed: false,
            renderer: { initializeAsync: vi.fn(async () => {}) },
            ktx2Factory: { initializeAsync: ktxInit },
            _initializeCore: core,
        };

        const init = Framework.prototype.initializeAsync.call(framework as unknown as Framework);
        await vi.waitFor(() => expect(ktxInit).toHaveBeenCalledOnce());
        framework._disposed = true;
        finish();

        await expect(init).resolves.toBeUndefined();
        expect(core).not.toHaveBeenCalled();
    });
});
