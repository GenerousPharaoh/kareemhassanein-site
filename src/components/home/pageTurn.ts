// The front of each leaf is a painting, the back is the next index.
// Bend the sheet along a circular arc of fixed length. The lower corner
// leads the upper corner slightly, so the fold travels across the paper.
const vertex = `#version 300 es
precision highp float;
uniform float phase;
out vec2 paper;
out float angle;
out float lift;
const float PI = 3.14159265;
const vec2 corner[6] = vec2[6](
  vec2(0,0), vec2(0,1), vec2(1,0), vec2(1,0), vec2(0,1), vec2(1,1)
);
void main() {
  int cell = gl_VertexID / 6;
  paper = (vec2(cell % 48, cell / 48) + corner[gl_VertexID % 6]) / vec2(48,14);
  float t = phase + .115 * (paper.y - .5) * sin(PI * phase);
  float bend = sin(PI * t) * .79;
  float start = PI * t + bend;
  angle = start - 2. * bend * paper.x;
  float arc = bend * paper.x;
  float radius = arc < .0001 ? paper.x : sin(arc) / bend;
  float x = radius * cos(start - arc);
  lift = radius * sin(start - arc);
  float y = 1. - 2. * paper.y;
  float w = 1. - .13 * lift;
  gl_Position = vec4((x + .05 * lift) / 1.04, (y + .18 * lift) / 1.5, -.7 * lift, w);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 paper;
in float angle;
in float lift;
uniform sampler2D front;
uniform sampler2D back;
uniform float shadow;
uniform float edge;
out vec4 color;
void main() {
  bool face = gl_FrontFacing;
  vec3 dye = face ? texture(front, paper).rgb : texture(back, vec2(1.-paper.x, paper.y)).rgb;
  // Soft falloff along the spine, with a narrow highlight at the shoulder.
  float u = paper.x;
  float gutter = 1. - .39 * exp(-24.*u) - .12 * exp(-6.*u);
  float ridge = .052 * exp(-360.*pow(abs(u-.117),2.));
  float side = face ? 1. : -1.;
  float diffuse = max(0., side * (.34 * sin(angle) + .93 * cos(angle)));
  float sheen = .092 * pow(max(0.,side * (.5 * sin(angle) + .866 * cos(angle))), 20.);
  float lit = (.60 + .42 * diffuse) * (1.015 - .070 * paper.y);
  float occlusion = shadow * (1.-smoothstep(edge-.28, edge+.2, u));
  vec3 rgb = dye * (lit * gutter + ridge) + vec3(sheen + .038 * lift);
  rgb *= 1. - occlusion;
  color = vec4(rgb, 1.);
}`;

function picture(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

export async function createAtlas(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const pages = [
    ...canvas.parentElement!.querySelectorAll('img'),
    ...['hip', 'shoulder'].flatMap(region => ['menu', 'art'].map(side =>
      picture(`/identity/intro/atlas/${side}-${region}.webp`))),
  ];
  await Promise.all(pages.map(image => image.decode()));
  signal.throwIfAborted();

  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL2 unavailable');
  const program = gl.createProgram()!;
  const textures: WebGLTexture[] = [];
  signal.addEventListener('abort', () => {
    textures.forEach(texture => gl.deleteTexture(texture));
    gl.deleteProgram(program);
  }, { once: true });
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Page shaders did not link');
  gl.useProgram(program);
  for (const img of pages) {
    const texture = gl.createTexture()!;
    textures.push(texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const phase = gl.getUniformLocation(program, 'phase');
  const shadow = gl.getUniformLocation(program, 'shadow');
  const edge = gl.getUniformLocation(program, 'edge');
  gl.uniform1i(gl.getUniformLocation(program, 'front'), 0);
  gl.uniform1i(gl.getUniformLocation(program, 'back'), 1);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  const leaf = (t: number, front: number, back: number, shade = 0, reach = 0) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[front]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[back]);
    gl.uniform1f(phase, t);
    gl.uniform1f(shadow, shade);
    gl.uniform1f(edge, reach);
    gl.drawArrays(gl.TRIANGLES, 0, 48 * 14 * 6);
  };

  let previous = -1;
  return (progress: number) => {
    // Each turn occupies just under a quarter of the cycle. Between turns
    // the canvas keeps its last frame while CSS moves the entire volume.
    const second = progress >= .46;
    const from = second ? 2 : 0;
    const u = Math.min(1, Math.max(0, (progress - (second ? .49 : .115)) / .242));
    const t = u * u * (3 - 2 * u);
    const spread = from + 2 * t;
    const width = Math.min(1600, Math.round(canvas.clientWidth * Math.min(2.25, Math.max(1.6, window.devicePixelRatio))));
    if (!width || previous === spread && canvas.width === width) return;
    previous = spread;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width / 1.04 * 1.5 * 7 / 12);
      gl.viewport(0, 0, width, canvas.height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const height = Math.sin(t * Math.PI);
    const reach = Math.cos(t * Math.PI) + height * .32;
    leaf(1, from, from, height * .54, -reach + height * .28);
    leaf(0, from + 3, from + 3, height * .46, reach);
    leaf(t, from + 1, from + 2);
    if (!canvas.hasAttribute('data-ready') && !gl.isContextLost()) canvas.dataset.ready = '';
  };
}
