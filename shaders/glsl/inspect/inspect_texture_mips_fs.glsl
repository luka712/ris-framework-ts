#version 300 es
precision mediump float;

in vec4 v_color;
in vec2 v_texCoords;

layout(location = 0) out vec4 o_outputColor;

layout(std140) uniform FragmentDataBuffer {
    float mipLevel;
    float channelMode; // 0 = RGBA, 1 = R as grayscale, 2 = RG
};

uniform sampler2D u_texture;

void main()
{
    vec4 color = textureLod(u_texture, v_texCoords, mipLevel);
    if (channelMode > 1.5) {
        color = vec4(color.r, color.g, 0.0, 1.0);
    } else if (channelMode > 0.5) {
        color = vec4(color.rrr, 1.0);
    }
    o_outputColor = color * v_color;
}