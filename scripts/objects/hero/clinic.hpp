#pragma once
// Palladium Way. Each bay is surveyed on the clinic's exterior photo.
// The lintels, returns, sign and glass have separate depths. Correct the
// two vanishing lines before mapping the front and side of the building.
void clinic(Piece& o) {
    constexpr float ground=-.326f;
    int stone=paint("Stone returns",0x978875,.84f,0,.052f,5);
    int flashing=paint("Aluminium",0xbcc1be,.4f,.29f);
    int coping=paint("Pale coping",0xd0c3ad,.84f);
    int paving=paint("Cast concrete",0xd8c9b7,.82f);
    int grout=paint("Joints",0x675e56,.69f);
    int roof=paint("Roof",0x4f5153,.87f);
    int brick=printTile(13,"Brick and split-face block");
    int glazing=printTile(14,"Daylight glazing",.2f);
    int sign=printTile(7,"Endorphins Health",.36f);
    int mark=printTile(8,"Roundel",.37f);
    auto x=[](float px) {
        float u=px/1096.f;
        return -.77f+1.54f*u*1.357f/(1+.357f*u);
    };
    auto z=[](float px) {
        float u=(px-1096)/262.f;
        return .363f-.738f*u/(1.43f-.43f*u);
    };
    auto height=[](float px,float py,float a,float b,float ta,float tb,float ba,float bb,float lo,float hi) {
        float u=(px-a)/(b-a),sill=ba+(bb-ba)*u;
        return lo+(hi-lo)*(sill-py)/(sill-(ta+(tb-ta)*u));
    };
    // Inset the brick wall behind the piers. At the exterior corner the
    // two projecting faces meet on one shared edge, with no end caps there.
    constexpr float front=.30f, east=.734f, corner=.77f, nose=.363f;
    constexpr float belt=.083f, deck=.226f, crown=.367f;
    auto wall=[&](int m,bool side,float plane,float a,float b,float ta,float tb,
                  float ba,float bb,float low,float high,int w=6,int h=6) {
        Mark first=o.vertices.size();
        o.grid(m,w,h,[&](float u,float v){
            float px=a+(b-a)*u,py=low+(high-low)*v;
            return side?V(plane,py,z(px)):V(x(px),py,plane);
        });
        for(size_t i=first;i<o.vertices.size();i++){
            auto& q=o.vertices[i];
            float t=ta+(tb-ta)*q.u,d=ba+(bb-ba)*q.u;
            q.v=(t+(d-t)*q.v)/885;
            // Leave the sky and trees out of the far edge of the photograph.
            float edge=side?min(b,1343.f):b;
            q.u=(a+(edge-a)*q.u)/1383;
        }
    };
    auto box=[&](int m,float l,float r,float lo,float hi,float rear,float face) {
        o.slab(m,{(l+r)*.5f,(lo+hi)*.5f,(rear+face)*.5f},{r-l,hi-lo,face-rear});
    };
    // Recessed shopfronts and the low roof. Its trim ends inside the
    // taller bays so no metal projects through the masonry.
    box(roof,-.766f,.732f,ground,.219f,-.373f,.297f);
    box(stone,-.77f,-.763f,ground,deck,-.375f,front);
    wall(brick,false,front,1,1040,442,307,533,454,belt,deck,42,7);
    wall(brick,false,front,1,1040,544,464,773,793,ground,belt,42,15);
    wall(brick,true,east,1122,1358,361,442,789,740,ground,deck,20,18);
    box(grout,-.776f,.741f,.211f,.223f,-.382f,.31f);
    box(flashing,-.781f,.745f,.222f,.241f,-.386f,.314f);
    box(roof,-.765f,.733f,.24f,.244f,-.372f,.298f);
    for(int i=0;i<11;i++)o.slab(steel,{i*.134f-.7f,.244f,-.035f},{.003f,.003f,.655f});

    // Make the reveals only at exposed ends. The strip follows the
    // stone courses on the adjacent face, including the right return.
    auto reveal=[&](float px,float lo,float hi,float back,float outer,bool right) {
        V p(x(px),lo,back),q(x(px),lo,outer),up(0,hi-lo);
        if(right)swap(p,q);
        o.patch(p,q,q+up,p+up,stone);
    };
    auto pier=[&](float a,float b,float ta,float tb,float height,float depth,bool end=true) {
        wall(brick,false,depth,a,b,ta,tb,773+a*.019f,773+b*.019f,ground,height,5,14);
        reveal(a,ground,height,front,depth,false);
        if(end) reveal(b,ground,height,front,depth,true);
        box(coping,x(a)-.005f,x(b)+.005f,ground+.042f,ground+.052f,front+.001f,depth+.008f);
    };
    pier(112,152,528,525,.074f,.347f);
    pier(308,351,514,510,.074f,.347f);
    pier(481,519,501,499,belt,.318f);
    pier(686,744,478,473,belt,nose);
    pier(993,1096,453,447,belt,nose,false);

    // Horizontal stone courses across the recesses.
    box(coping,-.767f,x(113),.071f,.079f,front-.002f,.315f);
    box(coping,x(350),x(687),.073f,.082f,front-.002f,.321f);
    box(coping,x(110),x(353),.068f,.078f,.299f,.355f);
    box(coping,x(475),x(525),-.012f,-.003f,.299f,.326f);

    // The signed bay wraps round the corner. A solid soffit spans both
    // entrances, with a continuous drip edge and a recessed flat roof.
    const float left=x(683),rear=z(1227);
    wall(brick,false,nose,683,1096,285,230,475,446,belt,crown,24,11);
    wall(brick,true,corner,1096,1227,233,314,446,489,belt,crown,12,11);
    reveal(683,belt,crown,.149f,nose,false);
    box(stone,left+.001f,corner-.002f,.087f,crown,rear,.358f);
    box(coping,left-.008f,corner+.008f,.076f,.087f,rear-.006f,nose+.009f);
    auto cap=[&](float l,float r,float back,float outer,float high) {
        box(grout,l-.005f,r+.005f,high-.004f,high+.006f,back-.005f,outer+.005f);
        box(flashing,l-.011f,r+.011f,high+.006f,high+.025f,back-.011f,outer+.011f);
        box(roof,l+.008f,r-.008f,high+.024f,high+.028f,back+.008f,outer-.008f);
    };
    cap(left,corner,rear,nose,crown);
    auto sidePier=[&](float a,float b,float ta,float tb,float height,float plane) {
        wall(brick,true,plane,a,b,ta,tb,794-(a-1096)*.206f,794-(b-1096)*.206f,
             ground,height,4,12);
        box(stone,east-.003f,plane-.001f,ground,height,z(b),z(a)-.002f);
        if(a>1096){
            V p(east,ground,z(a)),width(plane-east,0),up(0,height-ground);
            o.patch(p,p+width,p+width+up,p+up,brick,1004.f/1383,463.f/885,1039.f/1383,791.f/885);
        }
        if(a>1096)box(coping,east+.002f,plane+.006f,ground+.042f,ground+.052f,z(b)-.003f,z(a)+.003f);
    };
    sidePier(1096,1126,446,456,belt,corner);
    sidePier(1202,1227,481,488,belt,corner);
    // A lower, closed parapet on the far bay, including the short
    // return visible from the front and a cap that follows the wall.
    const float tail=.756f, tailTop=.303f, tailBack=z(1358), tailFront=z(1275);
    wall(brick,true,tail,1275,1358,358,401,509,529,belt,tailTop,9,10);
    box(stone,.643f,tail-.001f,.086f,tailTop,tailBack,tailFront-.001f);
    V post(.643f,belt,tailFront),across(tail-.643f,0),rise(0,tailTop-belt);
    o.patch(post,post+across,post+across+rise,post+rise,brick,962.f/1383,263.f/885,1053.f/1383,438.f/885);
    box(coping,.645f,tail+.006f,.077f,.087f,tailBack-.003f,tailFront+.004f);
    cap(.641f,tail,tailBack,tailFront,tailTop);
    sidePier(1275,1293,509,513,belt,tail);
    sidePier(1333,1358,523,528,belt,tail);

    // Continuous curved transom. Sample the photo and every strip of
    // its roof at the same points. Only the two ends need side walls.
    auto arch=[](float u){return .317f+.023f*(1-sq(2*u-1));};
    auto arc=[&](float u,float height,float depth){return V(x(111+240*u),arch(u)+height,depth);};
    constexpr int steps=24;
    Mark start=o.vertices.size();
    o.grid(brick,steps,12,[&](float u,float v){
        return V(x(111+240*u),.074f+v*(arch(u)-.074f),.347f);
    });
    for(size_t i=start;i<o.vertices.size();i++){
        auto& q=o.vertices[i];
        float u=q.u,t=382-38*u-14*(1-sq(2*u-1)),b=522-18*u;
        q.v=(t+(b-t)*q.v)/885;
        q.u=(111+240*u)/1383;
    }
    for(int i=0;i<steps;i++) {
        float u=float(i)/steps,v=float(i+1)/steps;
        V p=arc(u,0,.347f),q=arc(v,0,.347f),r(0,0,-.186f),lip(0,.021f,.007f);
        V floorP(p.x,.074f,p.z),floorQ(q.x,.074f,q.z);
        o.patch(p,q,q+lip,p+lip,flashing);
        o.patch(p+lip,q+lip,q+lip+r,p+lip+r,roof);
        o.patch(floorQ+r,floorP+r,p+r,q+r,stone);
        o.patch(p+r,p+lip+r,q+lip+r,q+r,grout);
        if(i==0) {
            o.patch(floorP,p,p+r,floorP+r,stone);
            o.patch(p,p+lip,p+lip+r,p+r,flashing);
        }
        if(i==steps-1) {
            o.patch(floorQ+r,q+r,q,floorQ,stone);
            o.patch(q+r,q+lip+r,q+lip,q,flashing);
        }
    }
    // Keep the arched transom outside the rectangular glass. Its frame,
    // texture and reflection share a curve, even when the camera turns.
    auto pane=[&](float a,float b,float ta,float tb,float ba,float bb,bool side=false,bool archTop=false){
        const float plane=(side?east:front)+.004f;
        auto level=[&](float px,float py){
            return side?height(px,py,1122,1358,361,442,789,740,ground,deck):
                        height(px,py,1,1040,544,464,773,793,ground,belt);
        };
        float lo=(level(a,ba)+level(b,bb))*.5f,hi=(level(a,ta)+level(b,tb))*.5f+.003f;
        auto point=[&](float u,float v) {
            float px=a+(b-a)*u;
            float t=hi+(archTop?.021f*(1-sq(2*u-1)):0);
            float h=lo+(t-lo)*v;
            return side?V(plane,h,z(px)):V(x(px),h,plane);
        };
        Mark first=o.vertices.size();
        o.grid(glazing,archTop?20:6,10,point);
        for(size_t i=first;i<o.vertices.size();i++){
            auto& q=o.vertices[i];
            float top=ta+(tb-ta)*q.u-(archTop?19*(1-sq(2*q.u-1)):0);
            q.v=(top+(ba+(bb-ba)*q.u-top)*q.v)/885;
            q.u=(a+(b-a)*q.u)/1383;
        }
        for(float u:{0.f,1.f})o.slab(flashing,point(u,.5f),{.006f,hi-lo+.002f,.007f});
        if(archTop)o.tube(flashing,[&](float u){return point(u,1)+V(0,0,.002f);},.003f,20);
    };
    pane(46,109,595,592,745,745);
    pane(405,447,573,570,747,747);
    pane(562,659,564,559,747,747);
    pane(1129,1167,540,540,738,734,true);
    pane(1232,1249,558,563,727,724,true);
    pane(1298,1311,572,578,715,714,true);
    for(int main:{0,1}){
        float a=main?804:199,b=main?957:296;
        float mid=(x(a)+x(b))*.5f,top=main?-.091f:-.096f;
        pane(a,b,main?548:584,main?541:582,main?790:779,main?790:779,false,main);
        box(flashing,mid-.004f,mid+.004f,ground,top,.303f,.313f);
        box(flashing,x(a)-.004f,x(b)+.004f,top-.005f,top+.005f,.303f,.315f);
        for(float dir:{-1.f,1.f}){
            float p=mid+dir*.009f;
            o.line(steel,{p,-.235f,.317f},{p,-.189f,.317f},.0024f,8);
        }
    }
    // Use the current artwork, registered over the former sign.
    float sx=x(857),sy=height(853,305,683,1096,285,230,475,446,belt,crown);
    o.panel(grout,{sx,.174f,.375f},{.335f,.123f,.027f},.008f);
    o.panel(pearl,{sx,.174f,.392f},{.336f,.122f,.014f},.007f);
    face(o,sign,{sx,.174f,.4f},.31f,.091f,6);
    disc(o,{sx,sy+.002f,.365f},grout,.039f,.017f);
    o.grid(mark,40,3,[&](float u,float v){
        return V(sx+v*.036f*cosf(tau*u),sy+.002f+v*.036f*sinf(tau*u),.383f);
    });
    // Sidewalk wraps around the corner.
    o.slab(grout,{.031f,ground-.018f,.04f},{1.62f,.031f,.837f});
    for(int i=0;i<12;i++)
        o.slab(paving,{-.711f+.135f*i,ground-.003f,.378f},{.1336f,.012f,.164f});
    for(int i=0;i<6;i++)
        o.slab(paving,{.778f,ground-.003f,-.3225f+.112f*i},{.124f,.012f,.108f});
}
