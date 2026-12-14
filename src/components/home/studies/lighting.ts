export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float ao;
layout(location=3) in vec2 uv;
layout(location=4) in vec2 id;

uniform highp int subject;
uniform vec4 colour[64];
uniform float progress;
uniform float direction;

out vec3 N,V,local,reflectedWindow;
out vec2 tex;
out float occlusion;
flat out int finish;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float ease(float x){return 1.-pow(max(0.,1.-x),3.);}
void main(){
  reflectedWindow=vec3(0.);
  float u=progress;
  int part=int(id.y+.5);
  float start=1.-ease(min(u*2.5,1.));
  vec3 p=pos,n=normal;
  float pitch=0.,yaw=0.,roll=0.,scale=1.;
  vec2 shift=vec2(0.);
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
    // Two leather boards, one fixed spine. Paper flexes at the loose
    // corners while the wire clip and the lower pocket hold the other ends.
    float open=smoothstep(.008,.345,u);
    float settle=smoothstep(.19,.405,u)-smoothstep(.405,.74,u);
    float angle=0.;
    float joint=0.;
    if(part==1||part==5){
      // The application slip slides up behind the lip as the cover unfolds.
      if(part==5)p.y-=.027*(1.-smoothstep(.09,.42,u));
      angle=-1.02+.56*open+.09*settle;
      joint=-.022;
    }else if(part>=2){
      angle=.91-.73*smoothstep(.02,.395,u)-.05*settle;
      joint=.022;
      if(part==3||part==4){
        float arc=part==4?smoothstep(.085,.33,u)-smoothstep(.33,.675,u)
                         :smoothstep(.055,.24,u)-smoothstep(.24,.54,u);
        // Use the same bend for the cut edge, face and rolled corners.
        float freeEdge=clamp(part==4?(.32-pos.y)/.32:(.33+pos.y)/.35,0.,1.);
        float k=arc*(part==4?.046:.012);
        float slope=(part==4?-1.:1.)*k*freeEdge*5.8;
        p.z+=k*freeEdge*freeEdge;
        p.y-=(part==4?-1.:1.)*k*freeEdge*freeEdge*abs(slope)*.34;
        n.yz=rotate(atan(slope))*n.yz;
      }
    }
    p.xz=rotate(angle)*(p.xz-vec2(joint,0.))+vec2(joint,0.);
    n.xz=rotate(angle)*n.xz;
    light=mix(1.,ao,.86);
    yaw=-.24*start*direction+.09-.285*smoothstep(.15,.97,u);
    pitch=.26-.363*smoothstep(.04,.57,u)+.18*smoothstep(.55,1.,u);
    roll=-.168+.302*open-.2*smoothstep(.345,1.,u);
    p.y+=.034*start-.021;
    p.z-=.117;
    scale=.782+.03*start;
  }else if(subject==2){
    // One continuous architectural study. Keep the whole sign visible
    // above the near cutaway as the view turns towards the treatment table.
    float move=smoothstep(.04,.89,u);
    yaw=.63-.43*move;
    pitch=.235-.075*move;
    scale=.482-.042*move;
    shift=vec2(.096+.045*move,.225+.035*move);
  }else if(subject==4||subject==5){
    float move=smoothstep(.015,.89,u);
    yaw=.95-.51*move;
    pitch=.42-.14*move;
    scale=.465+.081*move;
    shift=vec2(-.15+.064*move,-.08-.014*move);
    if(subject==5){
      // Reflect across x = -.477. Interpolate the unnormalised ray
      // intersection so the reflected image stays inside the mirror.
      p.x=-.954-p.x;
      n.x=-n.x;
      vec3 eye=8.5*vec3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
      float distanceX=eye.x-p.x;
      reflectedWindow=vec3(eye.yz*distanceX+(p.yz-eye.yz)*(eye.x+.477),distanceX);
    }
  }else if(subject==6){
    // Arc from the Pacific coast to the Atlantic with the Washington
    // origin in view throughout the route drawing phase.
    yaw=-1.985+.48*(1.-start)+1.42*smoothstep(.065,1.17,u);
    pitch=.56-.39*smoothstep(.02,.92,u);
    roll=.19-.35*smoothstep(0.,1.,u);
    scale=.667+.038*start-.014*smoothstep(.27,.88,u);
  }else{
    float focus=smoothstep(.05,.345,u);
    float feed=smoothstep(.38,.79,u);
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
    yaw=-.615*start*direction-.24+.60*smoothstep(.22,.94,u);
    pitch=.305-.31*focus+.285*feed;
    roll=.19-.27*focus+.224*feed;
    scale=.674+.116*(1.-feed)-.047*start;
  }

  p.xz=rotate(yaw)*p.xz;
  n.xz=rotate(yaw)*n.xz;
  p.yz=rotate(pitch)*p.yz;
  n.yz=rotate(pitch)*n.yz;
  p.xy=rotate(roll)*p.xy;
  n.xy=rotate(roll)*n.xy;
  float w=1.-p.z/((subject==2||subject==4||subject==5)?8.5:3.8);
  gl_Position=vec4((p.xy*scale+shift*w)*vec2(1.6,2.),-.76*p.z,w);
  if(subject==4||subject==5){
    // Draw the mirror backing behind the virtual image.
    gl_Position.z=colour[int(id.x+.5)].a==19. ? .97*w : -.45*p.z;
  }
  tex=uv;
  finish=int(id.x+.5);
  local=pos;
  N=n; V=vec3(-p.xy,3.8-p.z);occlusion=light;
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 N,V,local,reflectedWindow;
uniform highp int subject;
in vec2 tex;
in float occlusion;
flat in int finish;
out vec4 result;
uniform float progress;
uniform sampler2D studio, atlas, leather, facade, entrance, signboard, interior, stationery;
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
  if(subject==5){
    vec2 yz=reflectedWindow.xy/reflectedWindow.z;
    if(local.x<-.476 || yz.x<-.289 || yz.x>.328 || yz.y<-.202 || yz.y>.326)discard;
  }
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
  }else if(kind>=30 && kind<=32){
    // Physical print regions are packed in folio.mjs, with a texel
    // margin so the edges of adjacent swatches stay out of the mips.
    vec2 region=kind==30?vec2(0.,832.):kind==31?vec2(832.,640.):vec2(1472.,320.);
    vec2 uv=vec2(tex.x,kind==32?min(.999,tex.y*2.15):tex.y);
    vec2 sheet=vec2(6.,region.x+6.)+uv*(vec2(1024.,region.y)-12.);
    base=pow(texture(stationery,sheet/vec2(1024.,2048.),-.46).rgb,vec3(2.2));
    // The bottom margin on the loose application card is unprinted.
    // Avoid extending a glyph into this area at coarse mip levels.
    if(kind==32)base=mix(base,vec3(.94,.966,.956),smoothstep(.439,.457,tex.y));
    rough=.85;
    strength=.064;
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
    vec3 pores=texture(leather,st*(subject==1?1.83:1.14)).rgb-.5;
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
  if(subject==1){
    if(kind>=30 && kind<=32){
      // Matte fibres, with blue ink kept dense even at a grazing angle.
      col=base*(.52+.72*shade)*(.32+.68*ao)+.007*spec;
      // As the upper slip springs free, its shadow softens and moves
      // down the sheet underneath. Both pocket seams stay stationary.
      if(kind==31){
        float rise=smoothstep(.085,.33,progress)-smoothstep(.33,.675,progress);
        float d=max(0.,-.002-local.y+.01*(local.x-.293));
        col*=1.-(.43-.18*rise)*exp(-d/(.009+.029*rise));
      }
      if(kind!=30){
        float side=smoothstep(.035,.557,abs(local.x));
        float lip=kind==31?-.308+.04*side:-.211+.074*side;
        col*=1.-.42*exp(-max(0.,local.y-lip)/.014);
      }
    }
    if(kind==29){
      vec2 die=(tex-vec2(.505,.263))*vec2(1.66,9.58)+.5;
      vec2 uv=vec2(die.x,.875+.125*die.y);
      vec2 gold=texture(stationery,uv,-.4).rg;
      float lip=texture(stationery,uv+vec2(-.004,.001)).r;
      float inDie=step(max(abs(die.x-.5),abs(die.y-.5)),.499);
      float specular=pow(max(0.,1.-abs(original.x+.18)),8.);
      vec3 gilding=vec3(1.,.716,.378)*(.26+.54*shade+.62*specular+.25*light(original,.78));
      gilding*=.37+.63*gold.g;
      col=mix(col*(1.-lip*.78*inDie),gilding,gold.r*inDie);
    }
  }
  if(subject==2){
    // Light falls across the long frontage from camera left, as in
    // the storefront photograph on the new landing page.
    float warm=1.-smoothstep(-.83,.62,local.x+.38*local.y);
    if(kind==13 || kind==14){
      vec3 surface=pow(texture(facade,tex,-.48).rgb,vec3(2.2));
      col=surface*vec3(.71,.596,.523)*(.64+.59*shade)*(.61+.39*ao);
      if(kind==14){
        vec2 tree=vec2(.185+.13*original.x+local.x*.13,.18-original.y*.16);
        vec3 branches=texture(entrance,tree,2.).rgb;
        col=col*.56+spec*.036+pow(branches,vec3(2.2))*.13;
        col+=sky(original)*vec3(.17,.218,.21);
      }
    }
    if(kind==7 || kind==8) col=base*vec3(1.13,1.06,.97);
    else col*=vec3(1.1,.97,.90)*(.89+.32*warm);
    col+=vec3(.54,.286,.097)*pow(warm,2.7)*(.085+.42*shade);
  }
  if(kind==9){
    vec2 reflectUV=vec2(.265+original.x*.118+local.x*.67,.72-.8*local.y-original.y*.156);
    vec3 photo=texture(entrance,clamp(reflectUV,vec2(.025),vec2(.975)),1.).rgb;
    col=sky(original)*.18+spec*.037+pow(photo,vec3(2.2))*vec3(.22,.254,.28);
    col+=vec3(.028,.058,.069)*smoothstep(-.49,.15,local.y);
    col*=.75+.25*smoothstep(.0,.072,min(tex.x,1.-tex.x));
    col=col*.22+spec*.044;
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
  if(subject==4||subject==5){
    // Project the actual window and its upper sash onto the left wall,
    // the floor and the treatment table in room coordinates.
    vec2 atWindow=local.xy+vec2(.548,.665)*(local.z+.511);
    float sun=(1.-smoothstep(.076,.108,abs(atWindow.x+.145)))*
      (1.-smoothstep(.238,.282,abs(atWindow.y-.055)))*
      smoothstep(.001,.022,abs(atWindow.y-.178));
    float bounce=exp(-3.7*length(local.xz+vec2(.145,.511)));
    float lift=.225+.34*bounce+.175*smoothstep(-.31,.32,local.y);
    float lamp=exp(-17.*length(local.xy-vec2(.283,.392)))*smoothstep(.31,.49,-local.z);
    if(kind==16){
      float glow=.63*exp(-33.*abs(local.y-.40))*(.25+smoothstep(-.47,.41,local.x));
      float bounceLight=.53+.47*tex.x;
      col=base*(lift+glow*.25)*vec3(1.04,.947,.848)*(.22+.78*ao*ao)*bounceLight;
      col+=vec3(2.,1.25,.54)*lamp;
    }
    if(kind==17){
      vec4 knot=texture(volume,local*vec3(1.6,1.,.21))-.5;
      float lines=texture(volume,local*vec3(4.3,.9,.27)+knot.z*.036).x;
      vec2 table=abs(local.xz+vec2(.068,.035))-vec2(.112,.321);
      float shadow=1.-.69*exp(-14.*length(max(vec2(0.),table)));
      shadow*=1.-.54*exp(-8.*length(local.xz-vec2(.38,-.29)));
      // Sample the real oak between the table and chair.
      vec2 plank=vec2(fract(local.x*4.),fract(local.z*1.86));
      vec2 oakUV=(vec2(1116.,698.)+plank*vec2(175.,182.))/vec2(1672.,941.);
      vec3 oak=pow(texture(interior,oakUV).rgb,vec3(2.2));
      base=mix(base,oak*1.46,.65);
      col=base*(.90+.4*knot.y+.28*lines)*lift*shadow*(.05+.95*ao*ao)*(.3+tex.x)+.007*spec;
    }
    if(kind==18) col=vec3(1.56,1.71,1.97)+vec3(2.8)*smoothstep(.38,.56,1.-tex.y);
    if(kind==19) col=vec3(.34,.328,.289)*(.87+.24*tex.x-.49*tex.y);
    if(kind==20){
      vec2 diploma=mix(mix(vec2(1086.,302.),vec2(1158.,294.),tex.x),
                       mix(vec2(1087.,385.),vec2(1158.,382.),tex.x),tex.y);
      col=pow(texture(interior,diploma/vec2(1672.,941.)).rgb,vec3(2.2))*.85;
    }
    if(kind==21){
      float slit=abs(local.x+.063+.072*local.z-.179*(progress-.81));
      float highlight=exp(-51.*slit);
      float sheen=pow(clamp(n.y,0.,1.),3.);
      col=(col*.11+vec3(.165,.151,.133)*(.016+.82*highlight)*sheen)*(.32+.68*ao);
      col+=vec3(.13,.116,.111)*exp(-26.*abs(local.z+.166))*sheen;
      col+=vec3(.025,.028,.032)*pow(1.-nv,5.);
    }
    if(kind==23){
      float ridge=pow(1.-nv,3.);
      col=col*.18+vec3(.017,.018,.021)*(.27+ridge*3.3)*ao;
      col+=vec3(.19,.165,.148)*pow(max(0.,dot(n,normalize(vec3(-.72,.83,.45)))),16.);
    }
    if(kind==22) col*=.24+.87*smoothstep(.14,.86,tex.y);
    if(kind<0 && metal>.21) col*=.34;
    if(kind!=16 && kind!=18) col*=.65+.38*ao;
    if(kind!=18 && kind!=19){
      col+=vec3(1.,.91,.71)*sun*(base*2.3+vec3(.09))*(.41+.71*ao);
      col+=vec3(1.0,.96,.81)*bounce*.012;
    }
    if(subject==5) col=col*.59+vec3(.012,.019,.023);
    col*=vec3(1.056,.98,.91);
  }
  if(subject==6){
    if(kind==24){
      // Degree lines wrap the enamel surface at fifteen-degree intervals.
      vec2 angles=vec2(atan(local.x,local.z),asin(clamp(local.y/.535,-1.,1.)))*3.819719;
      vec2 width=max(vec2(.001),fwidth(angles));
      vec2 band=1.-smoothstep(vec2(.002),width*.72+.002,abs(fract(angles+.5)-.5));
      float grid=max(band.x,band.y);
      col=base*(.54+1.13*shade)+mix(spec,light(reflected,2.),.81)*(.02+.046*edge);
      col+=vec3(.03,.072,.114)*(grid*.76+2.4*edge);
      col+=vec3(.02,.053,.085)*pow(max(0.,n.y),2.);
    }
    if(kind==25)col=base*(.36+.77*shade)+spec*.095;
    if(kind==26){
      float end=smoothstep(.055,.635,progress);
      if(tex.x>end)discard;
      float glow=1.-smoothstep(.0,.093,abs(end-tex.x));
      col=base*(.64+.84*shade+glow*1.42)+spec*.34;
    }
    if(kind==27)col+=base*.49;
    if(kind==28)col=base*(.54+shade)+.068*spec;
  }
  result=vec4(aces(col)*(1.+dust*strength*.55),1.);
}`;
