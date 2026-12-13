// C++20. One metre per world unit, Y up, front of the paper facing +Z.
#pragma once
#include <algorithm>
#include <array>
#include <atomic>
#include <cassert>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <limits>
#include <numbers>
#include <numeric>
#include <sstream>
#include <stdexcept>
#include <string>
#include <thread>
#include <vector>

using namespace std;
constexpr float pi = numbers::pi_v<float>, tau = pi*2;
constexpr float eye = 2.8f, aspect = 1.25f, field = 1.635f;
constexpr int countPieces = 5;
float sat(float a) { return clamp(a,0.f,1.f); }
float sq(float a) { return a*a; }
float smooth(float a) { a = sat(a); return a*a*(3.f-2.f*a); }

struct V {
    float x{}, y{}, z{};
    constexpr V() = default;
    constexpr V(float u, float v, float w=0) : x(u),y(v),z(w) {}
    constexpr explicit V(float a) : x(a), y(a), z(a) {}
    constexpr V operator+(V p) const { return {x+p.x,y+p.y,z+p.z}; }
    constexpr V operator-(V p) const { return {x-p.x,y-p.y,z-p.z}; }
    constexpr V operator-() const { return {-x,-y,-z}; }
    constexpr V operator*(V p) const { return {x*p.x,y*p.y,z*p.z}; }
    constexpr V operator*(float s) const { return {x*s,y*s,z*s}; }
    constexpr V operator/(float s) const { return (*this)*(1/s); }
    constexpr float operator[](int i) const { return i==0?x:(i==1?y:z); }
    V& operator+=(V p) { return *this=*this+p; }
};
V lo(V a,V b) { return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)}; }
V hi(V a,V b) { return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)}; }
float largest(V a) { return max({a.x,a.y,a.z}); }
float dot(V a,V b) { return a.x*b.x+a.y*b.y+a.z*b.z; }
V cross(V a,V b) { return {a.y*b.z-b.y*a.z,a.z*b.x-b.z*a.x,a.x*b.y-b.x*a.y}; }
V unit(V p) { return p/sqrtf(max(1.e-20f,dot(p,p))); }
V mix(V a,V b,float t) { return a+(b-a)*t; }
V roll(V p,float angle) {
    return {p.x*cosf(angle)-p.y*sinf(angle),p.y*cosf(angle)+p.x*sinf(angle),p.z};
}
V yaw(V p,float a) {
    return {p.x*cosf(a)+p.z*sinf(a),p.y,p.z*cosf(a)-p.x*sinf(a)};
}
V rgb(int hex) {
    auto f = [](int i) { return powf(float(i&255)/255.f, 2.2f); };
    return {f(hex>>16),f(hex>>8),f(hex)};
}
ostream& operator<<(ostream& out, V v) { return out<<"["<<v.x<<","<<v.y<<","<<v.z<<"]"; }

struct RNG {
    uint32_t s;
    float operator()() {
        s^=s<<13; s^=s>>17; s^=s<<5;
        return (s>>8)*(1.f/16777216.f);
    }
};
template<class Fn> void parallel(int n, Fn run) {
    atomic<int> next{0};
    vector<jthread> threads;
    for (unsigned i=0;i<min(6u,max(1u,thread::hardware_concurrency()));i++)
        threads.emplace_back([&] { for (;;) { int j=next++; if (j>=n) break; run(j); } });
}
void raw(const string& path,const void* data,size_t bytes) {
    ofstream out(path,ios::binary);
    out.write(static_cast<const char*>(data),bytes);
    if (!out) throw runtime_error(path);
}
struct Material {
    string name;
    V base;
    float roughness,metal,ior,emission;
    int tile;
    float grain;
};
vector<Material> materials;
int paint(string name, int hex, float rough=.62f, float metal=0, float grain=.035f,
          int tile=-1, float emission=0) {
    int i=int(materials.size());
    materials.push_back({name,rgb(hex),rough,metal,1.48f,emission,tile,grain});
    return i;
}
int ink = paint("Ink",0x18263b,.57f);
int ivory = paint("Cotton",0xf8ebd4,.82f);
int pearl = paint("Paper",0xfffbef,.87f);
int edge = paint("Edge",0xb99878,.76f);
int metal = paint("Nickel",0xb7bdd0,.26f,.93f);
int steel = paint("Steel",0x455162,.21f,.85f);
int printTile(int tile, string name,float rough=.81f,float em=0) {
    return paint(name,0xffffff,rough,0,.032f,tile,em);
}
struct Vertex { V p, n; float u,v; uint16_t mat; float ao=1; V local{},front{}; uint8_t part=0; };
struct Face { unsigned a,b,c; };
struct Piece {
    const char* name;
    float angle, straighten;
    vector<Vertex> vertices;
    vector<Face> faces;
    Piece(const char* name, float angle, float straighten=0):name(name),angle(angle),straighten(straighten) {}
    unsigned add(V p,V n,int m,float u=0,float v=0) {
        vertices.push_back({p,unit(n),u,v,uint16_t(m)});
        return unsigned(vertices.size()-1);
    }
    void tri(unsigned a,unsigned b,unsigned c) {
        auto& f=vertices[a]; auto& g=vertices[b]; auto& h=vertices[c];
        V n=cross(g.p-f.p,h.p-f.p);
        if (dot(n,n)<1.e-19f) return;
        if (dot(n,f.n+g.n+h.n)<0) swap(b,c);
        faces.push_back({a,b,c});
    }
    void patch(V a,V b,V c,V d,int m,float u=0,float v=0,float u1=1,float v1=1) {
        auto n=unit(cross(b-a,d-a));
        unsigned i=add(a,n,m,u,v1);
        add(b,n,m,u1,v1); add(c,n,m,u1,v); add(d,n,m,u,v);
        tri(i,i+1,i+2);tri(i,i+2,i+3);
    }
    // A regular parametric surface, with normals from its local derivatives.
    template<class F> void grid(int m,int w,int h,F fn,bool front=true) {
        unsigned base=unsigned(vertices.size());
        for (int j=0;j<=h;j++) for (int i=0;i<=w;i++) {
            float u=float(i)/w,v=float(j)/h;
            float du=.06f/w,dv=.06f/h;
            auto p=fn(u,v);
            V n=cross(fn(u+du,v)-fn(u-du,v),fn(u,v+dv)-fn(u,v-dv));
            add(p,front?n:-n,m,u,1-v);
            unsigned k=base+j*(w+1)+i;
            if (i&&j) { tri(k-w-2,k-w-1,k);tri(k-w-2,k,k-1); }
        }
    }
    void slab(int m,V centre,V dim,float twist=0) {
        V half=dim*.5f;
        auto P=[&](int i) {
            return centre+roll({i&1?half.x:-half.x,i&2?half.y:-half.y,i&4?half.z:-half.z},twist);
        };
        patch(P(4),P(5),P(7),P(6),m);
        patch(P(1),P(0),P(2),P(3),m);
        patch(P(0),P(4),P(6),P(2),m);
        patch(P(5),P(1),P(3),P(7),m);
        patch(P(6),P(7),P(3),P(2),m);
        patch(P(0),P(1),P(5),P(4),m);
    }
    void ball(int mat,V c,V r,float turn=0,float spin=0,int w=18,int h=10) {
        unsigned k=unsigned(vertices.size());
        for(int j=0;j<=h;j++) for(int i=0;i<=w;i++) {
            float a=tau*i/w,b=pi*(float(j)/h-.5f);
            V dir={sinf(a)*cosf(b),sinf(b),cosf(a)*cosf(b)};
            V n=dir*V{1/r.x,1/r.y,1/r.z};
            add(c+roll(yaw(dir*r,spin),turn),roll(yaw(n,spin),turn),mat,float(i)/w,float(j)/h);
            if(i&&j) { tri(k-w-2,k-w-1,k);tri(k-w-2,k,k-1); }
            ++k;
        }
    }
    template<class F> void tube(int m,F path,float width,int segments,int sides=6) {
        auto ref=V(0,0,1);
        unsigned k=unsigned(vertices.size());
        for (int i=0;i<=segments;i++) {
            float t=float(i)/segments;
            V c=path(t);
            V tangent=unit(path(t+.001f)-path(t-.001f));
            if (abs(dot(tangent,ref))>.98f) ref={1,0,0};
            auto b=unit(cross(tangent,ref));
            ref=unit(cross(b,tangent));
            for (int j=0;j<sides;j++) {
                V n=ref*cosf(tau*j/sides)+b*sinf(tau*j/sides);
                add(c+n*width,n,m,t,float(j)/sides);
                if (i) {
                    auto y=j+1<sides?k+1:k+1-sides;
                    tri(k-sides,y-sides,y);tri(k-sides,y,k);
                }
                k++;
            }
        }
    }
    void line(int m,V a,V b,float r,int sides=5) {
        tube(m,[&](float t){return mix(a,b,t);},r,1,sides);
    }
    // Round-rect profiles are used on the phone, clip, binder and envelope.
    void panel(int m,V c,V dim,float r,int steps=5,float angle=0) {
        auto p=[&](int i,float z) {
            int side=i/(steps+1);
            float a=pi*.5f*(side+float(i%(steps+1))/steps);
            return c+roll(V((side==1||side==2?-1:1)*(.5f*dim.x-r)+r*cosf(a),
                       (side>=2?-1:1)*(.5f*dim.y-r)+r*sinf(a),z),angle);
        };
        for (int i=0;i<4*(steps+1);i++) {
            int j=(i+1)%(4*(steps+1));
            float h=dim.z*.5f;
            patch(p(i,-h),p(j,-h),p(j,h),p(i,h),m);
        }
        for (auto s:{-1,1}) {
            V n(0,0,float(s));
            auto v=add(c+n*(.5f*dim.z),n,m,.5f,.5f);
            for (int i=0;i<4*(steps+1);i++) {
                V pt=p(i,s*dim.z*.5f);
                V q=roll(pt-c,-angle);
                add(pt,n,m,.5f+q.x/dim.x,.5f-q.y/dim.y);
                if (i) tri(v,v+i,v+i+1);
            }
            tri(v,v+4*(steps+1),v+1);
        }
    }
    void assemble();
};

// Each study has its own camera space so it can reflow with its link.
array<Piece,countPieces> pieces = {{
    {"techniques-combat",.165f,.235f},
    {"endorphins",-.126f,.33f},
    {"kinetikare",.052f},
    {"folio",-.14f},
    {"travel-journal",.135f}
}};

void Piece::assemble() {
    float turn=string(name)=="folio"?-.36f:straighten;
    for (auto& v:vertices) {
        v.local=yaw(v.p,turn);
        v.front=yaw(v.n,turn);
        if(dot(v.front,v.front)<.3f) v.front=V(0,v.p.y>0?1:-1,0);
        v.p=roll(v.local,angle);
        v.n=roll(v.front,angle);
    }
}
