#version 300 es
precision mediump float;

in vec3 v_texCoords;
in vec4 v_color;

layout(location = 0) out vec4 o_outputColor;

uniform samplerCube u_texture;

void main()
{
	o_outputColor = texture(u_texture, v_texCoords) * v_color;
}
