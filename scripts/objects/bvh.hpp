#pragma once
#include "scene.hpp"
struct Box {
    V a{1.e8f},b{-1.e8f};
    void grow(V p) {a=lo(p,a);b=hi(p,b);}
    void join(const Box& other) {a=lo(a,other.a);b=hi(b,other.b);}
    float area() const {
        auto d=hi(b-a,V());
        return d.x*d.y+d.y*d.z+d.x*d.z;
    }
};
struct Ray {
    V p,d,inv;
    Ray(V p,V d) : p(p),d(d),inv{1/(d.x+1.e-26f),1/(d.y+1.e-26f),1/(d.z+1.e-26f)} {}
    bool hits(const Box& box,float until) const {
        auto x=(box.a-p)*inv,y=(box.b-p)*inv;
        auto l=lo(x,y),r=hi(x,y);
        return max({l.x,l.y,l.z,0.f})<=min({r.x,r.y,r.z,until});
    }
};
struct Primitive {
    V p,e,f,mid;
    Box box;
    int id;
    Face face;
    Primitive(const Piece& item,Face face,int id):id(id),face(face) {
        p=item.vertices[face.a].p;
        V q=item.vertices[face.b].p,r=item.vertices[face.c].p;
        box.grow(p);box.grow(q);box.grow(r);
        e=q-p;f=r-p;mid=(p+q+r)/3;
    }
};
struct Hit {
    int index=-1;
    float t=1000,u=0,v=0;
};
struct Branch {Box box;int start=0,size=0,left=-1,right=-1;};
class BVH {
    vector<Branch> nodes;
    int build(int begin,int end) {
        Branch n;
        Box centres;
        for(int i=begin;i<end;i++){
            n.box.join(items[i].box);
            centres.grow(items[i].mid);
        }
        int idx=int(nodes.size());
        nodes.emplace_back(n);
        // Binned SAH. The traversal cost includes both child box tests.
        constexpr int buckets=12;
        int axis=-1;
        float split=0,cost=n.box.area()*float(end-begin);
        for(int k=0;k<3 && end-begin>3;k++) {
            float l=centres.a[k],delta=centres.b[k]-l;
            if(delta<1.e-7f)continue;
            int sizes[buckets]{};
            Box bins[buckets],forward;
            float prefix[buckets];
            for(int i=begin;i<end;i++) {
                int b=clamp(int((items[i].mid[k]-l)*buckets/delta),0,buckets-1);
                bins[b].join(items[i].box);sizes[b]++;
            }
            int total=0;
            for(int i=0;i<buckets;i++) {
                total+=sizes[i];forward.join(bins[i]);prefix[i]=forward.area()*total;
            }
            Box backward;
            total=0;
            for(int i=buckets-1;i>0;i--) {
                total+=sizes[i];backward.join(bins[i]);
                float c=backward.area()*total+prefix[i-1]+n.box.area();
                if(c<cost) {cost=c;axis=k;split=l+delta*i/buckets;}
            }
        }
        if(axis!=-1) {
            int mid=int(partition(items.begin()+begin,items.begin()+end,
                [&](const Primitive& t){return t.mid[axis]<split;})-items.begin());
            if(mid!=begin&&mid!=end){
                nodes[idx].left=build(begin,mid);
                nodes[idx].right=build(mid,end);
                return idx;
            }
        }
        nodes[idx].start=begin;nodes[idx].size=end-begin;
        return idx;
    }
public:
    vector<Primitive> items;
    explicit BVH(int index) {
        for(int k=0;k<countPieces;k++) if(index<0||index==k) {
            auto& p=pieces[k];
            for(auto f:p.faces) items.emplace_back(p,f,k);
        }
        nodes.reserve(items.size()*2);
        build(0,int(items.size()));
    }
    Hit trace(const Ray& r,float distance=1000,bool shadow=false) const {
        Hit hit;
        hit.t=distance;
        int stack[96]={0},n=1;
        while(n) {
            auto& b=nodes[stack[--n]];
            if(!r.hits(b.box,hit.t))continue;
            if(b.left>=0) {
                stack[n++]=b.left;stack[n++]=b.right;continue;
            }
            for(int i=b.start;i<b.start+b.size;i++) {
                auto& t=items[i];
                V h=cross(r.d,t.f);
                float det=dot(t.e,h);
                if(abs(det)<1.e-14f)continue;
                V s=r.p-t.p;
                float u=dot(s,h)/det;
                if(u<0||u>1)continue;
                V q=cross(s,t.e);
                float v=dot(r.d,q)/det;
                if(v<0||u+v>1)continue;
                float d=dot(t.f,q)/det;
                if(d>.00002f&&d<hit.t) {
                    hit={i,d,u,v};
                    if(shadow) return hit;
                }
            }
        }
        return hit;
    }
};
