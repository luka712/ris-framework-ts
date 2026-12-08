// Unlit cube material shader (WebGPU). Hand-maintained, mirrors glsl/unlit_cube_material_*.glsl.
//
// Bind groups (WebGpuUnlitCubeRenderPipeline):
//   group 0: binding 0 = projection view matrix, binding 1 = model matrix (vertex)
//   group 1: binding 0 = cube texture, binding 1 = sampler (fragment)
//   group 2: binding 2 = material (fragment)

@group(0) @binding(0) var<uniform> projectionView : mat4x4<f32>;
@group(0) @binding(1) var<uniform> model : mat4x4<f32>;

struct Material
{
    diffuseColor : vec4<f32>,
};

@group(1) @binding(0) var cubeTexture : texture_cube<f32>;
@group(1) @binding(1) var cubeSampler : sampler;

@group(2) @binding(2) var<uniform> material : Material;

struct VertexInput
{
    @location(0) position : vec3<f32>,
    @location(1) color : vec4<f32>,
    @location(2) texCoord : vec2<f32>,
};

struct VertexOutput
{
    @builtin(position) position : vec4<f32>,
    @location(0) color : vec4<f32>,
    @location(1) texCoords : vec3<f32>,
};

@vertex
fn main_vs(input : VertexInput) -> VertexOutput
{
    var output : VertexOutput;
    output.position = projectionView * model * vec4<f32>(input.position, 1.0);
    output.color = input.color;
    // Object-space position is the cubemap direction. texCoord is unused (same vertex layout as unlit).
    output.texCoords = input.position;
    return output;
}

@fragment
fn main_fs(input : VertexOutput) -> @location(0) vec4<f32>
{
    return textureSample(cubeTexture, cubeSampler, input.texCoords) * material.diffuseColor * input.color;
}
