#version 300 es
precision mediump float;

in vec4 v_color;
in vec2 v_texCoords;

layout(location = 0) out vec4 o_outputColor;

uniform sampler2D u_texture;

void main()
{
    o_outputColor = vec4(texture(u_texture, v_texCoords).rrr * v_color.rgb, 1.0);
}