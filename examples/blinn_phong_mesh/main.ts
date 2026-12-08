import {runWithBackendSwitcher} from "../shared/backendSwitcher.ts";
import {
    Color,
    AmbientLightNode,
    CameraNode3D,
    Framework,
    DirectionalLightNode,
    MeshNode,
    PointLightNode,
    Scene,
    type GameTime,
    type IFramework,
    type IRenderableMesh,
    type PerspectiveCamera, IFrameworkConfiguration,
} from "../../src";
import cubeUrl from "./assets/cube.obj?url";

const status = document.querySelector<HTMLParagraphElement>("#status")!;

runWithBackendSwitcher("#game-canvas", ({canvas, backend, isCurrent}) => {
    const config: IFrameworkConfiguration = {
        canvas,
        gpuBackend: backend,
    };

    const framework: IFramework = new Framework(config);

    let camera: PerspectiveCamera | undefined;
    let scene: Scene | undefined;
    let cube: IRenderableMesh | undefined;
    let ambientNode: AmbientLightNode | undefined;
    const pointLightNodes: PointLightNode[] = [];
    let angle = 0;
    /** Radians per second, so the speed does not depend on the frame rate. */
    const rotationSpeed = 0.6;

    framework.addOnLoadContentListener(async () => {
        try {
            // The scene is a tree of nodes; camera, lights and meshes are wrapped in nodes.
            scene = new Scene(framework);
            // The scene gives the camera of the last active CameraNode3D to the materials of its meshes.
            camera = framework.cameraFactory.createPerspectiveCamera({
                aspectRatio: canvas.width / canvas.height,
                position: [0, 0, 3],
            });
            scene.add(new CameraNode3D(camera));
            // Light nodes create their light through framework.lightsFactory; their properties forward to it.
            ambientNode = new AmbientLightNode(framework);
            ambientNode.color = new Color(0.4, 0.4, 0.4);
            scene.add(ambientNode);

            // The camera sits at world z = 3 looking at the origin, so this light shines from behind it onto the visible faces.
            const sun = new DirectionalLightNode(framework);
            sun.name = "sun";
            sun.intensity = 0.8;
            sun.setDirection([-0.4, -0.6, 1]);
            scene.add(sun);
            // Two coloured point lights orbiting the cube; positions are updated every frame.
            for (const [name, color] of [["warm", new Color(1.0, 0.5, 0.2)], ["cool", new Color(0.2, 0.5, 1.0)]] as const) {
                const node = new PointLightNode(framework);
                node.name = name;
                node.color = color;
                node.intensity = 1.2;
                node.linear = 0.35;
                node.quadratic = 0.44;
                pointLightNodes.push(node);
                scene.add(node);
            }

            // One submesh per usemtl range with Blinn-Phong materials from the .mtl (Kd, Ka falling back to Kd, Ks, Ns),
            // Each material owns its lights buffer; scene.update() hands it the scene's ambient light and light lists.
            // Same as framework.objLoader.loadAsync(cubeUrl, {projectionViewBuffer, cameraPositionBuffer}).
            cube = await framework.content.loadBlinnPhongMeshAsync(cubeUrl, camera);
            scene.add(new MeshNode(cube));
            status.textContent = `Loaded cube.obj: ${cube.subMeshes.length} submeshes, Blinn-Phong materials, ambient light.`;
        } catch (error) {
            if (!isCurrent()) {
                return;
            }
            status.textContent = error instanceof Error ? error.message : String(error);
        }
    });

    let orbitAngle = 0;
    const orbitSpeed = 1.2; // radians per second

    framework.addOnUpdateListener((time: GameTime) => {
        if (camera == null || cube == null || scene == null || ambientNode == null) {
            return;
        }

        // Slowly pulse the ambient light, so scene.update() has something to upload.
        ambientNode.intensity = 0.75 + 0.5 * Math.sin(time.elapsedTimeSec);

        // Orbit the point lights around the cube (radius 1.6), opposite each other, tilted on y.
        orbitAngle += orbitSpeed * time.deltaTimeSec;
        pointLightNodes.forEach((node, i) => {
            const a = orbitAngle + i * Math.PI;
            node.setPosition([1.6 * Math.cos(a), 0.6 * Math.sin(a * 2), 1.6 * Math.sin(a)]);
        });
        scene.update(time);

        angle += rotationSpeed * time.deltaTimeSec;
        // Euler radians (x, y, z), applied Y then X; the mesh pushes its model matrix into the submesh materials when it renders.
        if (cube) {
            cube.transform.rotation = [angle * 0.7, angle, 0];
        }

        camera.update(time);
    });

    framework.addOnRenderListener(() => {
        scene?.render();
    });

    return {
        framework,
        afterInitialize: () => {
            framework.renderer.clearColor = Color.cornerFlowerBlue();
        },
        dispose: () => scene?.dispose(),
    };
});
