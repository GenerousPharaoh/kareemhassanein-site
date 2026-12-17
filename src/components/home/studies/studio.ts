import { linkProgram } from './linkProgram';
import { vertex, fragment } from './lighting';

const subjects = { kinetikare: 0, folio: 1, endorphins: 2, 'travel-journal': 3, 'tax-relief-counsel': 4 } as const;
export type Study = keyof typeof subjects;
export type Studio = Awaited<ReturnType<typeof openStudio>>;

async function asset(file: string, signal: AbortSignal) {
  const response = await fetch('/objects/' + file, { signal });
  if (!response.ok) throw new Error('Project artwork unavailable');
  return response;
}

// One drawing surface serves the project studies. The glove keeps the
// original renderer shared by the case-study links.
export async function openStudio(target: HTMLCanvasElement | null, signal: AbortSignal, first?: Study) {
  const options: WebGLContextAttributes = {
    alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power',
  };
  // Render once, then transfer ownership of each finished bitmap to the
  // visible scene. Browsers without offscreen WebGL can copy from a
  // detached canvas. The static artwork exporter supplies its own target.
  const screen = !target && typeof OffscreenCanvas !== 'undefined'
    ? new OffscreenCanvas(5, 4) : null;
  const context = screen?.getContext('webgl2', options) ??
    (target ?? document.createElement('canvas')).getContext('webgl2', options);
  if (!context || typeof DecompressionStream === 'undefined') throw new Error('Use stills');
  const gl = context;
  const canvas = gl.canvas;
  const drop: (() => void)[] = [];
  const release = () => drop.splice(0).forEach(fn => fn());
  signal.addEventListener('abort', release, { once: true });
  const program = gl.createProgram()!;
  drop.push(() => gl.deleteProgram(program));
  for (const [index, source] of [vertex, fragment].entries()) {
    const shader = gl.createShader(index ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  // A program the browser has cached links within a frame or two. A first
  // compile takes much longer, and so does the driver's work on its first draw.
  const began = performance.now();
  let warm = false;
  const linked = linkProgram(gl, program, signal).then(() => { warm = performance.now() - began < 100; });
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  const slots = ['studio', 'atlas', 'leather', 'facade', 'entrance', 'signboard', 'stationery'];
  const textures = ['studio.png', 'atlas.webp', 'grain.webp', 'hero/exterior.webp', 'hero/entrance.webp', 'hero/sign.webp', 'hero/folio-print.webp'];
  const requested = new Map<number, Promise<void>>();
  function bindTexture(unit: number) {
    let ready = requested.get(unit);
    if (!ready) {
      ready = asset(textures[unit], signal).then(res => res.blob())
        .then(blob => createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
        .then(bitmap => {
          try {
            signal.throwIfAborted();
            const texture = gl.createTexture()!;
            drop.push(() => gl.deleteTexture(texture));
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, unit === 0 || unit === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, unit === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
            if (unit) gl.generateMipmap(gl.TEXTURE_2D);
            if (unit && anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
              Math.min(4, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          } finally { bitmap.close(); }
        });
      requested.set(unit, ready);
    }
    return ready;
  }

  async function load(name: Study) {
    const response = await asset('hero/' + name + '.mesh', signal);
    const decoded = response.body!.pipeThrough(new DecompressionStream('gzip'));
    const data = await new Response(decoded).arrayBuffer();
    signal.throwIfAborted();
    const [magic, vertices, indices, count] = new Uint32Array(data, 0, 4);
    const begin = 16 + count * 32, end = begin + vertices * 16;
    if (magic !== 0x31484b || count > 64 || end + indices * 2 !== data.byteLength) throw new Error('Project mesh');
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    drop.push(() => gl.deleteVertexArray(vao));
    for (const [target, bytes] of [
      [gl.ARRAY_BUFFER, new Uint8Array(data, begin, end - begin)],
      [gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(data, end)],
    ] as const) {
      const buffer = gl.createBuffer();
      drop.push(() => gl.deleteBuffer(buffer));
      gl.bindBuffer(target, buffer);
      gl.bufferData(target, bytes, gl.STATIC_DRAW);
    }
    // Every attribute is normalized, including the part and finish codes,
    // which the shader scales back. Direct3D then reads all five without a
    // conversion that would recompile the vertex shader on the first draw.
    const fields = [[3,gl.SHORT,0],[3,gl.BYTE,6],[1,gl.UNSIGNED_BYTE,9],[2,gl.UNSIGNED_SHORT,10],[2,gl.UNSIGNED_BYTE,14]];
    fields.forEach(([n, type, offset], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, true, 16, offset);
    });
    gl.bindVertexArray(null);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Project buffers');
    return {
      vao, indices, subject: subjects[name],
      colours: new Float32Array(data, 16, count * 4),
      optics: new Float32Array(data, 16 + count * 16, count * 4),
    };
  }
  async function loadStudy(name: Study) {
    const maps = name === 'folio' ? [0,2,6]
      : name === 'endorphins' ? [0,2,3,4,5]
      : name === 'travel-journal' ? [0,1,2,4] : [0];
    const [model] = await Promise.all([load(name), ...maps.map(bindTexture)] as const);
    return model;
  }

  const cache = new Map<Study, ReturnType<typeof loadStudy>>();
  function prepare(name: Study) {
    let pending = cache.get(name);
    if (!pending) {
      pending = loadStudy(name);
      cache.set(name, pending);
    }
    return pending;
  }

  try {
    // The active mesh and its textures can load while the driver links.
    await Promise.all([linked, first && prepare(first)]);
    signal.throwIfAborted();
  } catch (error) {
    release();
    throw error;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  slots.forEach((name, i) => {
    gl.uniform1i(uniform(name), i);
    if (requested.has(i)) return;
    // Complete placeholder samplers while later artwork loads.
    const seed = gl.createTexture()!;
    drop.push(() => gl.deleteTexture(seed));
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D, seed);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  });
  // Tileable random field for surface pores and masonry. Sampling in
  // model coordinates keeps the microstructure fixed throughout a turn.
  const side = 48;
  const field = new Uint8Array(side ** 3 * 4);
  let seed = 307;
  for (let i = 0; i < field.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223;
    field[i] = seed >>> 24;
  }
  const volume = gl.createTexture()!;
  drop.push(() => gl.deleteTexture(volume));
  gl.uniform1i(uniform('volume'), slots.length);
  gl.activeTexture(gl.TEXTURE0 + slots.length);
  gl.bindTexture(gl.TEXTURE_3D, volume);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, side, side, side, 0, gl.RGBA, gl.UNSIGNED_BYTE, field);
  gl.generateMipmap(gl.TEXTURE_3D);
  const colours = uniform('colour[0]'), optics = uniform('optics[0]');
  const subject = uniform('subject'), time = uniform('progress'), direction = uniform('direction');
  let bound: WebGLVertexArrayObject | undefined;
  const transfer = uniform('transfer');
  const draw = (model: Awaited<ReturnType<typeof load>>, u: number, reverse: boolean, card = 0) => {
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(time, u);
    gl.uniform1f(direction, reverse ? -1 : 1);
    gl.uniform1f(transfer, card);
    if (bound !== model.vao) {
      gl.uniform4fv(colours, model.colours);
      gl.uniform4fv(optics, model.optics);
      gl.uniform1i(subject, model.subject);
      bound = model.vao;
    }
    gl.bindVertexArray(model.vao);
    gl.drawElements(gl.TRIANGLES, model.indices, gl.UNSIGNED_SHORT, 0);
  };
  return { prepare, draw, canvas, release, warm };
}
