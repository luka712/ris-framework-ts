import mainRenderTargetVS from "../../../shaders/glsl/main_render_target_vs.glsl?raw";
import mainRenderTargetFS from "../../../shaders/glsl/main_render_target_fs.glsl?raw";
import spriteVS from "../../../shaders/glsl/sprite/sprite_vs.glsl?raw";
import spriteFS from "../../../shaders/glsl/sprite/sprite_fs.glsl?raw";
import spriteSingleChannelVS from "../../../shaders/glsl/sprite/sprite_single_channel_vs.glsl?raw";
import spriteSingleChannelFS from "../../../shaders/glsl/sprite/sprite_single_channel_fs.glsl?raw";
import spriteTwoChannelVS from "../../../shaders/glsl/sprite/sprite_two_channel_vs.glsl?raw";
import spriteTwoChannelFS from "../../../shaders/glsl/sprite/sprite_two_channel_fs.glsl?raw";
import skyboxVS from "../../../shaders/glsl/skybox_vs.glsl?raw";
import skyboxFS from "../../../shaders/glsl/skybox_fs.glsl?raw";
import inspectTextureMipsVS from "../../../shaders/glsl/inspect/inspect_texture_mips_vs.glsl?raw";
import inspectTextureMipsFS from "../../../shaders/glsl/inspect/inspect_texture_mips_fs.glsl?raw";
import inspectTextureArrayVS from "../../../shaders/glsl/inspect/inspect_texture_array_vs.glsl?raw";
import inspectTextureArrayFS from "../../../shaders/glsl/inspect/inspect_texture_array_fs.glsl?raw";
import unlitMaterialVS from "../../../shaders/glsl/unlit_material_vs.glsl?raw";
import unlitMaterialFS from "../../../shaders/glsl/unlit_material_fs.glsl?raw";
import unlitTextureArrayMaterialFS from "../../../shaders/glsl/unlit_texture_array_material_fs.glsl?raw";
import unlitCubeMaterialVS from "../../../shaders/glsl/unlit_cube_material_vs.glsl?raw";
import unlitCubeMaterialFS from "../../../shaders/glsl/unlit_cube_material_fs.glsl?raw";
import forwardBlinnPhongVS from "../../../shaders/glsl/forward_blinn_phong_material_vs.glsl?raw";
import forwardBlinnPhongFS from "../../../shaders/glsl/forward_blinn_phong_material_fs.glsl?raw";
import colorConversion from "../../../shaders/glsl/modules/color_conversion.glsl?raw";


/**
 * One built-in GLSL or WGSL shader registry entry.
 * `path` is set only for an importable module. By default, absent, and the entry is a program.
 * `vertex` and `fragment` are WebGL sources. By default, absent.
 * `shader` is a WGSL render program (vertex and fragment entry points) or a module body pulled in with `#include`. By default, absent.
 * `compute` is a WGSL compute program. By default, absent.
 * `reflection` is reserved. By default, absent. Built-in GLSL entries set `{}`.
 */
export interface InternalShader {

    /** The path to the shader module. By default, absent. */
    path?: string;

    /** The vertex shader. Used by WebGL2 shaders. By default, absent. */
    vertex?: string;

    /** The fragment shader. Used by WebGL2 shaders. By default, absent. */
    fragment?: string;

    /** The compute shader. Used by WebGPU compute programs. By default, absent. */
    compute?: string;

    /** The WGSL render program, or a module body (GLSL or WGSL) pulled in with `#include`. By default, absent. */
    shader?: string;

    /** The reflection data. By default, absent. Built-in GLSL entries set `{}`. */
    reflection?: any; // This will be type in the future.
}

/**
 * Built-in GLSL programs and modules keyed by shader id.
 * Programs set `vertex` and `fragment`; modules set `path` and `shader` and are pulled in with `#include "<path>"`.
 * @internal
 */
export const GlslShaderModuleContent : {[id: string]: InternalShader} = {

    "main_render_target": {
        "vertex": mainRenderTargetVS,
        "fragment": mainRenderTargetFS,
        "reflection": {}
    },

    "sprite": {
        "vertex": spriteVS,
        "fragment": spriteFS,
        "reflection": {}
    },

    "sprite_single_channel": {
        "vertex": spriteSingleChannelVS,
        "fragment": spriteSingleChannelFS,
        "reflection": {}
    },

    "sprite_two_channel": {
        "vertex": spriteTwoChannelVS,
        "fragment": spriteTwoChannelFS,
        "reflection": {}
    },

    skybox: {
        vertex: skyboxVS,
        fragment: skyboxFS,
        reflection: {}
    },

    inspect_texture_mips: {
        vertex: inspectTextureMipsVS,
        fragment: inspectTextureMipsFS,
        reflection: {}
    },

    inspect_texture_array: {
        vertex: inspectTextureArrayVS,
        fragment: inspectTextureArrayFS,
        reflection: {}
    },

    "unlit_material": {
        "vertex": unlitMaterialVS,
        "fragment": unlitMaterialFS,
        "reflection": {}
    },

    // Shares the unlit vertex shader; the fragment shader samples a sampler2DArray.
    unlit_texture_array_material: {
        vertex: unlitMaterialVS,
        fragment: unlitTextureArrayMaterialFS,
        reflection: {}
    },

    unlit_cube_material: {
        vertex: unlitCubeMaterialVS,
        fragment: unlitCubeMaterialFS,
        reflection: {}
    },

    "forward_blinn_phong_material": {
        "vertex": forwardBlinnPhongVS,
        "fragment": forwardBlinnPhongFS,
        "reflection": {}
    },

    color_conversion: {
        path: "modules/color_conversion.glsl",
        shader: colorConversion,
        reflection: {}
    }
}

import mainFrameBuffer from "../../../shaders/wgsl/main_frame_buffer.wgsl?raw";
import unlitMaterial from "../../../shaders/wgsl/unlit_material.wgsl?raw";
import unlitTextureArrayMaterial from "../../../shaders/wgsl/unlit_texture_array_material.wgsl?raw";
import unlitCubeMaterial from "../../../shaders/wgsl/unlit_cube_material.wgsl?raw";
import meshVertexWgsl from "../../../shaders/wgsl/modules/mesh_vertex.wgsl?raw";
import forwardBlinnPhongMaterial from "../../../shaders/wgsl/forward_blinn_phong_material.wgsl?raw";
import sprite from "../../../shaders/wgsl/sprite/sprite.wgsl?raw";
import spriteSingleChannel from "../../../shaders/wgsl/sprite/sprite_single_channel.wgsl?raw";
import spriteTwoChannel from "../../../shaders/wgsl/sprite/sprite_two_channel.wgsl?raw";
import inspectTextureMips from "../../../shaders/wgsl/inspect/inspect_texture_mips.wgsl?raw";
import inspectTextureArrayWgsl from "../../../shaders/wgsl/inspect/inspect_texture_array.wgsl?raw";
import skyboxWgsl from "../../../shaders/wgsl/skybox.wgsl?raw";
import colorConversionWgsl from "../../../shaders/wgsl/modules/color_conversion.wgsl?raw";
import resizeWgsl from "../../../shaders/wgsl/modules/resize.wgsl?raw";
import downsampleTextureWgsl from "../../../shaders/wgsl/utilities/downsample_texture.wgsl?raw";

/**
 * The framework's built-in WGSL programs and modules, keyed by the same ids the WebGL backend uses where one exists.
 * Render programs set `shader` (`main_vs` and `main_fs` entry points). Compute programs set `compute`.
 * Modules also set `path` and are pulled in with `#include "<path>"`. `vertex` and `fragment` are absent on these entries.
 * @internal
 */
export const WgslShaderModuleContent: { [id: string]: InternalShader } = {
    main_frame_buffer: {
        shader: mainFrameBuffer
    },
    unlit_material: {
        shader: unlitMaterial
    },
    unlit_texture_array_material: { shader: unlitTextureArrayMaterial },
    unlit_cube_material: { shader: unlitCubeMaterial },
    forward_blinn_phong_material: { shader: forwardBlinnPhongMaterial },
    sprite: { shader: sprite },
    sprite_single_channel: { shader: spriteSingleChannel },
    sprite_two_channel: { shader: spriteTwoChannel },
    inspect_texture_mips: { shader: inspectTextureMips },
    inspect_texture_array: { shader: inspectTextureArrayWgsl },
    skybox: { shader: skyboxWgsl },
    color_conversion: {
        path: "modules/color_conversion.wgsl",
        shader: colorConversionWgsl,
        reflection: {}
    },
    mesh_vertex: {
        path: "modules/mesh_vertex.wgsl",
        shader: meshVertexWgsl,
        reflection: {}
    },
    resize: {
        path: "modules/resize.wgsl",
        shader: resizeWgsl,
        reflection: {}
    },
    downsample_texture: {
        compute: downsampleTextureWgsl,
    },

};
