import {runWithBackendSwitcher} from "../shared/backendSwitcher.ts";
import {
    CameraNode3D,
    Color,
    Framework,
    type GameTime,
    type ICubeTexture,
    type IFramework, IFrameworkConfiguration,
    type OrbitCamera,
    Scene,
    SkyboxNode,
} from "../../src";
import skyboxUrl from "./assets/skybox.ktx2?url";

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
            // A 6-face KTX2 cubemap.
            texture = await framework.content.loadCubeTextureKtx2Async(skyboxUrl);
            scene = new Scene(framework);
            // Drag with the left mouse button to look around, scroll to zoom.
            camera = framework.cameraFactory.createOrbitCamera(60, canvas.width / canvas.height, 0.1, 100);
            camera.sensitivity = 10;
            scene.add(new CameraNode3D(camera));
            // The SkyboxNode owns its cube mesh and material; the scene gives the material its camera.
            scene.add(new SkyboxNode(framework, texture));
            status.textContent = "Loaded skybox.ktx2: drag to look around.";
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
        // The scene does not dispose textures, so free the cube texture here.
        dispose: () => {
            scene?.dispose();
            texture?.dispose();
        },
    };
});
