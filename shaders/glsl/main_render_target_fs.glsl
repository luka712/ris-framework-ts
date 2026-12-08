#version 300 es
precision highp float;

#include "modules/color_conversion.glsl"

in vec2 v_texCoord;
out vec4 outColor;

uniform sampler2D u_texture;

// std140, 16 bytes: u_flipY, u_colorConversion, 8 bytes of padding.
// The main render target is RGBA8_UNORM_SRGB with SRGB output, so sampling returns linear values;
// the default framebuffer does not encode, so the shader does.
layout(std140) uniform FragmentDataBuffer {
    // 1.0 flips the texture vertically (render target to default framebuffer), 0.0 samples as-is.
    highp float u_flipY;
    // 1.0 encodes linear to sRGB (output color space SRGB), 0.0 passes through.
    highp float u_colorConversion;
};

void main()
{
    float y = u_flipY > 0.5 ? 1.0 - v_texCoord.y : v_texCoord.y;
    vec4 color = texture(u_texture, vec2(v_texCoord.x, y));
    outColor = u_colorConversion > 0.5 ? vec4(linearToSrgb(color.rgb), color.a) : color;
}
