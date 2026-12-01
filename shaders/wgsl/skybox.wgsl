// Skybox shader (WebGPU). Hand-maintained, mirrors glsl/skybox_*.glsl.
//
// Bind groups (WebGpuSkyboxRenderPipeline):
//   group 0: binding 0 = projection matrix, binding 1 = view matrix (vertex)
//   group 1: binding 0 = cube texture (cube view), binding 1 = sampler (fragment)

@group(0) @binding(0) var<uniform> projection : mat4x4<f32>;
@group(0) @binding(1) var<uniform> view : mat4x4<f32>;

@group(1) @binding(0) var cubeTexture : texture_cube<f32>;
@group(1) @binding(1) var textureSampler : sampler;

struct VertexInput
{
    @location(0) position : vec3<f32>,
    @location(1) color : vec4<f32>,
};

struct VertexOutput
{
    @builtin(position) position : vec4<f32>,
    @location(0) texCoords : vec3<f32>,
    @location(1) color : vec4<f32>,
};

@vertex
fn main_vs(input : VertexInput) -> VertexOutput
{
    var output : VertexOutput;
    output.texCoords = input.position;
    output.color = input.color;

    // Remove translation so the skybox stays locked to the camera.
    let rotation = mat4x4<f32>(
        vec4<f32>(view[0].xyz, 0.0),
        vec4<f32>(view[1].xyz, 0.0),
        vec4<f32>(view[2].xyz, 0.0),
        vec4<f32>(0.0, 0.0, 0.0, 1.0));

    let pos = projection * rotation * vec4<f32>(input.position, 1.0);

    // Force depth to the far plane (z / w = 1).
    output.position = pos.xyww;
    return output;
}

@fragment
fn main_fs(input : VertexOutput) -> @location(0) vec4<f32>
{
    return textureSample(cubeTexture, textureSampler, input.texCoords) * input.color;
}
