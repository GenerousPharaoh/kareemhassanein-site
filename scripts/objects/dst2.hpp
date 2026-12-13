#pragma once
#include "scene.hpp"

// Front elevation of the left DST2 in product--phone-1170. Units are pixels
// in the first product shot, with y measured from row 400. Each station is
// (row, left edge, right edge, padding depth, front/back offset).
struct Section { float row, left, right, depth, offset; };

void glove(Piece& o) {
    const int hide=paint("DST2 printed hide",0xffffff,.47f,0,.091f,3);
    const int palm=paint("Black palm",0x141416,.59f,0,.124f);
    const int binding=paint("Folded binding",0x101012,.48f,0,.102f);
    const int seam=paint("Black cord",0x202024,.64f);
    const vector<Section> sections={
        {24.8f,204,213,1,0},{26,171,250,12,1},{29,151,274,21,3},
        {34,132,296,31,5},{41,117,315,41,6},{52,102,334,55,8},
        {66,91,345,67,9},{83,83,352,77,10},{104,78,357,84,10},
        {116,79,358,86,10},{134,78,361,88,10},{152,76,363,89,10},
        {176,75,366,88,10},{197,73,369,87,10},{202,73,371,87,9},
        {213,72,372,86,8},{218,71,367,85,8},{226,70,353,83,8},
        {232,69,351,82,8},{248,71,350,80,7},{266,74,349,76,6},
        {277,76,348,73,5},{286,77,347,67,3},{291,77,346,61,1},
        {296,78,345,57,1},{302,79,344,63,1},{312,80,341,65,1},
        {336,83,336,63,0},{356,84,334,61,0},{368,84,334,58,0},
        {374,84,334,55,0},{380,85,333,57,0},{388,84,332,61,0},
        {398,81,330,69,0},{405,80,329,72,0},{424,79,328,73,0},
        {461,77,325,73,0},{485,76,323,71,0},{493,76,323,68,0},
        {498,76,324,62,-2},{504,77,323,58,-3},{510,78,323,48,-6},
        {514,88,321,38,-9},{517,98,315,27,-10},
    };
    // Smooth through the measured sections. The padded front, recessed
    // knuckle seam and wrap are continuous, including the folded side tab.
    auto surface=[&](float a,float t) {
        float f=clamp(t,.00001f,.99999f)*(sections.size()-1);
        int i=int(f);
        auto station=[&](int j){
            Section row=sections[clamp(j,0,int(sections.size())-1)];
            float x=sinf(a), z=cosf(a);
            float y=row.row;
            float side=sq(sq(x));
            float pleat=side*(1.9f*sinf(y*.23f+x*3)+.93f*cosf(y*.43f));
            float fold=smooth((y-30)/72)*smooth((298-y)/44);
            // The finger openings sit behind the padded face. The cuff
            // curls up on the left and doubles back over itself on the right.
            float hem=24*expf(-sq(sq((x-.49f)/.329f)))+8*expf(-sq((x+.88f)/.12f));
            float px=(row.left+row.right)*.5f+x*((row.right-row.left)*.5f+pleat*fold);
            float py=y+smooth((y-488)/29)*hem;
            py-=smooth((y-245)/44)*smooth((334-y)/43)*(9*sq(x)-3*x);
            float pz=row.offset+row.depth*z*(1+.32f*sq(x));
            pz+=fold*pleat*2.25f*z;
            pz+=smooth((y-492)/24)*hem*.18f;
            // Rolled edge of the fastening strap and its inset stitching.
            if (z>0 && y>375 && y<509) {
                float dx=px-201,dy=y-443;
                float d=powf(sq(sq(dx/114))+sq(sq(dy/54)),.25f);
                pz+=4*smooth((1.03f-d)*19)+3.1f*expf(-sq((d-.98f)*30));
            }
            return V(px,py,pz);
        };
        V p=station(i-1),q=station(i),r=station(i+1),s=station(i+2);
        float u=f-i;
        V v=q+((r-p)+((p*2-q*5+r*4-s)+(q*3-p-r*3+s)*u)*u)*(.5f*u);
        return V(v.x-220,284-v.y,v.z)/520;
    };
    // Project the real marks, seams, and lettering onto the curved front.
    // Keep the last few texels inside the silhouette to exclude photo paper.
    auto start=o.vertices.size();
    o.grid(hide,52,86,[&](float u,float v){return surface(pi*(u-.5f),1-v);});
    for(auto i=start;i<o.vertices.size();i++) {
        auto& vertex=o.vertices[i];
        float x=220+520*vertex.p.x,y=284-520*vertex.p.y;
        float margin=4.7f*smooth((fabsf(vertex.u-.5f)-.34f)/.16f);
        x+=vertex.u<.5f?margin:-margin;
        // Move the top sample into the hide, including on the curved crown.
        y+=3.4f*smooth((76-y)/39);
        vertex.u=(x-60)/320;
        vertex.v=(clamp(y,28.f,537.f)-24)/520;
    }
    o.grid(palm,25,86,[&](float u,float v){return surface(pi*(u+.5f),1-v);});
    for(float t:{0.f,1.f}) {
        o.grid(binding,40,5,[&](float u,float v){
            auto p=surface(tau*u,t);
            float inset=sin(pi*v)*.001f*(t==0?1:-1);
            return mix(p,V(p.x,p.y,-p.z-.03846f*t),v)+V(0,inset,0);
        },t==0);
    }
    for(float direction:{-1.f,1.f}) {
        auto line=[&](float t){return surface(direction*1.76f,.14f+.41f*t);};
        o.tube(binding,line,.0046f,52);
        o.tube(seam,[&](float t){return line(t)+V(.0036f*direction,0,.001f);},.0015f,52);
    }
    for(float t:{.68f,.9f,.951f})
        o.tube(binding,[&](float u){return surface(pi*(.92f*u+.54f),t);},.0032f,38);
}
