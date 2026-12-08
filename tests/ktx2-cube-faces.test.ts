import { describe, expect, it } from "vitest";
import { KtxDFTransfer, VkFormat, type IKtx2Texture } from "ris-ktx2";
import { OutputColorSpace, TextureFormat } from "../src/api/index.ts";
import { ATextureFactory } from "../src/api/gpu/texture/ATextureFactory.ts";
import type { ITextureDescriptor } from "../src/api/gpu/texture/ITextureDescriptor.ts";
import type { ITexture2D } from "../src/api/gpu/texture/ITexture2D.ts";

class TestFactory extends ATextureFactory {
    public created: ITextureDescriptor[] = [];
    protected _createAndInitializeTexture(descriptor: ITextureDescriptor): ITexture2D {
        this.created.push(descriptor);
        return { label: descriptor.label } as ITexture2D;
    }
    protected _createAndInitializeTexture2DArray(): never {
        throw new Error("Not implemented.");
    }
    protected _createAndInitializeCubeTexture(): never {
        throw new Error("Not implemented.");
    }
}

function createFactory() {
    const framework = {
        renderer: { outputColorSpace: OutputColorSpace.NONE },
        graphicsDevice: {
            features: {
                supportsTextureCompressionBC: true,
                supportsTextureCompressionASTC: false,
                supportsTextureCompressionS3TC: false,
                supportsTextureCompressionETC2: false,
                supportsTextureCompressionPVRTC: false,
                supportsTextureFormat: () => true,
            },
        },
    };
    return new TestFactory(framework as never);
}

function cubeKtx(overrides: Partial<IKtx2Texture> = {}): IKtx2Texture {
    return {
        oetf: KtxDFTransfer.LINEAR,
        vkFormat: VkFormat.R8G8B8A8_UNORM,
        needsTranscoding: false,
        numLevels: 2,
        numFaces: 6,
        numLayers: 1,
        isArray: false,
        baseWidth: 4,
        baseHeight: 4,
        filePath: "sky.ktx2",
        transcodeBasis: () => undefined,
        getTextureFormatInfo: () => ({ blockWidth: 1, blockHeight: 1, bytesPerBlock: 4 }),
        getImage: (level = 0, _layer = 0, face = 0) => new Uint8Array([face, level]),
        ...overrides,
    } as IKtx2Texture;
}

describe("createCubeTextureFacesFromKtx2", () => {
    it("creates six 2D textures in +X, −X, +Y, −Y, +Z, −Z order, each with every mip level", () => {
        const factory = createFactory();
        const faces = factory.createCubeTextureFacesFromKtx2(cubeKtx(), undefined, undefined, "sky");
        expect(faces).toHaveLength(6);
        expect(factory.created).toHaveLength(6);
        expect(faces.map(f => f.label)).toEqual(["sky +X", "sky −X", "sky +Y", "sky −Y", "sky +Z", "sky −Z"]);
        factory.created.forEach((desc, face) => {
            expect(desc.data).toHaveLength(2);
            expect(Array.from(desc.data![0])).toEqual([face, 0]);
            expect(Array.from(desc.data![1])).toEqual([face, 1]);
            expect(desc.width).toBe(4);
            expect(desc.height).toBe(4);
            expect(desc.textureFormat).toBe(TextureFormat.RGBA8_UNORM);
        });
    });

    it("throws when the file is not a 6-face cubemap", () => {
        const factory = createFactory();
        expect(() => factory.createCubeTextureFacesFromKtx2(cubeKtx({ numFaces: 1 })))
            .toThrow(/has 1 faces; a cubemap needs exactly 6/);
    });

    it("throws for a cubemap array", () => {
        const factory = createFactory();
        expect(() => factory.createCubeTextureFacesFromKtx2(cubeKtx({ isArray: true, numLayers: 2 })))
            .toThrow(/is a cubemap array \(2 layers\)/);
    });

    it("throws when generateMipmaps is requested for a single-level block-compressed file", () => {
        const factory = createFactory();
        const ktx = cubeKtx({ vkFormat: VkFormat.BC7_UNORM_BLOCK, numLevels: 1 });
        expect(() => factory.createCubeTextureFacesFromKtx2(ktx, undefined, undefined, undefined, true))
            .toThrow(/mipmaps can't be generated on the GPU for compressed formats/);
    });
});
