#pragma once
#include "tracer.hpp"
#include <cstring>

struct Packed {
    V pos;
    int8_t normal[3];uint8_t ao;
    uint16_t uv[2];
    int16_t local[3];uint16_t mat;
    int8_t front[3];uint8_t pad;
};
static_assert(sizeof(Packed)==32);
struct Writer {
    vector<uint8_t> bytes;
    vector<string> accessors,views,nodes,meshes;
    void align() {while(bytes.size()%4)bytes.push_back(0);}
    template<class T> int view(const vector<T>& data,int target) {
        int idx=int(views.size());
        align();
        ostringstream str;
        str<<"{\"buffer\":0,\"byteOffset\":"<<bytes.size()<<",\"byteLength\":"<<data.size()*sizeof(T)
           <<",\"target\":"<<target;
        if(target==34962)str<<",\"byteStride\":"<<sizeof(T);
        str<<"}";
        views.push_back(str.str());
        auto p=reinterpret_cast<const uint8_t*>(data.data());
        bytes.insert(bytes.end(),p,p+data.size()*sizeof(T));
        return idx;
    }
    int accessor(int view,int offset,int type,int count,string kind,bool norm=false,Box* bounds=nullptr) {
        int i=int(accessors.size());
        ostringstream s;
        s<<setprecision(9)<<"{\"bufferView\":"<<view<<",\"byteOffset\":"<<offset<<",\"componentType\":"<<type
            <<",\"count\":"<<count<<",\"type\":\""<<kind<<"\"";
        if(norm)s<<",\"normalized\":true";
        if(bounds)s<<",\"min\":"<<bounds->a<<",\"max\":"<<bounds->b;
        s<<"}";accessors.push_back(s.str());
        return i;
    }
    void mesh(Piece& p) {
        Box b;vector<Packed> data;
        vector<uint16_t> indices;
        vector<vector<uint16_t>> grouped(materials.size());
        for(auto& v:p.vertices) {
            Packed t{};t.pad=v.part;t.pos=v.p;t.mat=v.mat;t.ao=channel(v.ao);
            b.grow(t.pos);
            int tile=materials[v.mat].tile;
            float u=v.u,w=v.v;
            if(tile>=0) {
                auto z=atlasPixel(tile,u,w);
                u=z.x/printWidth;w=z.y/side;
            }
            t.uv[0]=uint16_t(sat(u)*65535+.5f);t.uv[1]=uint16_t(sat(w)*65535+.5f);
            for (int c=0;c<3;c++) {
                t.normal[c]=int8_t(roundf(127*v.n[c]));
                t.local[c]=int16_t(roundf(32767*v.local[c]));
                t.front[c]=int8_t(roundf(127*v.front[c]));
            }
            if(abs(dot(v.n,v.n)-1)>.002f||!isfinite(dot(v.p,v.n)))throw runtime_error("Invalid vertex");
            data.push_back(t);
        }
        if(data.size()>=65536)throw runtime_error("Split mesh");
        for(auto f:p.faces)for(auto v:{f.a,f.b,f.c})grouped[p.vertices[f.a].mat].push_back(uint16_t(v));
        int vbo=view(data,34962);
        int n=int(data.size());
        int a=accessor(vbo,0,5126,n,"VEC3",false,&b);
        accessor(vbo,12,5120,n,"VEC3",true);
        accessor(vbo,16,5123,n,"VEC2",true);
        accessor(vbo,20,5122,n,"VEC3",true);
        accessor(vbo,28,5120,n,"VEC3",true);
        vector<int> draw;
        for(int i=0;i<int(grouped.size());i++)if(!grouped[i].empty())draw.push_back(i);
        for(int i:draw)indices.insert(indices.end(),grouped[i].begin(),grouped[i].end());
        int ebo=view(indices,34963);
        ostringstream m;
        m<<"{\"name\":\""<<p.name<<"\",\"primitives\":[";
        int offset=0;
        for(int i:draw) {
            auto q=accessor(ebo,offset*2,5123,int(grouped[i].size()),"SCALAR");
            if(offset)m<<",";
            m<<"{\"mode\":4,\"material\":"<<i<<",\"indices\":"<<q<<",\"attributes\":{\"POSITION\":"<<a
             <<",\"NORMAL\":"<<a+1<<",\"TEXCOORD_0\":"<<a+2
             <<",\"_FORM\":"<<a+3<<",\"_FRONT\":"<<a+4<<"}}";
            offset+=int(grouped[i].size());
        }
        m<<"]}";
        meshes.push_back(m.str());
        ostringstream node;
        node<<setprecision(9)<<"{\"name\":\""<<p.name<<"\",\"mesh\":"<<meshes.size()-1
            <<",\"extras\":{\"angle\":"<<p.angle<<",\"straighten\":"<<p.straighten<<",\"vertices\":"<<vbo<<",\"indices\":"<<ebo
            <<",\"aoByteOffset\":15,\"materialByteOffset\":26,\"body\":"<<indices.size()<<"}}";
        nodes.push_back(node.str());
    }
    void save(const string& path) {
        for(auto& p:pieces)mesh(p);
        align();
        ostringstream s;
        s<<setprecision(9);
        auto list=[&](string key,const vector<string>& data){
            s<<",\""<<key<<"\":[";
            for(unsigned i=0;i<data.size();i++){if(i)s<<",";s<<data[i];}s<<"]";
        };
        s<<R"({"asset":{"version":"2.0","generator":"Portfolio studies"},"scene":0,"scenes":[{"nodes":[0,5],"extras":{)"
          <<"\"metresPerUnit\":1,\"eye\":[0,0,"<<eye<<"],\"target\":[0,0,0],\"up\":[0,1,0],\"aspect\":"<<aspect
          <<",\"field\":"<<field<<",\"panels\":[";
        for(unsigned i=0;i<lamps.size();i++){
            auto l=lamps[i];
            if(i)s<<",";
            s<<"{\"position\":"<<l.centre<<",\"radiance\":"<<l.radiance<<",\"dimensions\":["<<l.width<<","<<l.height<<"]}";
        }
        s<<"]}}";
        for(int i=1;i<countPieces;i++)s<<",{\"nodes\":["<<i<<",5]}";
        s<<"],\"cameras\":[{\"type\":\"perspective\",\"perspective\":{\"aspectRatio\":"<<aspect
            <<",\"yfov\":"<<2*atanf(field*.5f/(eye*aspect))<<",\"znear\":0.01,\"zfar\":12}}]";
        ostringstream lens;lens<<"{\"camera\":0,\"translation\":[0,0,"<<eye<<"]}";nodes.push_back(lens.str());
        list("nodes",nodes);list("meshes",meshes);list("accessors",accessors);list("bufferViews",views);
        s<<",\"buffers\":[{\"byteLength\":"<<bytes.size()<<"}]";
        s<<R"(,"extensionsUsed":["KHR_mesh_quantization","EXT_texture_webp","KHR_materials_ior"],"extensionsRequired":["KHR_mesh_quantization","EXT_texture_webp"],"textures":[{"extensions":{"EXT_texture_webp":{"source":0}}}],"images":[{"uri":"atlas.webp"}],"materials":[)";
        for(unsigned i=0;i<materials.size();i++){
            auto& m=materials[i];
            if(i)s<<",";
            s<<"{\"name\":\""<<m.name<<"\",\"doubleSided\":true,\"pbrMetallicRoughness\":{\"baseColorFactor\":["
                <<m.base.x<<","<<m.base.y<<","<<m.base.z<<",1],\"metallicFactor\":"<<m.metal<<",\"roughnessFactor\":"<<m.roughness;
            if(m.tile>=0)s<<",\"baseColorTexture\":{\"index\":0}";
            s<<"},\"extensions\":{\"KHR_materials_ior\":{\"ior\":"<<m.ior<<"}},\"emissiveFactor\":"<<V(m.emission)
              <<",\"extras\":{\"grain\":"<<m.grain<<",\"tile\":"<<m.tile<<",\"transmission\":0}}";
        }
        s<<"]}";
        auto json=s.str();while(json.size()%4)json.push_back(' ');
        ofstream out(path,ios::binary);
        auto word=[&](uint32_t x){out.write(reinterpret_cast<char*>(&x),4);};
        word(0x46546c67);word(2);word(uint32_t(28+json.size()+bytes.size()));
        word(uint32_t(json.size()));word(0x4e4f534a);out.write(json.data(),json.size());
        word(uint32_t(bytes.size()));word(0x004e4942);out.write(reinterpret_cast<char*>(bytes.data()),bytes.size());
        if(!out)throw runtime_error(path);
    }
};
