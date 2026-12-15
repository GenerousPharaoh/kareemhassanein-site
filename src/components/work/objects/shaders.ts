const finish = `
vec3 aces(vec3 x) {
  return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));
}
float grain(vec2 p) {
  vec3 v = fract(p.xyx*vec3(.1031,.1030,.0973));
  v += dot(v,v.yxz+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}
`;

export const objectVertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float ao;
layout(location=3) in vec2 uv;
layout(location=4) in vec3 form;
layout(location=5) in float material;
layout(location=6) in vec3 front;
layout(location=7) in float part;
uniform vec4 colour[64];
uniform float spread;

uniform vec4 camera, printRegion;
uniform float angle, straighten;
uniform float lift, closeHeight, study;

out vec3 N, V, tex, local;
out float occlusion;
flat out int finish;
mat2 rotate(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }

void main() {
  // Match the C++ pinhole at rest. As the object opens, the front
  // plane settles into the same flat projection as the target screen.
  float t=smoothstep(0.,1.,lift);
  float swing=sin(t*3.14159265);
  // These two forms are displayed in perspective at rest. Cancel the
  // yaw baked into the mesh as their faces meet the capture head-on.
  bool aligned=straighten>0.;
  mat2 turn=rotate(aligned ? straighten*t-.215*swing : (swing+study)*.52*sign(angle));
  mat2 bank=rotate((aligned ? 0. : swing*.095)+angle*(1.-t));
  vec3 f=form, n=front;
  f.xz=turn*f.xz;
  n.xz=turn*n.xz;
  f.xy=bank*f.xy;
  n.xy=bank*n.xy;
  float w=1.-((1.-t)/camera.w+(swing+study)*(aligned ? .14 : .46))*f.z;
  vec2 xy=f.xy*mix(1.,closeHeight,t)/w;
  float z=-f.z;
  // Unfold the four KinetiKare plates, retaining their bevel geometry.
  // Work in the original 1600 x 1000 film coordinates, centred on the
  // same 5:4 viewport as the other models. Part numbers come from the GLB.
  float unfold=0.;
  if (part>.5 && spread>0.) {
    int id=int(part+.5)-1;
    vec2 grid=vec2(id%2,id/2);
    vec2 face=uv;
    if (colour[int(material+.5)].a==5.) {
      face=(uv*vec2(2048.,1024.)-vec2(1028.,4.)-grid*512.)/504.;
    }
    face=(face-.5)*vec2(1.,-1.);
    vec2 wall[4]=vec2[4](vec2(356.,472.),vec2(751.,272.),vec2(554.,513.),vec2(751.,739.));
    vec2 outwards=(grid-.5)*vec2(1.,-1.);
    vec2 spreadView=(outwards*.44+face*.410)*camera.x/camera.y;
    vec2 inWall=((wall[id]-vec2(800.,500.))*vec2(1.,-1.)+face*176.)*camera.x/1600.;
    unfold=smoothstep(.033*float(id),.85+.04*float(id),spread);
    float settle=smoothstep(1.,2.,spread);
    xy=mix(xy,mix(spreadView,inWall,settle),unfold);
    n=normalize(mix(n,vec3(0.,0.,1.),unfold*.8));
    z=-.125*part-.002*f.z;
    w=mix(w,1.,unfold);
  }
  gl_Position=vec4(xy*vec2(2.,2.*camera.y)*w/camera.x,z,w);
  N=normalize(mix(normal,n,t));
  V=normalize(mix(vec3(-position.xy,camera.w-position.z),vec3(0.,0.,1.),t));
  tex=vec3(uv*printRegion.xy+printRegion.zw,1.);
  local=form;
  occlusion=mix(ao,1.,unfold);
  finish=int(material+.5);
}`;

export const objectFragment = `#version 300 es
precision highp float;
in vec3 N, V, tex, local;
in float occlusion;
flat in int finish;
out vec4 result;
uniform sampler2D studio, atlas, leather;
uniform vec4 colour[64], optics[64];
uniform float spread, lift;
${finish}

vec3 light(vec3 d, float level) {
  vec2 uv=vec2(atan(d.x,d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.14159265);
  vec3 encoded=3.*texture(studio,vec2(uv.x,(clamp(uv.y,.004,.996)+level)*.25)).rgb;
  return encoded*encoded;
}
void main() {
  vec4 pigment=colour[finish], params=optics[finish];
  float metal=params.x, rough=params.y, emission=params.z, grainSize=params.w;
  vec3 base=pigment.rgb, capture=vec3(0.);
  if (pigment.a>0.) {
    capture=texture(atlas,tex.xy/tex.z).rgb;
    base*=pow(capture,vec3(2.2));
  }
  vec3 n=normalize(N), v=normalize(V);
  if(dot(n,v)<0.) n=-n;
  vec2 grainUV=local.xy*586.+local.z*61.;
  float noise=grain(grainUV)*(1.-smoothstep(.35,1.45,length(fwidth(grainUV))));
  if(grainSize>.06) {
    vec3 relief=texture(leather,vec2(2.27,2.11)*local.xy+vec2(.76,-.69)*local.z).rgb-.5;
    n=normalize(n+vec3(relief.xy*(1.66*grainSize),0.));
    base*=1.+relief.z*grainSize*2.63;
  }
  float nv=max(dot(n,v),.001);
  vec3 F0=mix(vec3(.03746),base,metal);
  vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
  vec3 reflected=reflect(-v,n);
  float level=clamp((rough-.14)/.32,0.,2.);
  float lower=min(floor(level),1.);
  vec3 spec=mix(light(reflected,lower),light(reflected,lower+1.),level-lower);
  float ambient=.26+.74*occlusion;
  // The illustrated paper has broad unbroken faces. Avoid stretching
  // vertex shading from a single cut corner over an entire sheet.
  if (pigment.a>0. && pigment.a<6.) ambient=mix(.87,1.,occlusion);
  vec3 radiance=(base*light(n,3.)*(1.-metal)*(1.-F)+F*spec)*ambient+emission*base;
  vec3 rgb=aces(radiance)*(1.+noise*grainSize*.44);
  if (pigment.a==4. || pigment.a==2.) {
    // Preserve the photographed print and the screen whites. Add a moving
    // grazing reflection over the curved hide, easing to the original pixels.
    float weight=(1.-smoothstep(.36,1.,lift));
    vec3 sheen=spec*F*ambient;
    float amount=pigment.a==4. ? .62 : .25;
    rgb=capture+(1.-capture)*weight*amount*min(sheen,vec3(.28));
  }
  if (pigment.a==5.) {
    // Match the photographed inks as the lighting gives way to the film.
    rgb=mix(rgb,pow(base/pigment.rgb,vec3(1./2.2)),smoothstep(.0,1.,spread));
  }
  result=vec4(rgb,1.);
}`;
