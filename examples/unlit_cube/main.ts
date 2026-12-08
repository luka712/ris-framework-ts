import {runWithBackendSwitcher} from "../shared/backendSwitcher.ts";
import {
    CameraNode3D,
    Color,
    Framework,
    type GameTime,
    type ICubeTexture,
    type IFramework, IFrameworkConfiguration,
    MeshNode,
    type OrbitCamera,
    Scene,
} from "../../src";
import skyboxUrl from "../skybox/assets/skybox.ktx2?url";

const status = document.querySelector<HTMLParagraphElement>("#status")!;

runWithBackendSwitcher("#game-canvas", ({canvas, backend, isCurrent}) => {
    const config: IFrameworkConfiguration = {};
    config.canvas = canvas;
    config.gpuBackend = backend;

    const framework: IFramework = new Framework(config);

    let camera: OrbitCamera | undefined;
    let scene: Scene | undefined;
    let texture: ICubeTexture | undefined;

    framework.addOnLoadContentListener(async () => {
        try {
            texture = await framework.content.loadCubeTextureKtx2Async(skyboxUrl);
            const material = framework.materialFactory.createUnlitCubeMaterial();
            material.diffuseTexture = texture;
            const geometry = framework.geometryBuilder.sphereGeometry();
            const mesh = framework.meshFactory.create(geometry, material);

            scene = new Scene(framework);
            camera = framework.cameraFactory.createOrbitCamera(60, canvas.width / canvas.height, 0.1, 100);
            camera.sensitivity = 10;
            scene.add(new CameraNode3D(camera));
            scene.add(new MeshNode(mesh));
            status.textContent = "Loaded sphere with skybox.ktx2: drag to look around.";
        } catch (error) {
            if (!isCurrent()) {
                return;
            }
            status.textContent = error instanceof Error ? error.message : String(error);
        }
    });

    framework.addOnUpdateListener((time: GameTime) => {
        if (camera == null || scene == null) {
            return;
        }
        camera.update(time);
        scene.update(time);
    });

    framework.addOnRenderListener(() => {
        scene?.render();
    });

    return {
        framework,
        afterInitialize: () => {
            framework.renderer.clearColor = Color.black();
        },
        dispose: () => {
            scene?.dispose();
            texture?.dispose();
        },
    };
});
