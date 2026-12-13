export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float ao;
layout(location=3) in vec2 uv;
layout(location=4) in vec2 id;

uniform int subject;
uniform float progress;
uniform float direction;

out vec3 N,V,local;
out vec2 tex;
out float occlusion;
flat out int finish;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float ease(float x){return 1.-pow(max(0.,1.-x),3.);}
void main(){
  float u=progress;
  int part=int(id.y+.5);
  float start=1.-ease(min(u*2.5,1.));
  vec3 p=pos,n=normal;
  float pitch=0.,yaw=0.,roll=0.,scale=1.;
  float light=ao;
  if(subject==0){
    // Keep disc/endplate contacts registered. The camera arcs around
    // the specimen, from the vertebral bodies to the posterior arches.
    float turn=smoothstep(.04,.84,u);
    yaw=-.735-1.66*turn+.45*start*direction;
    pitch=.48-.49*smoothstep(.03,.48,u)+.34*smoothstep(.46,1.,u);
    roll=-.34+.51*smoothstep(.15,.9,u)-.16*start;
    scale=.757+.016*sin(3.14159*u);
  }else if(subject==1){
    // One hinge per signature. Right pages turn towards the gutter.
    float opened=smoothstep(.03,.49,u);
    float fan=smoothstep(.085,.49,u)-.34*smoothstep(.58,1.,u);
    float angle=0.;
    if(part==1) angle=-1.02+.802*opened-.09*fan;
    if(part>1){
      float offset=.026*float(part-2);
      float open=smoothstep(offset,.43+offset,u);
      angle=1.05*(1.-open)+open*(.125+.034*float(part-2)+.023*fan*float(part-2));
      p.y+=fan*float(part-3)*.016*clamp(.51-pos.y/.79,0.,1.);
    }
    p.xz=rotate(angle)*p.xz;
    n.xz=rotate(angle)*n.xz;
    light=mix(.94,ao,part==1?.82:.25);
    yaw=-.245*start*direction-.05+.231*sin(u*5.92);
    pitch=.32-.5*smoothstep(0.,.69,u)+.24*smoothstep(.68,1.,u);
    roll=-.275+.41*opened-.265*smoothstep(.47,1.,u);
    p.y+=.068*start-.043;
    p.z-=.129;
    scale=.795+.016*(1.-opened);
  }else if(subject==2){
    float a=1.-ease(clamp((u-.025*float(part))/.31,0.,1.));
    if(part==1)p.y-=a*.134;
    if(part==3||part==4)p.x+=a*(part==3?-.25:.25);
    if(part==5)p.y+=a*.227;
    if(part==6)p.z+=a*.337;
    if(part==7)p.y+=a*.102;
    yaw=.62*start*direction+.49-1.07*smoothstep(.11,1.,u);
    pitch=.33+.21*start-.19*sin(u*3.14);
    roll=.04-.059*u;
    scale=.669-.22*start;
    p.y+=.009-.044*start;
  }else{
    float focus=smoothstep(.055,.35,u);
    float feed=smoothstep(.38,.83,u);
    if(part==1){
      vec2 centre=vec2(0.,.166);
      p.xy=rotate(1.69*focus)*(p.xy-centre)+centre;
      n.xy=rotate(1.69*focus)*n.xy;
      p.z+=.052*focus;
    }
    if(part==2){
      float d=max(0.,feed+uv.y-1.);
      p.y=-.116-.45*d*d-.03*d;
      p.z=.147+.312*d-.057*d*d+.008*pow(abs(2.*uv.x-1.),2.)*d;
      n=normalize(vec3(0.,.312-.114*d,.9*d+.03));
      light=.98;
    }
    p.y+=.061-.231*(1.-feed);
    yaw=-.89*start*direction-.27+.67*smoothstep(.25,.83,u);
    pitch=.36-.37*focus+.29*feed;
    roll=.25-.36*focus+.27*feed;
    scale=.67+.15*(1.-feed)-.057*start;
  }

  p.xz=rotate(yaw)*p.xz;
  n.xz=rotate(yaw)*n.xz;
  p.yz=rotate(pitch)*p.yz;
  n.yz=rotate(pitch)*n.yz;
  p.xy=rotate(roll)*p.xy;
  n.xy=rotate(roll)*n.xy;
  float w=1.-p.z/3.8;
  gl_Position=vec4(p.xy*vec2(1.6,2.)*scale,-.76*p.z,w);
  tex=uv;
  finish=int(id.x+.5);
  local=pos;
  N=n; V=vec3(-p.xy,3.8-p.z);occlusion=light;
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 N,V,local;
in vec2 tex;
in float occlusion;
flat in int finish;
out vec4 result;
uniform float progress;
uniform sampler2D studio, atlas, leather, signboard, entrance;
uniform highp sampler3D volume;
uniform vec4 colour[64], optics[64];

vec3 aces(vec3 x) {
  return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));
}
float grain(vec2 p) {
  vec3 v = fract(p.xyx*vec3(.1031,.1030,.0973));
  v += dot(v,v.yxz+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}
vec3 light(vec3 d, float level) {
  vec2 uv=vec2(atan(d.x,d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.14159265);
  vec3 encoded=3.*texture(studio,vec2(uv.x,(clamp(uv.y,.004,.996)+level)*.25)).rgb;
  return encoded*encoded;
}

vec3 sky(vec3 r){
  float line=smoothstep(-.67,.9,r.y);
  vec3 env=mix(vec3(.011,.025,.031),vec3(.23,.48,.6),line);
  float sunset=pow(max(0.,1.-abs(r.y-.09)),6.)*smoothstep(-.35,.74,r.x);
  return env+vec3(.69,.41,.16)*sunset;
}
void main(){
  vec4 pigment=colour[finish], params=optics[finish];
  int kind=int(pigment.a);
  float metal=params.x, rough=params.y, strength=params.z;
  vec3 base=pigment.rgb;
  vec3 n=normalize(N),v=normalize(V);
  if(dot(n,v)<0.)n=-n;
  vec3 original=reflect(-v,n);
  vec2 st=local.xy+vec2(.71,-.53)*local.z;
  float dust=grain(643.*st);
  float ao=clamp(occlusion,0.,1.);
  float emit=params.w;
  if(kind==1 || kind==2 || kind==5){
    vec3 point=local*vec3(1.,.83,1.);
    vec4 marble=texture(volume,.21*point)-.5;
    vec4 fibre=texture(volume,.86*point+.011*marble.rgb)-.5;
    vec4 fine=texture(volume,3.5*point+.016*fibre.rgb)-.5;
    if(kind==1){
      vec4 micro=texture(volume,6.5*point+.035*marble.brg)-.5;
      float pores=smoothstep(.16,.34,-fine.a-.45*fibre.a-.14*marble.b);
      float fleck=smoothstep(.13,.37,-fibre.a-.38*marble.a);
      float colourVariation=dot(vec4(fine.g,fibre.a,marble.a,micro.a),vec4(.24,.24,.28,.27));
      n=normalize(n+.13*fibre.rgb+.105*micro.rgb+(.065+.29*pores)*fine.rgb);
      base=mix(vec3(.35,.153,.052),base,smoothstep(.24,.96,ao))*
        max(.16,1.+.78*colourVariation-.245*pores-.075*fleck);
      base+=vec3(.075,.085,.11)*smoothstep(.72,.95,ao);
      ao=pow(ao,1.52); strength=.17;
    }else if(kind==2){
      // Annular lamellae follow the inclination of each disc separately.
      float offset=local.y+(local.y>0. ? .082 : .203)*local.z;
      vec3 strands=texture(volume,vec3(local.x*.44,offset*2.72,local.z*.6)+marble.rgb*.022).rgb-.5;
      base=vec3(.404,.46,.501)*(.81+.55*strands.r+.36*fibre.a+.41*marble.a);
      n=normalize(n+strands*vec3(.09,.28,.07)+fine.rgb*.054);
      ao=pow(ao,1.22);
    }else{
      base*=.88+marble.r*.57+fibre.g*.48+fine.a*.43;
      n=normalize(n+.205*marble.rgb+.22*fibre.rgb+.25*fine.rgb);
    }
  }else if(kind==3 || kind==12){
    vec2 p=tex;
    vec2 sheet=(vec2(2.,kind==12?2.:514.)+p*508.)/vec2(2048.,1024.);
    vec3 print=texture(atlas,sheet,-.34).rgb;
    base=pow(print,vec3(2.2));
    ao=.9+.1*ao;
    strength=.1;
  }else if(kind==7 || kind==8){
    vec2 uv=kind==7?vec2(.238+.746*tex.x,tex.y):(vec2(.112,.5)+vec2(.101,-.43)*(1.-tex.y)*vec2(cos(tex.x*6.283185),sin(tex.x*6.283185)));
    vec4 mark=texture(signboard,uv,-.4);
    base=mix(vec3(1.,.97,.92),pow(mark.rgb,vec3(2.2)),mark.a);
    ao=1.;
  }else if(strength>.06){
    vec3 pores=texture(leather,st*1.14).rgb-.5;
    n=normalize(n+vec3(pores.xy*strength*1.48,0.));
    base*=1.+pores.z*strength*1.84;
  }
  float nv=max(dot(n,v),.001);
  vec3 F0=mix(vec3(.03746),base,metal);
  vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
  vec3 reflected=reflect(-v,n);
  float level=clamp((rough-.14)/.32,0.,2.);
  float lower=min(floor(level),1.);
  vec3 spec=mix(light(reflected,lower),light(reflected,lower+1.),level-lower);
  vec3 diffuse=light(n,3.);
  vec3 key=normalize(vec3(-.55,.72,.43));
  float shade=max(0.,dot(n,key));
  float edge=pow(1.-nv,3.);
  vec3 direct=vec3(1.,.82,.61)*shade;
  if(kind==1){
    diffuse=diffuse*.26+direct*.78+vec3(.054,.039,.033);
    spec+=vec3(1.8,1.25,.71)*pow(max(0.,dot(n,normalize(v+key))),14.);
  }
  float ambient=.16+.84*ao;
  if(kind==5){
    diffuse*=vec3(.65,.605,.58)+direct*.44;
    ao*=.94;
  }
  vec3 col=(base*diffuse*(1.-metal)*(1.-F)+F*spec)*ambient+emit*base;
  col+=vec3(.26,.46,.67)*edge*smoothstep(.18,.86,n.x-.45*n.y)*ao;
  if(kind==1)col+=vec3(.066,.021,.006)*(1.-ao);
  if(kind==6 || kind==9){
    vec2 reflectUV=vec2(.265+original.x*.118+local.x*.67,.72-.8*local.y-original.y*.156);
    vec3 photo=texture(entrance,clamp(reflectUV,vec2(.025),vec2(.975)),1.).rgb;
    col=sky(original)*.18+spec*.037+pow(photo,vec3(2.2))*vec3(.22,.254,.28);
    col+=vec3(.028,.058,.069)*smoothstep(-.49,.15,local.y);
    col*=.75+.25*smoothstep(.0,.072,min(tex.x,1.-tex.x));
    if(kind==9) col=col*.22+spec*.044;
  }
  if(kind==10){
    float radius=tex.y;
    vec2 ray=original.xy;
    float band=pow(abs(sin(radius*18.+1.6)),28.);
    col=vec3(.001,.002,.004)+mix(vec3(.046,.014,.04),vec3(.013,.102,.14),.5+.5*ray.y)*
      smoothstep(.26,.44,radius)*(1.-.46*band);
    col+=vec3(.019,.037,.032)*exp(-52.*abs(radius-.62));
    col+=vec3(.088,.036,.06)*exp(-56.*abs(radius-.85));
    col+=vec3(.29,.63,.95)*pow(max(0.,1.-length((ray-vec2(-.46,.47))*vec2(.96,1.6))),3.);
    col+=spec*vec3(.031,.051,.082)*(.18+.82*smoothstep(.26,.55,radius));
    col*=smoothstep(.36,.57,tex.y)*.89+.11;
    float blades=cos(9.*6.2831853*tex.x);
    col+=vec3(.046,.059,.08)*smoothstep(.36,.405,radius-.027*blades)*smoothstep(.0,.15,.59-radius);
    col+=vec3(.29,.63,.81)*.39*exp(-19.*length(ray+vec2(.31,.11)));
    col+=vec3(.38,.76,1.)*(1.-smoothstep(.04,.105,length(ray-vec2(.35,-.52))));
  }
  if(kind==11)col+=vec3(3.,2.86,2.54)*exp(-pow(abs((progress-.36)*55.),2.));
  result=vec4(aces(col)*(1.+dust*strength*.55),1.);
}`;
