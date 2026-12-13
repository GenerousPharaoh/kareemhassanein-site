#pragma once
#include "bvh.hpp"
#include "leather.hpp"

constexpr int side=1024,printWidth=2048;
constexpr int envWidth=256;
vector<uint8_t> prints(printWidth*side*3);
vector<float> srgb(256);

V atlasPixel(int tile,float u,float v) {
    if (tile==4)return {1024+1024*u,1024*v};
    return {u*508+2+(tile%2)*512,v*508+2+(tile/2)*512};
}
V printColor(int tile,float u,float v) {
    auto q=atlasPixel(tile,u,v);
    int x=clamp(int(q.x),0,printWidth-1),y=clamp(int(q.y),0,side-1);
    auto* pixel=&prints[(y*printWidth+x)*3];
    return {srgb[pixel[0]],srgb[pixel[1]],srgb[pixel[2]]};
}
V frame(V n,V local) {
    V x=unit(cross(abs(n.z)<.999f?V(0,0,1):V(0,1,0),n));
    return x*local.x+cross(n,x)*local.y+n*local.z;
}
V polar(float c,float phi) {
    float s=sqrtf(max(0.f,1-c*c));
    return {s*cosf(phi),s*sinf(phi),c};
}
V diffuse(V n,RNG& rng) {
    float u=rng(),a=rng();
    return frame(n,polar(sqrtf(u),tau*a));
}
V reflect(V w,V h) {return h*(2*dot(w,h))-w;}

struct Lamp {V centre,radiance;float width,height;};
constexpr array<Lamp,5> lamps={{
    {{-1.5f,1.8f,1.9f},{8.7f,8.1f,7.44f},2.2f,1.46f},
    {{2.4f,.7f,.9f},{3.48f,4.35f,5.6f},.66f,2.88f},
    {{.47f,2.13f,-2.06f},{5.55f,4.9f,4.2f},3.1f,1.45f},
    {{-2.6f,.19f,-.63f},{6.8f,7.8f,9.f},.24f,3.64f},
    {{.69f,-1.6f,1.9f},{3.2f,2.72f,2.57f},2.75f,.25f}
}};
V ambient(V d) {
    return mix(V(.085f,.078f,.074f),V(.23f,.252f,.287f),d.y*.5f+.5f);
}
struct Dome {V l;float pdf;};
Dome dome(V d) {
    Dome res{ambient(d),0};
    for(auto& a:lamps) {
        V n=unit(a.centre),x=unit(cross(V(0,1),n));
        float c=dot(n,d);
        if(c<=0)continue;
        float t=dot(a.centre,n)/c;
        V p=d*t-a.centre;
        if(abs(dot(p,x))<a.width*.5f && abs(dot(p,cross(n,x)))<a.height*.5f) {
            res.l+=a.radiance;
            res.pdf+=t*t/(c*a.width*a.height*lamps.size());
        }
    }
    return res;
}
V lightSample(RNG& rng) {
    auto& a=lamps[min(int(lamps.size()-1),int(lamps.size()*rng()))];
    V n=unit(a.centre),x=unit(cross(V(0,1),n));
    float u=rng()-.5f,v=rng()-.5f;
    return unit(a.centre+x*(u*a.width)+cross(n,x)*(v*a.height));
}
V halfVector(V n,float alpha,RNG& rng) {
    float a=rng(),u=rng();
    return frame(n,polar(sqrtf((1-u)/(1+(alpha*alpha-1)*u)),tau*a));
}
struct Brdf {V value;float pdf;};
Brdf eval(V n,V o,V i,V base, const Material& m) {
    V h=unit(o+i);
    float nv=max(.001f,dot(n,o)),nl=sat(dot(n,i)),nh=sat(dot(n,h)),hv=max(.0001f,dot(h,o));
    float a2=sq(sq(m.roughness));
    float D=a2/(pi*sq(1+(a2-1)*sq(nh)));
    auto geometry=[&](float c){return c*2/(c+sqrtf(a2+(1-a2)*c*c));};
    V zero=mix(V(sq((m.ior-1)/(m.ior+1))),base,m.metal);
    V F=mix(zero,V(1),powf(1-hv,5));
    V diffusePart=(V(1)-F)*base*((1-m.metal)/pi);
    V spec=F*(D*geometry(nv)*geometry(nl)/max(4*nv*nl,1.e-6f));
    float specWeight=.24f+.52f*m.metal;
    return {(diffusePart+spec)*nl,(1-specWeight)*nl/pi+specWeight*D*nh/(4*hv)};
}
float mis(float a,float b) {return a*a/(a*a+b*b+1.e-14f);}
V path(const BVH& scene,Ray ray,Hit hit,RNG& rng) {
    V value,weight(1);
    for(int depth=0;depth<6;depth++) {
        auto& item=scene.items[hit.index];
        auto& mesh=pieces[item.id].vertices;
        auto& a=mesh[item.face.a];auto& b=mesh[item.face.b];auto& c=mesh[item.face.c];
        auto& m=materials[a.mat];
        V n=unit(a.n+(b.n-a.n)*hit.u+(c.n-a.n)*hit.v);
        if(dot(n,ray.d)>0)n=-n;
        V p=ray.p+ray.d*hit.t+n*.000061f;
        V base=m.base;
        if(m.tile>=0) {
            float u=a.u+(b.u-a.u)*hit.u+(c.u-a.u)*hit.v;
            float v=a.v+(b.v-a.v)*hit.u+(c.v-a.v)*hit.v;
            V colour=printColor(m.tile,u,v);
            base=base*colour;
            // These two captures already contain studio light / screen output.
            // Invert the display curve before applying the renderer's grade.
            if (m.tile==1 || m.tile==3) {
                auto linear=[](float x) {
                    float a=2.51f-2.43f*x,b=.03f-.59f*x;
                    return (sqrtf(b*b+.56f*a*x)-b)/(2*a);
                };
                return value+weight*V(linear(base.x),linear(base.y),linear(base.z));
            }
        }
        if(m.grain>.06f) {
            V local=a.local+(b.local-a.local)*hit.u+(c.local-a.local)*hit.v;
            V grain=textureGrain(2.27f*local.x+local.z*.76f,2.11f*local.y-local.z*.69f);
            n=unit(n+V(grain.x,grain.y,0)*(1.66f*m.grain));
            base=base*(1+grain.z*m.grain*2.63f);
        }
        value+=weight*base*m.emission;
        V l=lightSample(rng);
        if(dot(n,l)>0) {
            auto env=dome(l);
            auto f=eval(n,-ray.d,l,base,m);
            if(env.pdf>0 && scene.trace(Ray(p,l),1000,true).index<0)
                value+=weight*f.value*env.l*(mis(env.pdf,f.pdf)/env.pdf);
        }
        V d=rng()<.24f+.52f*m.metal?reflect(-ray.d,halfVector(n,sq(m.roughness),rng)):diffuse(n,rng);
        if(dot(n,d)<=0)break;
        auto f=eval(n,-ray.d,d,base,m);
        if(f.pdf<1.e-6f)break;
        weight=weight*f.value/f.pdf;
        ray=Ray(p,d);
        hit=scene.trace(ray);
        if(hit.index<0) {
            auto env=dome(d);
            value+=weight*env.l*mis(f.pdf,env.pdf);
            break;
        }
        if(depth>=2) {
            float keep=clamp(largest(weight),.1f,.94f);
            if(rng()>keep)break;
            weight=weight/keep;
        }
    }
    return lo(V(7),value);
}
uint8_t channel(float x) {
    if(!isfinite(x))throw runtime_error("Nonfinite radiance");
    return uint8_t(sat(x)*255+.5f);
}
float aces(float x) {return powf(sat((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f)),1.f/2.2f);}
V graded(V x) {return {aces(x.x),aces(x.y),aces(x.z)};}

void bakeEnvironment(int spp) {
    // Four independent equirectangular convolutions, including the Lambert
    // irradiance in the final strip. Square-root HDR encoding covers [0,9].
    vector<uint8_t> bytes(3*envWidth*envWidth/2*4);
    parallel(envWidth*2,[&](int y){
        int face=y/(envWidth/2);
        float phi=pi*((y%(envWidth/2)+.5f)/(envWidth/2));
        for(int x=0;x<envWidth;x++){
            RNG rng{uint32_t(127+x+y*envWidth)};
            float a=((x+.5f)/envWidth-.5f)*tau;
            V n={sinf(a)*sinf(phi),cosf(phi),cosf(a)*sinf(phi)}, sum;
            float denom=0;
            for(int i=0;i<spp;i++){
                V d=face==3?diffuse(n,rng):reflect(n,halfVector(n,sq(.14f+.32f*face),rng));
                float w=face==3?1.f:sat(dot(d,n));
                sum+=dome(d).l*w;denom+=w;
            }
            int off=(y*envWidth+x)*3;
            for(int c=0;c<3;c++) bytes[off+c]=channel(sqrtf(sum[c]/max(1.f,denom))/3);
        }
    });
    // Average adjacent directions on the rough lobes only. Wrap longitude
    // and clamp latitude separately for each lobe, retaining the thin lights
    // that the polished edges pick up from the sharpest strip.
    for(int pass=0;pass<2;pass++) {
        auto src=bytes;
        constexpr int h=envWidth/2;
        parallel(h*3,[&](int row) {
            int strip=1+row/h, y=row%h;
            for(int x=0;x<envWidth;x++)for(int c=0;c<3;c++) {
                int sum=0,weight=0;
                for(int d=-strip;d<=strip;d++) {
                    int u=pass?x:(x+envWidth+d)%envWidth;
                    int v=strip*h+(pass?clamp(y+d,0,h-1):y);
                    int k=strip+1-abs(d);
                    sum+=k*src[(v*envWidth+u)*3+c];
                    weight+=k;
                }
                bytes[((row+h)*envWidth+x)*3+c]=uint8_t((sum+weight/2)/weight);
            }
        });
    }
    raw("output/objects/studio.rgb",bytes.data(),bytes.size());
}
void bakeAO(const BVH& scene,Piece& p,int spp) {
    parallel(int(p.vertices.size()),[&](int i){
        auto& v=p.vertices[i];RNG rng{uint32_t(i)*87701+91};
        float sum=0;
        for(int j=0;j<spp;j++) {
            float dist=.12f;
            Hit h=scene.trace(Ray(v.p+v.n*.00012f,diffuse(v.n,rng)),dist);
            sum+=smooth(h.t/dist);
        }
        v.ao=sum/spp;
    });
}
void render(const BVH& scene,string name,int width,float fov,int spp) {
    int height=int(roundf(width/aspect));
    constexpr int tile=16;
    int cols=(width+tile-1)/tile;
    vector<V> samples(width*height);
    vector<uint8_t> alpha(width*height);
    vector<int8_t> owners(width*height,-1);
    parallel(cols*((height+tile-1)/tile),[&](int t){
        for(int y=t/cols*tile;y<min(height,(t/cols+1)*tile);y++)
        for(int x=t%cols*tile;x<min(width,(t%cols+1)*tile);x++) {
            int idx=y*width+x;
            RNG rng{uint32_t(idx)*16777619u+647};
            V sum;
            float weight=0;
            int n=spp;
            for(int i=0;i<n;i++) {
                float dx=rng(),dy=rng();
                V q={((x+dx)/width-.5f)*fov,(height*.5f-y-dy)*fov/width};
                V lens(0,0,eye);
                V objectPoint=q;
                Ray ray(lens,unit(objectPoint-lens));
                auto hit=scene.trace(ray);
                if(hit.index<0) {
                    if(i==3&&owners[idx]<0)n=4;
                } else {
                    auto& face=scene.items[hit.index];
                    owners[idx]=int8_t(face.id);
                    sum+=path(scene,ray,hit,rng);weight+=1;
                }
            }
            samples[idx]=graded(sum/max(weight,.000001f));
            alpha[idx]=channel(weight/n);
        }
    });
    vector<uint8_t> bytes(width*height*4);
    parallel(height,[&](int y){
        for(int x=0;x<width;x++) {
            int idx=y*width+x;
            RNG rng{uint32_t(idx)*658201+8271};
            V v=samples[idx],sum=v;float total=1;
            if(owners[idx]>=0&&x>0&&y>0&&x+1<width&&y+1<height) {
                // Edge-aware reconstruction only within the same material assembly.
                for(int j:{-1,0,1})for(int i:{-1,0,1})if(i||j){
                    int k=idx+width*j+i;
                    if(owners[idx]!=owners[k])continue;
                    V d=samples[k]-v;
                    float w=expf(-dot(d,d)*float(spp>64?175:29))*.47f;
                    sum+=samples[k]*w;total+=w;
                }
            }
            v=sum/total+V((rng()-.5f)*(owners[idx]<0?.023f:.026f));
            for(int i=0;i<3;i++)bytes[4*idx+i]=channel(v[i]);
            bytes[4*idx+3]=alpha[idx];
        }
    });
    raw("output/objects/"+name+".rgba",bytes.data(),bytes.size());
    cerr<<"Rendered "<<name<<" "<<width<<"x"<<height<<"\n";
}
