#pragma once
#include "scene.hpp"

// These four plates come from the moving wall in the project recording.
// The front artwork and the milled edges share the same unbent coordinates.
// WebGL uses them to return each plate to the first frame of the recording.
inline void conditionPlates(Piece& o) {
    int print=paint("Condition plates",0xe7dacc,.56f,0,.034f,4);
    int outline=paint("Burnished edge",0xb79769,.338f,.49f,.041f);
    int board=paint("Indigo mount",0x182c43,.51f,0,.052f);
    int fibre=paint("Ivory board",0xd9b88b,.72f,0,.048f);
    constexpr float size=.652f;
    constexpr int corners=12, steps=4*(corners+1);
    constexpr V poses[]={{-.151f,.048f,.31f},{.088f,.138f,-.16f},
                         {-.054f,-.071f,.131f},{.112f,-.095f,-.213f}};
    for (int i=0;i<4;i++) {
        V c(poses[i].x,poses[i].y,-.062f+i*.042f);
        auto rotate=[&](V p) {
            auto q=yaw(p,-.235f);
            return V(q.x,.988771f*q.y-.149438f*q.z,.149438f*q.y+.988771f*q.z);
        };
        auto add=[&](int m,V p,V n) {
            float u=.5f+p.x,v=.5f-p.y;
            if(m==print) {
                u=((i%2)*512+4+u*504)/1024;
                v=((i/2)*512+4+v*504)/1024;
            }
            unsigned idx=o.add(rotate(c+roll(p*size,poses[i].z)),rotate(roll(n,poses[i].z)),m,u,v);
            o.vertices[idx].part=uint8_t(i+1);
            return idx;
        };
        // Quarter-rounds sweep the cut profile. Matching samples at each
        // change of stock keep the narrow edges watertight at glancing angles.
        auto rim=[&](int j,float inset,float z) {
            int s=j/(corners+1);
            float a=pi*.5f*(s+float(j%(corners+1))/corners);
            V d(cosf(a),sinf(a)),base(s==1||s==2?-.409f:.409f,s>=2?-.409f:.409f,z);
            return pair{base+d*(.091f-inset),d};
        };
        auto band=[&](int m,V a,V b) {
            unsigned first=unsigned(o.vertices.size());
            for (int j=0;j<steps;j++) for (V section:{a,b}) {
                auto [p,d]=rim(j,section.x,section.y);
                add(m,p,unit(d+V(0,0,section.z)));
            }
            for (int j=0;j<steps;j++) {
                unsigned k=first+2*j,l=first+2*((j+1)%steps);
                o.tri(k,l,k+1);o.tri(l,l+1,k+1);
            }
        };
        band(board,{.009f,-.035f,-4},{.001f,-.029f,-.19f});
        band(board,{.001f,-.029f,-.19f},{0,-.012f,0});
        band(outline,{0,-.012f,0},{0,-.008f,.11f});
        band(fibre,{0,-.008f,.11f},{.001f,-.004f,.45f});
        band(print,{.001f,-.004f,.45f},{.006f,0,5});
        for(int face:{-1,1}) {
            int m=face>0?print:board;
            float z=face>0?0:-.035f;
            V n(0,0,float(face));
            unsigned mid=add(m,{0,0,z},n);
            for(int j=0;j<steps;j++) {
                auto [p,d]=rim(j,face>0?.006f:.009f,z);
                add(m,p,n+d*.016f);
            }
            for(int j=0;j<steps;j++) o.tri(mid,mid+j+1,mid+1+(j+1)%steps);
        }
    }
}
