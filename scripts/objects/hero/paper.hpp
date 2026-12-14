#pragma once
// The leather covers pivot independently about the two seams of the spine.
// All coordinates are in the unbound, fully open pose for baking visibility.
void paper(Piece& o) {
    const int red=paint("Calfskin",0xb93620,.59f,0,.164f);
    const int liner=paint("Stamped lining",0xad2c18,.57f,0,.147f,29);
    const int pocket=paint("Pocket",0xc13b22,.63f,0,.125f);
    const int edgeDye=paint("Burnished edge",0x741909,.39f,0,.084f);
    const int seam=paint("Saddle stitch",0xf4a478,.63f);
    const int blue=paint("Dyed card edge",0x103554,.65f);
    const int divider=paint("Divider",0x81a4b2,.7f);
    const int listing=printTile(30,"Juneleaf Goods");
    const int second=printTile(31,"Fern & Kiln");
    const int applications=printTile(32,"Applications");
    const int clip=paint("Polished nickel",0xe1ddce,.31f,.89f);
    // A thin rolled corner with continuous normals, also used for the cut
    // edges of each loose slip. Concentrate samples at the outer edges.
    auto spread=[](float t){return t-.84f*sinf(tau*t)/tau;};
    auto inset=[](float x,float w,float r){
        float d=max(0.f,r-min(x,w-x));
        return r-sqrtf(max(0.f,r*r-d*d));
    };
    auto binding=[](float u,float v){
        return V(.058f*(u-.5f),.786f*(v-.5f),-.004f+.005f*cosf(u*tau));
    };
    o.grid(edgeDye,12,10,binding);
    o.tube(edgeDye,[&](float v){return binding(.5f,v)-V(0,0,.009f);},.025f,8,18);
    for(int side:{-1,1}) {
        Mark first=o.vertices.size();
        auto cover=[&](float u,float v) {
            float x=.543f*u;
            float y=(.786f-2*inset(x,.543f,.027f))*(v-.5f);
            float z=.007f*sinf(pi*u)*(.45f+.55f*sinf(pi*v))+.0035f*smooth(u*13);
            return V((.022f+x)*side,y,z);
        };
        auto panel=[&](float s,float t){return cover(spread(s),spread(t));};
        auto begin=o.vertices.size();
        o.grid(side<0?liner:red,40,34,panel,side>0);
        for(auto i=begin;i<o.vertices.size();i++) {
            auto& v=o.vertices[i];
            v.u=side<0?(v.p.x+.565f)/.543f:spread(v.u);
            v.v=.5f-v.p.y/.786f;
        }
        o.grid(edgeDye,28,15,[&](float s,float t){return panel(s,t)-V(0,0,.019f);},side<0);
        auto perimeter=[&](auto path,int n) {
            o.tube(edgeDye,[&](float t){return path(spread(t))-V(0,0,.0095f);},.010f,42,9);
            o.tube(red,[&](float t){return path(spread(t));},.0035f,42,7);
            for(int i=0;i<n;i++){
                auto stitch=[&](float t){
                    V p=path(.046f+.908f*t);
                    p.x+=((side*.293f)-p.x)*.061f;
                    p.y*=.956f;
                    return p+V(0,0,.0022f);
                };
                o.line(seam,stitch(i/float(n)),stitch((i+.57f)/n),.00125f);
            }
        };
        for(float e:{0.f,1.f}) {
            perimeter([&](float u){return cover(u,e);},28);
            perimeter([&](float v){return cover(e,v);},38);
        }
        part(o,first,side<0?1:2);
    }

    // Local paper coordinates define both the silhouette and print. This
    // keeps the lettering straight below the tab and across the rolled lip.
    auto sheet=[&](int group,int front,int rim,V centre,float w,float h,float angle,float curl) {
        auto first=o.vertices.size();
        auto surface=[&](float u,float v) {
            float x=w*u;
            float cut=front==listing?.066f*smooth((u-.474f)/.088f):0.f;
            float corner=inset(x,w,.012f);
            float y=corner+v*(h-cut-2*corner);
            float z=curl*(sinf(pi*u)*.35f+sq(1-v)*(.42f+sq(u)))+.004f*sinf(pi*v);
            return centre+roll({x-.5f*w,y-.5f*h,z},angle);
        };
        o.grid(front,front==listing?52:32,20,[&](float u,float v){return surface(spread(u),spread(v));});
        for(auto i=first;i<o.vertices.size();i++) {
            auto& v=o.vertices[i];
            V local=roll(v.p-centre,-angle);
            v.u=.5f+local.x/w;
            v.v=(.5f-local.y/h)*(front==second?1.204f:1.f);
        }
        for(float e:{0.f,1.f}) {
            o.tube(rim,[&](float t){return surface(spread(t),e)-V(0,0,.0016f);},.0019f,48);
            o.tube(rim,[&](float t){return surface(e,t)-V(0,0,.0016f);},.0019f,16);
        }
        part(o,first,group);
    };
    // A small insert in the left pocket. The unprinted stock continues
    // behind the diagonal seam so the lining casts a real shadow onto it.
    sheet(1,blue,blue,{-.304f,-.112f,.017f},.436f,.36f,-.068f,.002f);
    sheet(5,applications,pearl,{-.308f,-.126f,.027f},.428f,.31f,.035f,.002f);

    // Two jobs on separate leaves, with the same tab as the app. A narrow
    // margin of the supporting paper stays visible all the way around.
    sheet(2,divider,blue,{.294f,.018f,.014f},.482f,.68f,.024f,.001f);
    sheet(2,pearl,ivory,{.293f,.019f,.021f},.482f,.692f,-.018f,.002f);
    sheet(2,ivory,ivory,{.296f,.019f,.027f},.48f,.69f,.002f,.002f);
    sheet(3,second,pearl,{.295f,-.153f,.033f},.466f,.354f,-.008f,.003f);
    sheet(4,listing,blue,{.293f,.179f,.045f},.474f,.36f,.01f,.005f);

    auto sleeve=[&](int side) {
        auto first=o.vertices.size();
        auto lip=[&](float u,float v){
            float x=(.035f+.522f*u)*side;
            float top=side<0?-.211f+.074f*smooth(u):-.308f+.04f*smooth(u);
            float y=-.386f+(top+.386f)*v;
            float edge=smooth(u*20)*smooth((1-u)*20);
            float z=(side<0?.035f:.04f)*edge*smooth((y+.386f)*19);
            return V(x,y,.008f+z+.004f*sinf(pi*u)*v);
        };
        o.grid(pocket,60,18,lip,side>0);
        o.tube(edgeDye,[&](float t){return lip(t,1);},.0056f,48,8);
        o.tube(red,[&](float t){return lip(t,1)+V(0,0,.004f);},.0042f,48,8);
        for(int i=0;i<28;i++){
            for(float v:{0.f,1.f}) {
                auto P=[&](float t){
                    float u=.047f+.91f*t;
                    float fraction=(v==1.f?-.014f:.012f)/(lip(u,1).y+.386f);
                    return lip(u,v+fraction)+V(0,0,.002f);
                };
                o.line(seam,P(i/28.f),P((i+.58f)/28),.00128f);
            }
        }
        part(o,first,side<0?1:2);
    };
    sleeve(-1);sleeve(1);
    // A continuous wire winds from the back of the packet over the top,
    // presses down on the index and returns underneath.
    auto before=o.vertices.size();
    auto wire=[&](float x,float y,float z){return V(.451f+x*.93f+.12f*(y-.36f),.36f+.81f*(y-.36f),z);};
    auto bend=[&](float radius,float y,float a,float b,float z,float rise) {
        o.tube(clip,[&](float s){
            float t=a+s*(b-a);
            return wire((.022f-radius)+radius*cosf(t),y+radius*sinf(t),z+rise*smooth(s));
        },.0038f,20,9);
    };
    auto length=[&](float x,float a,float b,float z){o.line(clip,wire(x,a,z),wire(x,b,z),.0038f,9);};
    length(.022f,.29f,.360f,.017f);
    bend(.022f,.36f,0,pi,.017f,.037f);
    length(-.022f,.36f,.256f,.054f);
    bend(.022f,.256f,pi,tau,.054f,0);
    length(.022f,.256f,.348f,.054f);
    bend(.014f,.348f,0,pi,.054f,0);
    length(-.006f,.348f,.279f,.054f);
    o.ball(clip,wire(-.006f,.279f,.054f),V(.0038f),0,0,8,6);
    part(o,before,2);
}
