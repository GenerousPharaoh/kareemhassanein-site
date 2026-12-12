#pragma once
#include "scene.hpp"

// Parametric sections of a leather mitt. The first two
// values are the height and outside radius, then depth and centreline.
struct Ring { float y,x,z,dx=0,dz=0; };
V profile(const vector<Ring>& data,float t,float a,float crease=0.f) {
    t=clamp(t,.000001f,.999999f)*(data.size()-1);
    int i=int(t); float u=t-i;
    auto frame=[&](int k) {
        auto q=data[clamp(k,0,int(data.size())-1)];
        float x=sinf(a),z=cosf(a);
        float d=1+crease*(.46f*sinf(8*a+q.y*17)+.32f*cosf(16*a-q.y*35)+.22f*cosf(25*a+q.y*18));
        return V(q.dx+x*q.x*d,q.y,q.dz+z*q.z*d);
    };
    V p=frame(i-1),q=frame(i),r=frame(i+1),s=frame(i+2);
    return q+((r-p)+((p*2-q*5+r*4-s)+(q*3-p-r*3+s)*u)*u)*(.5f*u);
}
void loft(Piece& o,int m,const vector<Ring>& rings,int segs=26,float crease=0) {
    o.grid(m,segs,int(rings.size()-1)*3,[&](float u,float v){return profile(rings,v,tau*u,crease);});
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
void glove(Piece& o) {
    int leatherShell=paint("Charcoal hide",0x252425,.366f,0,.165f,5);
    int gusset=paint("Gusset",0x333334,.365f,0,.149f);
    int dark=paint("Rolled welt",0x0c0c0d,.43f,0,.133f);
    int band=paint("Nappa cuff",0x191713,.436f,0,.116f);
    int lip=paint("Burnished binding",0x202023,.36f,0,.122f);
    int perforation=paint("Punch",0x100706,.98f);
    int cord=paint("Twisted flax",0xefdbc2,.73f);
    int twist=paint("Buttonhole twist",0xe3dccf,.69f);
    auto shell=vector<Ring>{
        {-.217f,.16f,.109f,.03f},{-.169f,.199f,.156f,.021f},
        {-.114f,.211f,.155f,.016f},{-.037f,.227f,.178f,.02f},
        {.049f,.264f,.206f,.028f},{.168f,.292f,.23f,.03f},
        {.279f,.289f,.229f,.037f},{.368f,.257f,.195f,.039f},
        {.423f,.211f,.135f,.038f},{.463f,.133f,.088f,.035f},
        {.48f,.061f,.041f,.031f},{.484f,0,0,.03f}};
    // Folds converge at two seams, bunching more strongly at the wrist
    // and around the upper return where the thumb meets the mitt.
    auto sideline=[](float t){return 1.008f+.15f*sinf(t*pi)-.018f*cosf(t*6.4f);};
    auto hide=[&](float a,float t) {
        V p=profile(shell,t,a,.011f);
        float angle=fabsf(remainderf(a,tau)),d=angle-sideline(t);
        float edge=expf(-sq(d/.241f));
        float gather=sin(24*tau*t+6*a+1.7f*sinf(6*tau*t+4*d));
        float puckering=-.011f*expf(-sq(d/.053f))+.0059f*edge*gather;
        float crease=t-.214f-.035f*sinf(4*a+.6f);
        puckering-=.008f*expf(-sq(crease/.016f))*(.58f+.42f*sinf(5*a));
        puckering+=.0048f*expf(-sq((crease+.022f)/.016f));
        puckering+=.007f*sinf(13*a+12*t)*expf(-sq((t-.074f)/.132f));
        puckering+=.0042f*sinf(15*a+83*t)*expf(-sq((t-.705f)/.111f))*edge;
        return p+V(sinf(a),0,cosf(a))*(puckering*smooth((1-t)*8));
    };
    // UV coverage for the screen-printed transfer is in the skin itself.
    auto start=o.vertices.size();
    o.grid(leatherShell,76,56,[&](float u,float t){return hide(tau*(u-.5f),t);});
    for (auto i=start;i<o.vertices.size();i++) {
        auto& v=o.vertices[i];
        v.u=v.p.z<0?.006f:clamp(.5f+(v.p.x-.017f)/.213f,.006f,.994f);
        v.v=clamp(.5f-(v.p.y-.181f)/.216f,.006f,.994f);
    }
    auto thumb=vector<Ring>{{-.152f,.028f,.024f,-.14f,.047f},{-.114f,.081f,.067f,-.195f,.075f},
        {-.027f,.106f,.11f,-.238f,.104f},{.073f,.105f,.112f,-.265f,.126f},
        {.166f,.088f,.101f,-.266f,.148f},{.215f,.065f,.069f,-.245f,.158f},
        {.238f,.037f,.038f,-.231f,.165f},{.246f,0,0,-.223f,.158f}};
    auto digit=[&](float a,float t){
        float wrink=.0046f*cosf(43*t+5*a)*expf(-sq((t-.21f)/.145f))-.0051f*expf(-sq((a-.894f)/.12f));
        return profile(thumb,t,a,.018f)+V(sinf(a),0,cosf(a))*(wrink*smooth((1-t)*9));
    };
    o.grid(gusset,32,25,[&](float u,float t){return digit(tau*(u-.5f),t);});
    for(int i:{-1,1}) {
        auto seam=[&](float t){return hide(i*sideline(t),.036f+.92f*t);};
        o.tube(dark,seam,.0091f,55);
        o.tube(cord,[&](float t){return seam(t)+V(.0058f*i,0,.0049f);},.0053f,55);
        sew(o,twist,dark,[&](float t){
            return hide(i*(sideline(t)-.097f),.09f+.775f*t)+V(i*.0015f,0,.0013f);
        },28,.0025f);
    }
    const int stripe=printTile(6,"Transfer",.54f);
    o.grid(stripe,25,6,[&](float u,float v) {
        float a=.695f+.233f*(v-.5f);
        return hide(a,.644f-u*.346f)+V(sinf(a),0,cosf(a))*.0028f;
    });
    o.tube(dark,[&](float t){return digit(.896f,t*.95f);},.0057f,32);
    o.tube(lip,[&](float t){return digit(.90f,t*.95f)+V(.003f,0,.002f);},.0044f,32);
    sew(o,cord,dark,[&](float t){return digit(.738f,t*.824f+.086f)+V(0,0,.0011f);},20,.0022f);
    // Double bank of recessed ventilation holes in the thumb gusset.
    for(int i=0;i<4;i++)for(int j=0;j<2;j++) {
        float t=.293f+.071f*i+.017f*j,a=-.184f+.275f*j;
        V p=digit(a,t),u=unit(digit(a+.001f,t)-p),v=unit(digit(a,t+.001f)-p),n=unit(cross(u,v));
        o.tube(lip,[&](float f){return p+(u*cosf(f*tau)+v*sinf(f*tau))*.0077f+n*.0006f;},.0016f,10,4);
        o.ball(perforation,p+n*.00098f,{.0069f,.0073f,.0011f},0,a,8,4);
    }
    auto wrist=vector<Ring>{{-.492f,.178f,.117f,.02f},{-.477f,.216f,.153f,.02f},
        {-.443f,.22f,.156f,.02f},{-.226f,.21f,.156f,.02f},{-.178f,.215f,.161f,.02f},
        {-.146f,.198f,.157f,.02f}};
    loft(o,band,wrist,40,.016f);
    o.ball(perforation,{.02f,-.488f,0},{.174f,.008f,.119f});
    for(float t:{.207f,.816f}) {
        o.tube(lip,[&](float u){ return profile(wrist,t,tau*u);},.01f,42);
        o.tube(gusset,[&](float u){ return profile(wrist,t,tau*u)+V(0,.004f,.005f);},.0042f,42);
    }
    // The padded return lap sits over the lower shell. Keep its piping
    // proud even at the deepest of the gathered folds.
    o.tube(dark,[&](float t){
        float a=t*tau;
        return V(.019f+.206f*sinf(a),-.151f,.162f*cosf(a));
    },.0121f,48);
    o.tube(gusset,[&](float t){
        float a=t*tau;
        return V(.019f+.212f*sinf(a),-.149f,.169f*cosf(a));
    },.0064f,48);
    auto strap=[](float u,float v) {
        float a=(u-.5f)*2.64f;
        float off=.0063f*expf(-sq((u-.093f)*28))-.0071f*expf(-sq((u-.025f)*45));
        return V(.019f+(.228f+off)*sinf(a),-.455f+.262f*v,(.171f+off)*cosf(a));
    };
    o.grid(band,38,6,strap);
    for(float i:{.018f,.982f}){
        o.tube(perforation,[&](float u){return strap(u,i);},.0061f,30);
        sew(o,cord,dark,[&](float u){return strap(u,.5f+(i-.5f)*.89f);},25,.00197f);
    }
    o.tube(dark,[&](float t){return strap(0,t);},.0045f,12);
    auto cuff=[&](float u,float v) { return strap(.232f+.536f*u,.105f+.789f*v)+V(0,0,.0045f); };
    o.grid(printTile(3,"Woven patch"),18,6,cuff);
    for(float i:{.014f,.986f}) {
        o.tube(band,[&](float t){return cuff(t,i);},.0039f,16);
        o.tube(band,[&](float t){return cuff(i,t);},.0034f,9);
    }
}
void phone(Piece& o) {
    int green=paint("Anodised aluminium",0x496343,.27f,.66f);
    int glass=paint("Obsidian",0x080905,.145f,.31f);
    int enamel=paint("Optical glass",0x143965,.125f,.62f);
    int trim=paint("Brushed rim",0xb2b1a5,.23f,.89f);
    // Radiused frame and a stepped, polished chamfer around the screen.
    o.panel(green,{0,0,-.011f},{.535f,1.03f,.063f},.087f,9);
    for (int k=0;k<4;k++) {
        float d=.0037f*k;
        o.panel(k==2?trim:metal,{0,0,.0215f+d},{.534f-d,1.029f-d,.0039f},.087f-d*.5f,8);
    }
    o.panel(glass,{0,0,.0338f},{.52f,1.016f,.005f},.082f,10);
    o.panel(printTile(1,"Booking",.29f,.162f),{0,-.026f,.0376f},{.482f,.908f,.004f},.049f,9);
    o.panel(glass,{0,.459f,.041f},{.141f,.035f,.004f},.0168f,6);
    for (int s:{-1,1}) {
        o.ball(steel,{.045f*s,.459f,.043f},{.0124f,.0124f,.0029f},0,0,16,6);
        o.ball(enamel,{.045f*s,.459f,.045f},{.0078f,.0078f,.0024f},0,0,16,6);
        o.ball(metal,{.045f*s+.0026f,.462f,.047f},{.0016f,.0016f,.0009f},0,0,8,4);
    }
    for(float y:{.236f,.103f,.354f}) {
        float h=y>.28f?.06f:.101f;
        o.panel(steel,{-.269f,y,-.011f},{.007f,h,.025f},.003f,3);
        o.panel(metal,{-.273f,y,-.011f},{.0045f,h-.004f,.02f},.0022f,3);
    }
    o.panel(metal,{.27f,.12f,-.011f},{.009f,.14f,.024f},.004f);
    o.panel(steel,{0,-.516f,-.01f},{.112f,.0047f,.027f},.002f,3);
    o.panel(glass,{0,-.519f,-.01f},{.084f,.0022f,.016f},.001f,3);
    for(int x:{-1,1}) for(int i=0;i<5;i++)
        o.ball(glass,{x*(.088f+.017f*i),-.516f,-.011f},{.0058f,.0015f,.0058f},0,0,8,4);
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
