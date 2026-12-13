// C++20. Reuse the case-study modeller, spatial index and studio lighting.
// No modelling code or OBJ parser runs in the browser.
#include "../bvh.hpp"
#include <map>
#include <filesystem>
#include <utility>

namespace fs = std::filesystem;
using Mark = size_t;
void part(Piece& o, Mark from, int group) {
    for (size_t k=from;k<o.vertices.size();k++) o.vertices[k].part=uint8_t(group);
}
void face(Piece& o,int m,V centre,float width,float height,int steps=1) {
    o.grid(m,steps,steps,[&](float u,float v){return centre+V(width*(u-.5f),height*(v-.5f));});
}
// Surface of revolution around the optical axis, traced back to front.
// The outline specifies both the small bevels and the hard knuckles.
void lathe(Piece& o,V c,int m,initializer_list<pair<float,float>> outline,int count=56) {
    auto i=outline.begin(),j=i+1;
    for (;j!=outline.end();++i,++j) {
        o.grid(m,count,1,[&](float u,float v){
            float r=i->first+v*(j->first-i->first);
            return c+V(r*cosf(tau*u),r*sinf(tau*u),i->second+v*(j->second-i->second));
        });
    }
}
void disc(Piece& o,V c,int m,float radius,float deep,int count=32) {
    lathe(o,c,m,{{radius,0},{radius,deep*.85f},{radius*.93f,deep},{0,deep}},count);
}

#include "lumbar.hpp"
#include "paper.hpp"
#include "clinic.hpp"
#include "room.hpp"
#include "camera.hpp"
#include "globe.hpp"

// Ambient visibility baked in model space. Stratified cosine hemisphere.
void visibility(int piece, int rays) {
    BVH scene(piece);
    auto& vertices=pieces[piece].vertices;
    parallel(int(vertices.size()),[&](int i){
        auto& v=vertices[i];
        auto n=v.n;
        V x=unit(cross(n,abs(n.y)>.8f?V(1,0,0):V(0,1,0))),y=cross(n,x);
        RNG rnd{uint32_t(i)*13717+13};
        float shift=rnd()*tau,sum=0;
        float distance=piece==2?.22f:(piece==0?.174f:.115f);
        for(int j=0;j<rays;j++){
            float a=shift+2.399963f*j;
            float t=(j+rnd())/rays;
            V dir=(x*cosf(a)+y*sinf(a))*sqrtf(t)+n*sqrtf(1-t);
            auto hit=scene.trace(Ray(v.p+n*.0002f,dir),distance);
            sum+=smooth(hit.t/distance);
        }
        v.ao=sum/rays;
        // Soft cast shadows from the tall window on the wood and walls.
        // These two finishes have a spare channel for baked irradiance.
        int kind=materials[v.mat].tile;
        if(piece==0 && (kind==16||kind==17)){
            float visible=0;
            for(int j=0;j<64;j++){
                V window(-.145f+.174f*(rnd()-.5f),.066f+.5f*(rnd()-.5f),-.495f);
                V delta=window-v.p;
                auto hit=scene.trace(Ray(v.p+n*.00025f,unit(delta)),sqrtf(dot(delta,delta)),true);
                if(hit.index<0)visible++;
            }
            v.u=visible/64;
        }
    });
}

// 16-byte vertex. Signed positions and normals, coverage, UV, ink, joint.
struct Sample {
    int16_t x,y,z;
    int8_t nx,ny,nz;
    uint8_t ao;
    uint16_t u,v;
    uint8_t ink,group;
};
static_assert(sizeof(Sample)==16);
void exportPiece(int index, const fs::path& out, int rays) {
    const Piece& o=pieces[index];
    if(o.vertices.size()>=65536 || materials.size()>64) throw runtime_error("mesh limits");
    visibility(index,rays);
    vector<Sample> vertices;
    auto mm=[](float x){
        if(!isfinite(x)||abs(x)>1.f)throw runtime_error("outside unit cube");
        return int16_t(roundf(x*32767));};
    auto normal=[](float x){return int8_t(roundf(clamp(x,-1.f,1.f)*127));};
    auto uv=[](float x){return uint16_t(roundf(sat(x)*65535));};
    for(const auto& v:o.vertices) {
        vertices.push_back({mm(v.p.x),mm(v.p.y),mm(v.p.z),normal(v.n.x),normal(v.n.y),normal(v.n.z),
            uint8_t(roundf(255*v.ao)),uv(v.u),uv(v.v),uint8_t(v.mat),v.part});
    }
    vector<uint16_t> ids;
    for(auto f:o.faces)for(auto i:{f.a,f.b,f.c}) ids.push_back(uint16_t(i));
    ofstream file(out/(string(o.name)+".bin"),ios::binary);
    auto put=[&](const auto& data){
        file.write(reinterpret_cast<const char*>(data.data()),data.size()*sizeof(data[0]));
    };
    put(array<uint32_t,4>{0x31484b, (unsigned)vertices.size(),(unsigned)ids.size(),(unsigned)materials.size()});
    for(auto& m:materials) put(array<float,4>{m.base.x,m.base.y,m.base.z,float(m.tile)});
    for(auto& m:materials) put(array<float,4>{m.metal,m.roughness,m.grain,m.emission});
    put(vertices); put(ids);
    if(!file)throw runtime_error("writing "+string(o.name));
    cout<<o.name<<": "<<vertices.size()<<" vertices, "<<o.faces.size()<<" faces\n";
}

int main(int argc,char** argv) {
    if(argc<2)return 1;
    const fs::path out(argv[1]);
    auto base=materials.size();
    // The glove uses its own exporter, so slot zero is available here.
    pieces[0].name="treatment-room";
    for(int i:{2,3,1,0,4}) {
        if(argc>2 && string(argv[2])!=pieces[i].name)continue;
        materials.resize(base);
        Piece& o=pieces[i];
        if(i==2)lumbar(o,out);
        if(i==3)paper(o);
        if(i==1)clinic(o);
        if(i==0)treatmentRoom(o);
        if(i==4)camera(o);
        exportPiece(i,out,i==2?96:48);
    }
    if(argc==2 || string(argv[2])=="tax-relief-counsel"){
        materials.resize(base);
        pieces[0]=Piece("tax-relief-counsel",0);
        globe(pieces[0],out);
        exportPiece(0,out,24);
    }
}
