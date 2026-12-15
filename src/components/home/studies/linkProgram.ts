// Querying LINK_STATUS while a driver is still compiling shaders can stall
// layout and input. Poll the non-blocking completion flag when available.
export async function linkProgram(gl: WebGL2RenderingContext, program: WebGLProgram, signal: AbortSignal) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  gl.linkProgram(program);
  if (parallel) {
    while (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      if (gl.isContextLost()) throw new Error('Lost graphics context');
      await new Promise<number>(resolve => requestAnimationFrame(resolve));
      signal.throwIfAborted();
    }
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Project shaders');
  }
}
