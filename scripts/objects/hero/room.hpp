#pragma once
// Separate cutaway of the physiotherapy room. Local coordinates are
// relative to the room, never to a door or a bay on the exterior model.
void treatmentRoom(Piece& o) {
    RNG random{571};
    constexpr float floor=-.328f;
    int plaster=paint("Plaster",0xb5afa4,.86f,0,.03f,16);
    int trim=paint("Millwork",0xf3ede3,.65f);
    int vinyl=paint("Oak",0xa48b70,.55f,0,.07f,17);
    for(int shade:{0xb9a188,0x9b866b,0xab977e,0xb7a58f})
        paint("Oak",shade,.53f,0,.07f,17);
    int porcelain=paint("Porcelain",0xeee3d5,.32f);
    int shadow=paint("Cut edge",0x463c32,.74f);
    int lining=paint("Charcoal",0x202329,.33f,.64f);
    int glass=paint("Window",0xfdfbf2,.3f,0,.02f,18,.93f);
    int mirror=paint("Mirror",0x938f87,.34f,.03f,0,19);
    int paper=paint("Certificate",0xe1cfad,.8f,0,.01f,20);
    int leather=paint("Upholstery",0x111518,.32f,.015f,.045f,21);
    int seam=paint("Piping",0x323639,.45f,.07f);
    int black=paint("Frame",0x111517,.39f,.24f);
    int wheel=paint("Casters",0x0c0e12,.7f);
    int brass=paint("Adjustment",0xe0aa4c,.31f,.49f);
    int leaf=paint("Fig",0x243911,.56f,0,.06f,22);
    for(int colour:{0x436026,0x1e300e,0x334319})paint("Fig",colour,.54f,0,.06f,22);
    int pot=paint("Stoneware",0x726457,.82f,0,.08f,5);
    int wood=paint("Stem",0x53391f,.86f);
    int bloom=paint("Blossom",0xf1e5b6,.56f);

    // Boards run the length of the room. Subdivision receives baked contact shadows.
    o.slab(shadow,{0,floor-.023f,0},{1.02f,.044f,1.096f});
    for(int board=0;board<17;board++) {
        float left=-.51f+board*.06f;
        float start=-.547f;
        while(start<.546f){
            float length=.257f+.29f*random();
            if(.547f-start<length+.134f)length=.547f-start;
            o.grid(vinyl+int(random()*5),3,22,[&](float u,float v){
                return V(left+.0592f*u,floor,start+(.0008f-length)*(v-1));
            });
            start+=length;
        }
    }
    o.slab(trim,{0,floor-.038f,0},{1.022f,.007f,1.098f});
    // North wall, window, boxed column and baseboards.
    auto back=[&](float x0,float x1,float y0,float y1,float z) {
        o.slab(plaster,{(x0+x1)/2,(y0+y1)/2,z-.018f},{x1-x0,y1-y0,.034f});
        o.grid(plaster,11,21,[&](float u,float v){return V(x0+(x1-x0)*u,y0+(y1-y0)*v,z);});
    };
    back(-.51f,-.245f,floor,.41f,-.512f);
    back(-.045f,.51f,floor,.41f,-.512f);
    back(-.245f,-.045f,.324f,.41f,-.512f);
    back(-.245f,-.045f,floor,-.213f,-.512f);
    back(.251f,.326f,floor,.41f,-.478f);
    o.slab(trim,{0,.409f,-.53f},{1.022f,.012f,.042f});
    o.slab(shadow,{0,floor+.013f,-.505f},{1.016f,.025f,.015f});
    o.slab(shadow,{-.468f,floor+.013f,.016f},{.013f,.025f,1.062f});
    face(o,glass,{-.145f,.055f,-.539f},.206f,.54f);
    for(float x:{-.24f,-.05f})
        o.slab(trim,{x,.055f,-.521f},{.014f,.534f,.05f});
    for(float y:{-.211f,.178f,.319f})
        o.slab(trim,{-.145f,y,-.518f},{.198f,.013f,.048f});
    o.slab(pearl,{-.145f,-.212f,-.507f},{.213f,.011f,.069f});
    // Certificate and outlet, in the positions seen in the clinic room.
    o.slab(black,{.12f,.04f,-.502f},{.158f,.189f,.016f});
    o.slab(shadow,{.12f,.04f,-.492f},{.139f,.169f,.006f});
    face(o,paper,{.12f,.04f,-.488f},.128f,.155f);
    o.slab(trim,{.022f,-.116f,-.506f},{.024f,.034f,.013f});

    // Mirror aperture in the left wall. The studio makes a second,
    // reflected pass of the actual furniture through this opening.
    auto wall=[&](float a,float b,float low,float high) {
        o.slab(plaster,{-.494f,(high+low)*.5f,(a+b)*.5f},{.03f,high-low,b-a});
        o.grid(plaster,17,18,[&](float u,float v){return V(-.477f,low+(high-low)*v,b-(b-a)*u);});
    };
    wall(-.513f,-.202f,floor,.41f);
    wall(.326f,.548f,floor,.41f);
    wall(-.202f,.326f,.328f,.41f);
    wall(-.202f,.326f,floor,-.289f);
    o.slab(trim,{-.492f,.409f,.016f},{.04f,.012f,1.069f});
    o.slab(trim,{-.492f,.039f,.548f},{.04f,.747f,.004f});
    o.grid(mirror,1,1,[](float u,float v){return V(-.477f,-.29f+.619f*v,.327f-.53f*u);});
    for(float z:{-.202f,.326f})
        o.slab(metal,{-.475f,.019f,z},{.007f,.621f,.006f});
    for(float y:{-.289f,.328f})
        o.slab(metal,{-.475f,y,.062f},{.007f,.006f,.53f});

    // Turn a horizontal panel or cushion about its local X axis.
    auto pitch=[&](Mark from,V origin,float a) {
        auto turn=[&](V p) {return V(p.x,p.y*cosf(a)-p.z*sinf(a),p.z*cosf(a)+p.y*sinf(a));};
        for(size_t i=from;i<o.vertices.size();i++){
            auto& q=o.vertices[i];
            q.p=turn(q.p-origin)+origin;
            q.n=turn(q.n);
        }
    };
    auto shelf=[&](int mat,V c,V dims,float radius) {
        Mark from=o.vertices.size();
        o.panel(mat,c,{dims.x,dims.z,dims.y},radius,4);
        pitch(from,c,-pi*.5f);
    };
    // Six patches of a filleted solid. Densely sample the silhouette.
    // Deform before differentiating so highlights follow the upholstery.
    auto rounded=[&](int mat,V half,V radius,auto deform) {
        auto axis=[](float t){return sinf((2*t-1)*1.46f)/sinf(1.46f);};
        for(int face=0;face<3;face++)for(float sign:{-1.f,1.f}){
            o.grid(mat,16,16,[&](float u,float v) {
                float a=axis(u),b=axis(v);
                V point=(face==0 ? V(sign,a,b) : face==1 ? V(b,sign,a) : V(a,b,sign))*half;
                V inset=half-radius;
                V centre=lo(inset,hi(-inset,point));
                V edge=point-centre;
                V d=unit({edge.x/radius.x,edge.y/radius.y,edge.z/radius.z});
                return deform(centre+d*radius);
            },sign>0);
        }
    };
    auto pad=[&](V c,float width,float length,float depth){
        V half(width*.5f,depth*.5f,length*.5f);
        rounded(leather,half,{.027f,.015f,.029f},[&](V p) {
            float top=smooth(p.y/half.y+.3f);
            float crown=.005f*(1-sq(p.x/half.x))*(1-sq(p.z/half.z));
            return c+p+V(0,top*crown);
        });
        shelf(black,c-V(0,half.y+.002f),{width-.018f,.012f,length-.016f},.018f);
    };
    // Model the lifting mechanism below the upholstered frame. Both rails
    // sit inboard of the pad. The two pairs of links pivot on through pins.
    for(float s:{-1.f,1.f}){
        float x=s*.067f;
        auto axle=[&](V c,float r,float width){
            auto a=c-V(width*.5f,0),b=c+V(width*.5f,0);
            o.line(wheel,a,b,r,14);
            o.ball(wheel,c,{width*.55f,r,r},0,0,12,7);
        };
        // Radiused side covers, jack, controls, and a perimeter foot bar.
        auto cover=o.vertices.size();
        o.panel(black,{0,-.284f,0},{.454f,.056f,.033f},.024f,8);
        for(size_t i=cover;i<o.vertices.size();i++){
            auto& q=o.vertices[i];
            q.p=V(x,0,.037f)+yaw(q.p,-pi*.5f);
            q.n=yaw(q.n,-pi*.5f);
        }
        for(float z:{-.198f,.282f}){
            o.line(black,{x,-.28f,z},{x,-.312f,z},.009f,8);
            axle({x,-.31f,z},.018f,.026f);
            o.line(metal,{x-s*.013f,-.31f,z},{x+s*.014f,-.31f,z},.004f,10);
            if(s>0){
                axle({0,-.314f,z+z*.098f},.014f,.197f);
                o.line(lining,{-.076f,-.3f,z},{.076f,-.3f,z},.01f);
            }
        }
        o.slab(lining,{x,-.25f,.28f},{.054f,.011f,.027f});
        o.line(black,{x,-.285f,.247f},{x,-.25f,.284f},.011f,8);
        o.line(steel,{s*.099f,-.312f,-.16f},{s*.099f,-.312f,.212f},.0037f,8);
        for(float z:{-.16f,.212f})
            o.line(steel,{s*.099f,-.312f,z},{x,-.309f,z},.0037f,8);
        // Each upper bearing sits directly below the backing plate.
        for(float z:{-.159f,.047f}){
            V a(x,-.26f,z+.127f),b(x,-.139f,z);
            V c=(a+b)*.5f;
            auto from=o.vertices.size();
            o.slab(black,c,{.028f,.034f,.182f});
            o.slab(lining,c+V(s*.014f,0),{.003f,.024f,.151f});
            pitch(from,c,.761f);
            for(auto bearing:{a,b}){
                axle(bearing,.017f,.033f);
                o.line(metal,bearing,bearing+V(s*.019f,0),.006f,10);
            }
        }
        o.slab(black,{x,-.134f,.048f},{.027f,.025f,.49f});
        for(float z:{-.159f,.058f,.19f})
            o.line(steel,{x,-.132f,z},{s*.086f,-.132f,z},.0045f,10);
        o.ball(brass,{s*.087f,-.148f,.066f},{.006f,.009f,.011f},0,0,11,6);
        o.tube(wheel,[&](float t){
            return V(x+.009f*s,-.144f-.144f*t,-.161f+.069f*sinf(t*pi));
        },.002f,14);
    }
    o.line(black,{0,-.271f,-.175f},{0,-.178f,.032f},.023f,16);
    o.line(metal,{0,-.18f,.03f},{0,-.145f,.092f},.011f,12);
    pad({0,-.093f,.166f},.237f,.416f,.045f);
    pad({0,-.093f,-.148f},.236f,.2f,.045f);
    // Articulated head support with a padded, elliptical breathing recess.
    auto head=o.vertices.size();
    for(float s:{-1.f,1.f}){
        o.line(lining,{s*.055f,-.128f,-.196f},{s*.055f,-.115f,-.345f},.007f,10);
        o.ball(black,{s*.105f,-.109f,-.257f},{.021f,.015f,.041f});
    }
    V neck(0,-.091f,-.31f);
    shelf(black,neck-V(0,.019f),{.178f,.018f,.129f},.043f);
    // A rounded rectangular head pad tapers inward to the breathing slot.
    o.grid(leather,56,18,[&](float u,float v){
        float a=tau*u,theta=tau*v;
        float x=cosf(a),z=sinf(a);
        float side=smooth(.5f+.5f*cosf(theta));
        auto corner=[](float value){return copysignf(powf(abs(value),.56f),value);};
        V outside(.089f*corner(x),0,.066f*corner(z));
        V opening((.028f+.005f*z)*x,0,.043f*z);
        return neck+mix(opening,outside,side)+V(0,.019f*sinf(theta)+.0015f*side);
    },false);
    shelf(wheel,neck-V(0,.009f),{.073f,.003f,.098f},.028f);
    pitch(head,{0,-.108f,-.241f},.278f);

    // Round pad and tubular base by the mirror.
    o.line(leather,{-.406f,-.198f,.284f},{-.406f,-.198f,.501f},.029f,20);
    for(float z:{.284f,.501f}) {
        o.ball(leather,{-.406f,-.198f,z},{.029f,.029f,.012f});
        o.line(black,{-.41f,-.317f,z},{-.41f,-.199f,z},.008f);
        o.tube(black,[&](float u){return V(-.41f+.121f*(u-.5f),floor+.009f+.012f*sinf(u*pi),z);},.009f,10);
    }

    // The visitor chair faces into the room. Scoop the seat toward the
    // back and wrap the backrest around the lumbar curve.
    int chair=paint("Black hide",0x191b1a,.38f,0,.073f,23);
    V seat(.35f,-.176f,-.063f);
    auto place=[&](V p){return seat+yaw(p,-.79f);};
    rounded(chair,{.084f,.021f,.087f},{.025f,.019f,.027f},[&](V p){
        float a=p.x/.084f,b=p.z/.087f;
        return place({p.x*(1+.064f*b),p.y+.009f*a*a+.006f*b,p.z-.007f*a*a});
    });
    rounded(chair,{.082f,.093f,.018f},{.028f,.027f,.016f},[&](V p){
        float a=p.x/.082f,h=(p.y+.093f)/.186f;
        return place({p.x*(1-.054f*h),p.y+.089f-.005f*sq(a),
            p.z-.068f-.036f*h+.017f*sq(a)+.008f*sinf(1.6f*pi*h)});
    });
    for(float s:{-1.f,1.f}) {
        for(float z:{-.059f,.058f}){
            V top(s*.065f,-.008f,z);
            V foot(s*.073f,floor-seat.y,z*1.22f);
            o.grid(black,12,3,[&](float u,float v){
                float r=.0074f-.0028f*v;
                return place(mix(top,foot,v)+V(r*cosf(tau*u),0,r*sinf(tau*u)));
            });
            o.ball(wheel,place(foot),{.006f,.004f,.006f},0,0,8,4);
        }
        o.line(black,place({s*.062f,-.018f,-.062f}),place({s*.062f,-.018f,.061f}),.008f,8);
        o.tube(seam,[&](float v){
            return place({s*.082f*(1-.054f*v),-.002f+.174f*v,
                         -.058f-.036f*v+.008f*sinf(1.6f*pi*v)});
        },.0009f,22);
    }

    // Rolling stool and small work surface behind it.
    V stool(-.296f,-.305f,-.006f);
    o.line(metal,stool,stool+V(0,.144f),.011f);
    for(int i=0;i<5;i++){
        V hub=stool+V(.076f*cosf(i*tau/5),-.011f,.076f*sinf(i*tau/5));
        o.line(steel,stool,hub,.006f,7);
        o.ball(wheel,hub,V(.012f),0,0,9,6);
    }
    o.ball(leather,stool+V(0,.149f),{.06f,.017f,.06f});
    o.slab(black,{-.354f,-.186f,-.365f},{.024f,.27f,.029f});
    for(float z:{-.44f,-.283f})o.line(black,{-.427f,-.32f,z},{-.285f,-.32f,z},.008f);
    shelf(black,{-.351f,-.05f,-.367f},{.19f,.011f,.243f},.008f);
    o.slab(pearl,{-.34f,-.039f,-.348f},{.081f,.003f,.094f});
    o.ball(porcelain,{-.364f,-.011f,-.425f},{.027f,.036f,.026f});
    for(int i=0;i<23;i++) {
        float a=i*2.4f;
        V tip(-.36f+.045f*cosf(a),.054f+.066f*random(),-.421f+.048f*sinf(a));
        o.line(leaf,{-.364f,-.011f,-.425f},tip,.0011f,4);
        o.ball(bloom,tip,V(.004f+random()*.006f),0,0,6,4);
    }

    // Fig in a tapered stone pot. Arch the leaves over their own ribs.
    V tree(.382f,floor,-.371f);
    o.grid(pot,32,5,[&](float u,float v){
        float r=.062f+.018f*v;
        return tree+V(r*cosf(tau*u),v*.142f,r*sinf(tau*u));
    });
    shelf(wood,tree+V(0,.135f),{.154f,.008f,.154f},.076f);
    o.tube(pot,[&](float t){
        return tree+V(.079f*cosf(t*tau),.141f,.079f*sinf(t*tau));
    },.003f,36);
    for(int i=0;i<5;i++) {
        V branch(.047f*cosf(i*2.4f),.598f-.046f*i,.047f*sinf(i*2.4f));
        o.line(wood,tree+V(0,.127f),tree+branch,.006f);
        for(int j=0;j<21;j++) {
            float a=j*2.4f+i;
            V c=tree+mix(V(0,.197f),branch,.176f+.824f*random());
            V d(cosf(a),.3f+random()*.73f,sinf(a)),side(-sinf(a),0,cosf(a));
            float size=.066f+.057f*random();
            o.grid(leaf+int(4*random()),4,5,[&](float u,float v){
                float w=(u-.5f)*sinf(v*pi);
                return c+(d*v+side*(w*.67f)+V(0,.197f*abs(w)-.59f*v*v))*size;
            });
        }
    }
}
