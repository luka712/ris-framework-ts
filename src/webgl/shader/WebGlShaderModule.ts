import type {WebGlGraphicsDevice} from "../WebGlGraphicsDevice.ts";
import {WebGlUtilities} from "../utilities/WebGlUtilities.ts";
import {WebGlConverter} from "../utilities/WebGlConverter.ts";
import {type IFramework, ShaderStage} from "../../api";
import {GlslShaderModuleContent, type InternalShader} from "../../api/content/ShaderModuleContent.ts";
import {AShaderModule} from "../../api/shader/AShaderModule.ts";
import type {ShaderReflection, ShaderUniformBlock, StageInput} from "../../api/shader/ShaderReflection.ts";


/**
 * The WebGL shader module: a linked GLSL program built from a {@link GlslShaderModuleContent} entry.
 * Expands full-line `#include "path"` lines, then replaces `##KEY##` tokens.
 */
export class WebGlShaderModule extends AShaderModule {

    private readonly _graphicsDevice: WebGlGraphicsDevice;
    private readonly _gl: WebGL2RenderingContext;

    private _program?: WebGLProgram;

    /**
     * The constructor of the WebGL shader module. Compiles and links the program.
     * @param framework The framework. Its graphics device must be a WebGL2 device.
     * @param shaderFilePath Key in {@link GlslShaderModuleContent}, for example `unlit_material`.
     * @param keyValueDictionary Optional `##KEY##` names to numbers. By default, omitted, so no token is replaced.
     * @throws Error when the shader id or an `#include` is unknown, or compiling or linking fails.
     */
    public constructor(framework: IFramework, shaderFilePath: string, keyValueDictionary?: { [id: string]: number }) {
        super();
        this._graphicsDevice = framework.graphicsDevice as WebGlGraphicsDevice;
        this._gl = this._graphicsDevice.gl;
        this._program = this._loadShaders(shaderFilePath, keyValueDictionary);
        this.reflection = this._createReflectionData(this._program);/**/
    }

    /** @inheritdoc */
    protected shaderModuleContent: { [id: string]: InternalShader; } = GlslShaderModuleContent;

    /**
     * The linked WebGL program of this shader module. Undefined after {@link dispose}.
     */
    public get program(): WebGLProgram | null | undefined {
        return this._program;
    }

    /**
     * Builds the program for `shaderFilePath`: expands includes, replaces `##KEY##` tokens, compiles and links.
     * @param shaderFilePath Key in {@link GlslShaderModuleContent}.
     * @param keyValueDictionary Optional replacements. By default, omitted.
     * @returns The linked program.
     * @private
     */
    private _loadShaders(shaderFilePath: string, keyValueDictionary?: { [id: string]: number }): WebGLProgram {

        const internalShader = GlslShaderModuleContent[shaderFilePath];

        let vertexShaderSource = "";
        let fragmentShaderSource = "";
        if (internalShader) {
            const vertexSource = internalShader.vertex;
            const fragmentSource = internalShader.fragment;
            if (!vertexSource) {
                throw new Error(`WebGlShaderModule: the vertex shader source is missing for '${shaderFilePath}'.`);
            }
            if (!fragmentSource) {
                throw new Error(`WebGlShaderModule: the fragment shader source is missing for '${shaderFilePath}'.`);
            }
            vertexShaderSource = vertexSource;
            fragmentShaderSource = fragmentSource;

            vertexShaderSource = this._injectModules(vertexShaderSource);
            fragmentShaderSource = this._injectModules(fragmentShaderSource);

            this.stages = [ShaderStage.VERTEX, ShaderStage.FRAGMENT];

        } else {

            throw new Error(`WebGlShaderModule: GLSL shader '${shaderFilePath}' is not a built-in shader (GlslShaderModuleContent); loading shaders from files is not implemented for WebGL2 yet.`);

            // TODO: THIS API SUCKS, WE NEED BETTER WAY TO LOAD SHADER

            // TODO: this is not complete we need to determine how it will be loaded from files.
            // Most likely content pipeline will be source of truth
            // vertexShaderSource = await this._shaderLoader.load(shaderFilePath, GpuBackend.WEB_GL, [ShaderStage.VERTEX]);
            // fragmentShaderSource = await this._shaderLoader.load(shaderFilePath, GpuBackend.WEB_GL, [ShaderStage.FRAGMENT]);
        }

        if (keyValueDictionary) {
            for (const key in keyValueDictionary) {
                vertexShaderSource = vertexShaderSource.replace(`##${key}##`, String(keyValueDictionary[key]));
                fragmentShaderSource = fragmentShaderSource.replace(`##${key}##`, String(keyValueDictionary[key]));
            }
        }

        const vertexShader = WebGlUtilities.shader.createVertexShader(this._gl, vertexShaderSource);
        const fragmentShader = WebGlUtilities.shader.createFragmentShader(this._gl, fragmentShaderSource);

        const program = WebGlUtilities.program.create(this._gl, vertexShader, fragmentShader);

        // Clean up shaders after linking.
        this._gl.deleteShader(vertexShader);
        this._gl.deleteShader(fragmentShader);

        return program;
    }

    private _createReflectionData(program: WebGLProgram): ShaderReflection {

        const gl = this._gl;

        // Attributes
        const inputs: StageInput[] = [];
        const attributeCount = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);

        for (let i = 0; i < attributeCount; i++) {
            const attribute = gl.getActiveAttrib(program, i) as WebGLActiveInfo;
            const location = gl.getAttribLocation(program, attribute.name);

            inputs.push({
                name: attribute.name,
                location: location,
                format: WebGlConverter.convertGlEnumToVertexFormat(this._gl, attribute.type),
                size: attribute.size,
            });
        }

        // Uniform blocks.
        const activeUniformBlocks: ShaderUniformBlock[] = [];
        const blockCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORM_BLOCKS);

        for (let i = 0; i < blockCount; i++) {
            const name = gl.getActiveUniformBlockName(program, i) as string;

            const blockSize = gl.getActiveUniformBlockParameter(
                program,
                i,
                gl.UNIFORM_BLOCK_DATA_SIZE
            ) as number;

            const binding = gl.getActiveUniformBlockParameter(
                program,
                i,
                gl.UNIFORM_BLOCK_BINDING
            ) as number;

            /*
            const indices = gl.getActiveUniformBlockParameter(
                program,
                i,
                gl.UNIFORM_BLOCK_ACTIVE_UNIFORM_INDICES
            );
             */

            activeUniformBlocks.push({
                name,
                blockSize,
                location: binding,
                group: 0,
            });
        }

        return {
            inputs,
            activeUniformBlocks,
        }
    }

    /** @inheritdoc */
    public dispose(): void {

        if (this._program) {
            this._gl.deleteProgram(this._program);
            this._program = undefined;
        }
    }
}

export default WebGlShaderModule