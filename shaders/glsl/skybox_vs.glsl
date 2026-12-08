#version 300 es

layout(location = 0) in vec3 a_position;
layout(location = 1) in vec4 a_color;

out vec3 v_texCoords;
out vec4 v_color;

layout(std140) uniform ProjectionBuffer
{
	mat4 u_projection;
};

layout(std140) uniform ViewBuffer
{
	mat4 u_view;
};

void main()
{
	v_texCoords = a_position;
	v_color = a_color;

	// Remove translation so the skybox stays locked to the camera.
	mat4 view = mat4(mat3(u_view));

	vec4 pos = u_projection * view * vec4(a_position, 1.0);

	// Force depth to the far plane.
	gl_Position = pos.xyww;
}
