# Scene

All scene nodes live in this folder (`scene/node/`). Do not add nodes anywhere else in the project.

Everything under `scene/` is higher level: it is built on top of the lower-level classes (cameras, lights, meshes, materials) and is used only here. Lower-level code must not import from `scene/` or use a `Transform`; only nodes have one.

## Node hierarchy

```
Node
├─ Node3D
│  ├─ CameraNode3D          wraps an ICamera
│  ├─ SkyboxNode            cube + SkyboxMaterial + ICubeTexture
│  ├─ LightNode             abstract; property accessors forward to the light
│  │  ├─ AmbientLightNode
│  │  ├─ DirectionalLightNode
│  │  └─ PointLightNode
│  └─ MeshNode              wraps a root IRenderableMesh, owns its materials
└─ Node2D                   not processed by the scene yet
```

## How a scene is assembled

- A scene is a tree of nodes under `scene.root`; `scene.add(node)` adds to the root.
- Every node has an `active` property. An inactive node is skipped together with its whole subtree.
- `scene.update()` walks the active nodes in hierarchy order (depth first, top to bottom),
  then gives the camera and lights to the materials. `scene.render()` draws skyboxes, then meshes.
- A `Node3D` shares the transform of what it wraps (camera, mesh); light nodes have their own transform, because
  only nodes hold a `Transform` and lights are plain data. Node children do not parent transforms;
  use `Transform.addChild` for that.

## Rules

- **Camera:** the last active `CameraNode3D` in the hierarchy is used.
- **Skybox:** every active `SkyboxNode` is rendered. Keeping only one active is up to the user.
- **Light:** every active light node is applied. For ambient lights the last active `AmbientLightNode` is used;
  without one, the scene's default ambient light is used. Too many directional (3) or point (5) lights throw.
  Light nodes take the framework (`new PointLightNode(framework)`) and create their light with `framework.lightsFactory`;
  setting colour, intensity, etc. on the node updates that light (`node.light`). While walking the tree,
  `scene.update()` calls `node.update(time)` on every active node (a no-op on `Node` unless overridden). The point and
  directional nodes override it: the node's world position becomes `PointLight.position`, and its world forward (-Z)
  becomes `DirectionalLight.direction`. They do it only when `transform.version` changed since the last frame.
- **Mesh:** every active `MeshNode` is rendered.
- `scene.dispose()` disposes every `MeshNode` and `SkyboxNode`, active or not; cameras, lights and textures are not disposed.
