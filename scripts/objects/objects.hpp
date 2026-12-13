#pragma once
#include "scene.hpp"

#include "dst2.hpp"

void phone(Piece& o) {
    int aluminium=paint("Anodised aluminium",0x25323a,.27f,.66f);
    int glass=paint("Obsidian",0x080905,.145f,.31f);
    int trim=paint("Brushed rim",0xb2b1a5,.23f,.89f);
    // Radiused frame and a stepped, polished chamfer around the screen.
    o.panel(aluminium,{0,0,-.011f},{.475f,1.f,.056f},.066f,9);
    for (int k=0;k<4;k++) {
        float d=.0037f*k;
        o.panel(k==2?trim:metal,{0,0,.0215f+d},{.474f-d,.999f-d,.0039f},.066f-d*.5f,8);
    }
    o.panel(glass,{0,0,.0338f},{.464f,.99f,.005f},.061f,10);
    // Match the complete 390 x 844 booking screen and the rounded bezel
    // used by the gallery's phone frame, including its corner radius.
    o.panel(printTile(1,"Booking",.29f,.162f),{0,0,.0376f},{.45f,.97385f,.004f},.0558f,12);
    for(float y:{.236f,.103f,.354f}) {
        float h=y>.28f?.06f:.101f;
        o.panel(steel,{-.239f,y,-.011f},{.007f,h,.025f},.003f,3);
        o.panel(metal,{-.243f,y,-.011f},{.0045f,h-.004f,.02f},.0022f,3);
    }
    o.panel(metal,{.24f,.12f,-.011f},{.009f,.14f,.024f},.004f);
    o.panel(steel,{0,-.501f,-.01f},{.112f,.0047f,.027f},.002f,3);
    o.panel(glass,{0,-.504f,-.01f},{.084f,.0022f,.016f},.001f,3);
    for(int x:{-1,1}) for(int i=0;i<5;i++)
        o.ball(glass,{x*(.088f+.017f*i),-.501f,-.011f},{.0058f,.0015f,.0058f},0,0,8,4);
}
// A lockstitch has a short loop through the leather at either end. Use
// actual thread, with a separate needle hole where the thread dives in.
template<class F> void sew(Piece& o,int thread,int puncture,F path,int count,float radius) {
    for(int st=0;st<count;st++) {
        float a=(st+.06f)/count,b=(st+.83f)/count;
        auto p=path(a),q=path(b);
        auto outward=unit(V((q.x+p.x)*.46f,0,.29f));
        o.tube(thread,[&](float t){
            return mix(p,q,t)+outward*(radius*(1.42f-2.3f*sq(2*t-1)));
        },radius,3,5);
        o.line(puncture,p-outward*radius,p+outward*radius*.12f,radius*1.48f,6);
    }
}

void folio(Piece& o) {
    int blue=paint("Cobalt grain",0x143f77,.41f,0,.153f);
    int corn=paint("French blue",0x5189b4,.44f,0,.084f);
    int navy=paint("Binding",0x0f2038,.48f,0,.091f);
    int cord=paint("Seam",0xc8d2d8,.66f);
    o.panel(blue,{0,-.018f,-.055f},{.776f,.92f,.047f},.03f);
    o.panel(corn,{-.194f,.432f,-.067f},{.338f,.13f,.032f},.026f);
    // An actual stack with staggered edges and a curling cover sheet.
    for(int i=0;i<10;i++)
        o.panel(i%2?ivory:pearl,{.002f*i,.008f*i,-.029f+i*.005f},
                {.665f,.843f,.0047f},.005f,1,.053f-i*.0081f);
    auto paper=[](float u,float v) {
        return V(.639f*(u-.5f),.061f+.842f*(v-.5f),.036f+.0058f*sinf(2*pi*u)*v+.081f*powf(u*v,8));
    };
    o.grid(printTile(2,"Folio listing"),20,19,paper);
    auto pocket=[](float u,float v) {
        float edge=v*(.339f-.077f*u);
        return V(-.381f+.762f*u,-.473f+edge,.054f+.035f*v+.016f*sinf(pi*u)*v);
    };
    o.grid(blue,24,6,pocket);
    for(float t:{0.f,1.f}) {
        o.tube(navy,[&](float s){return pocket(s,t);},.012f,26);
        o.tube(corn,[&](float s){return pocket(s,t)+V(0,.002f,.008f);},.0044f,26);
        sew(o,cord,navy,[&](float s){return pocket(.029f+.942f*s,.081f+t*.84f);},31,.0027f);
        o.tube(blue,[&](float s){return pocket(t,s);},.0093f,9);
        sew(o,cord,navy,[&](float s){return pocket(.027f+t*.946f,.086f+s*.813f);},13,.0027f);
    }
    for(float u:{.101f,.897f}) {
        auto p=pocket(u,.25f);
        o.ball(navy,p,{.025f,.025f,.0075f});
        o.ball(metal,p+V(0,0,.007f),{.019f,.019f,.008f});
        o.tube(steel,[&](float t){return p+V(.014f*cosf(t*tau),.014f*sinf(t*tau),.0128f);},.0012f,14);
    }
    for(int i=0;i<3;i++)o.panel(i==0?corn:blue,{.354f,.285f-i*.119f,-.012f},{.088f,.093f,.022f},.012f);
}
void stamp(Piece& o) {
    // The teeth are part of the mesh. A narrow fan per edge follows each
    // punched semicircle and shares the same curl and UVs as the centre.
    int print=printTile(0,"Cambodia");
    auto paper=[](float u,float v) {
        return V(.74825f*(u-.5f),v-.5f,.142f*sq(u-.32f)+.118f*sq(v-.48f)-.039f+.035f*sinf(tau*u*.71f)+.049f*powf(u*(1-v),5));
    };
    constexpr float pad=.022f;
    auto vertex=[&](float u,float v){
        V n=unit(cross(paper(u+.001f,v)-paper(u-.001f,v),paper(u,v+.001f)-paper(u,v-.001f)));
        return o.add(paper(u,v),n,print,u,1-v);
    };
    for(int j=0;j<=12;j++) for (int i=0;i<=12;i++) {
        unsigned q=vertex(pad+(1-2*pad)*i/12.f,pad+(1-2*pad)*j/12.f);
        if(i&&j){o.tri(q-14,q-13,q);o.tri(q-14,q,q-1);}
    }
    for (int s=0;s<4;s++) {
        bool vertical=s%2;
        int N=vertical?33:25;
        float radius=3.25f/(vertical?321:429);
        auto point=[&](float t,float d){if(s>=2)d=1-d;return vertical?vertex(d,t):vertex(t,d);};
        V previous;unsigned last=0;
        for(int i=0;i<=N*8;i++) {
            float t=float(i)/(8*N),phase=(i%8-4)/2.f;
            float d=radius*sqrtf(max(0.f,1-sq(phase)));
            unsigned q=point(t,d);
            V pt=o.vertices[q].p;
            point(pad+t*(1-2*pad),pad);
            if(i) {
                o.tri(last,q,q+1);o.tri(last,q+1,last+1);
                V drop(0,0,.0047f);
                o.patch(previous-drop,pt-drop,pt,previous,edge);
            }
            previous=pt;last=q;
        }
    }
}
#include "atlasbook.hpp"

void makeObjects() {
    glove(pieces[0]); phone(pieces[1]); conditionPlates(pieces[2]); folio(pieces[3]); stamp(pieces[4]);
    for(auto& p:pieces)p.assemble();
}
