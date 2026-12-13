import { objectVertex, objectFragment } from './shaders';

type Triple = [number, number, number];
type Rig = { aspect: number; field: number; eye: Triple; };
type Piece = {
  angle: number; straighten: number; vertices: number; indices: number; body: number;
  aoByteOffset: number; materialByteOffset: number;
};
type Model = {
  scenes: [{ extras: Rig }];
  nodes: { name: string; mesh?: number; extras: Piece }[];
  bufferViews: { byteStride: number; byteOffset: number; byteLength: number }[];
  materials: {
    pbrMetallicRoughness: { baseColorFactor: number[]; metallicFactor: number; roughnessFactor: number; baseColorTexture?: unknown };
    emissiveFactor: Triple; extras: { grain: number; tile: number };
  }[];
};

const directory = '/objects/';
async function get(name: string, signal: AbortSignal) {
  const response = await fetch(directory + name, { signal });
  if (!response.ok) throw new Error('Scene unavailable');
  return response;
}
async function bitmap(name: string, signal: AbortSignal) {
  const file = await get(name, signal);
  return createImageBitmap(await file.blob(), { colorSpaceConversion: 'none' });
}

/** GLB produced by scripts/objects. All five meshes use one interleaved
 * layout, with each object's material ranges contiguous in index order. */
function parse(file: ArrayBuffer) {
  const view = new DataView(file);
  if (view.getUint32(0,true) !== 0x46546c67 || view.getUint32(4,true) !== 2 ||
      view.getUint32(8,true) !== file.byteLength) throw new Error('Invalid scene');
  const jsonBytes = view.getUint32(12,true);
  const model: Model = JSON.parse(new TextDecoder().decode(new Uint8Array(file,20,jsonBytes)));
  const buffer = (i: number) => {
    const { byteOffset, byteLength } = model.bufferViews[i];
    return new Uint8Array(file,28 + jsonBytes + byteOffset,byteLength);
  };
  return { model, buffer };
}

export const detailScale = .764;
export type Viewport = Awaited<ReturnType<typeof viewport>>;

export async function viewport(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const gl = canvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: false, antialias: true, powerPreference: 'low-power',
  });
  if (!gl) throw new Error('No WebGL2');
  const [geometry, studio, atlas, leather] = await Promise.all([
    get('scene.glb', signal).then((r) => r.arrayBuffer()),
    bitmap('studio.png',signal), bitmap('atlas.webp',signal), bitmap('grain.webp',signal),
  ]);
  const images = [studio,atlas,leather];
  const destroy: (() => void)[] = [];
  function release() {
    for (const action of destroy.splice(0)) action();
  }
  try {
    signal.throwIfAborted();
    const { model, buffer } = parse(geometry);
    const rig = model.scenes[0].extras;
    function program(g: WebGL2RenderingContext, vertex: string, fragment: string) {
      const p = g.createProgram()!;
      destroy.push(() => g.deleteProgram(p));
      for (const [i,code] of [vertex,fragment].entries()) {
        const shader = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER)!;
        g.shaderSource(shader,code);
        g.compileShader(shader);
        g.attachShader(p,shader);
        g.deleteShader(shader);
      }
      g.linkProgram(p);
      if (!g.getProgramParameter(p,g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? 'Scene shaders');
      g.useProgram(p);
      const uniform = (name: string) => g.getUniformLocation(p,name);
      return { p, uniform, camera: uniform('camera'), lift: uniform('lift') };
    }
    const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
    images.forEach((img,i) => {
      if (img.height > gl.getParameter(gl.MAX_TEXTURE_SIZE)) throw new Error('Image exceeds device limit');
      const texture = gl.createTexture()!;
      destroy.push(() => gl.deleteTexture(texture));
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,img);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,i === 1 ? gl.CLAMP_TO_EDGE : gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,i === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (i) gl.generateMipmap(gl.TEXTURE_2D);
      if (i === 1 && anisotropy) {
        const max=gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(max,4));
      }
    });
    const enamel = program(gl,objectVertex,objectFragment);
    gl.uniform1i(enamel.uniform('studio'),0);
    gl.uniform1i(enamel.uniform('atlas'),1);
    gl.uniform1i(enamel.uniform('leather'),2);
    gl.uniform1f(enamel.uniform('closeHeight'),rig.field / rig.aspect * detailScale);
    gl.uniform4f(enamel.camera,rig.field,rig.aspect,1,rig.eye[2]);
    const straighten = enamel.uniform('straighten');
    const tilt = enamel.uniform('angle');
    const bearing = enamel.uniform('study');
    const spread = enamel.uniform('spread');
    const colour: number[] = [], optics: number[] = [];
    for (const m of model.materials) {
      const p = m.pbrMetallicRoughness;
      colour.push(...p.baseColorFactor.slice(0,3),m.extras.tile + 1);
      optics.push(p.metallicFactor,p.roughnessFactor,m.emissiveFactor[0],m.extras.grain);
    }
    gl.uniform4fv(enamel.uniform('colour[0]'),colour);
    gl.uniform4fv(enamel.uniform('optics[0]'),optics);

    const pieces = model.nodes.filter((n) => n.mesh !== undefined).map(({ name,extras }) => {
      const { vertices, indices, body, angle, straighten } = extras;
      const vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      destroy.push(() => gl.deleteVertexArray(vao));
      for (const [target,view] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices]]) {
        const vbo = gl.createBuffer();
        gl.bindBuffer(target,vbo);
        gl.bufferData(target,buffer(view),gl.STATIC_DRAW);
        destroy.push(() => gl.deleteBuffer(vbo));
      }
      const stride = model.bufferViews[vertices].byteStride;
      const attributes = [
        [3,gl.FLOAT,0,0], [3,gl.BYTE,1,12], [1,gl.UNSIGNED_BYTE,1,extras.aoByteOffset],
        [2,gl.UNSIGNED_SHORT,1,16], [3,gl.SHORT,1,20], [1,gl.UNSIGNED_SHORT,0,extras.materialByteOffset],
        [3,gl.BYTE,1,28], [1,gl.UNSIGNED_BYTE,0,31],
      ];
      attributes.forEach(([count,type,norm,offset],i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,count,type,!!norm,stride,offset);
      });
      return { vao, body, angle, straighten, name };
    });
    gl.bindVertexArray(null);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Scene buffers');
    let width = 0, height = 0, limit = 2;
    let last = 0, slow = 0;
    function resize(w: number, h: number) {
      width=w; height=h;
    }
    function draw(active: number, lift = 0, study = 0, unfold = 0) {
      if (!width || !height || !gl || gl.isContextLost()) return;
      const now = performance.now();
      const elapsed = now-last;
      if (elapsed < 105 && elapsed > 24) {
        if (++slow > 6) { limit = Math.max(.88,limit*.72); slow = 0; }
      } else if (elapsed < 20) slow = 0;
      last=now;
      const ratio = Math.min(window.devicePixelRatio,limit,1650/width);
      const w = Math.round(width*ratio), h = Math.round(height*ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width=w; canvas.height=h;
        gl.viewport(0,0,w,h);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const part = pieces[active];
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(enamel.lift,lift);
      gl.uniform1f(bearing,study);
      gl.uniform1f(spread,unfold);
      gl.uniform1f(tilt,part.angle);
      gl.uniform1f(straighten,part.straighten ?? 0);
      gl.bindVertexArray(part.vao);
      gl.drawElements(gl.TRIANGLES,part.body,gl.UNSIGNED_SHORT,0);
      gl.bindVertexArray(null);
    }
    return { draw, resize, release, pieces, canvas };
  } catch (error) {
    release();
    throw error;
  } finally {
    for (const img of images) img.close();
  }
}
