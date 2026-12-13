#pragma once
// Rangefinder for the travel journal. A focusing helicoid, concentric
// optical coatings, flash reflector and a print feeding over a roller.
void camera(Piece& o) {
    int body=paint("Deep pine hide",0x194343,.55f,0,.23f);
    int alloy=paint("Satin chrome",0xe4e0d5,.35f,.77f,.068f);
    int black=paint("Enamel",0x111821,.36f,.34f,.07f);
    int rubber=paint("Lens grip",0x101317,.54f,0,.105f);
    int brass=paint("Brass",0xe1ad55,.27f,.82f);
    int red=paint("Shutter release",0xf04b25,.28f,.07f);
    int glass=paint("Viewfinder",0x084d61,.1f,.49f,.02f,9);
    int lens=paint("Coated glass",0x151824,.15f,.37f,.02f,10);
    int flash=paint("Flash",0xeee9dc,.21f,.12f,.01f,11,.14f);
    int print=printTile(12,"Cambodia",.82f,.12f);
    int walnut=paint("Journal stripe",0xc26b36,.42f);
    // Cast bottom and top with a radiused vertical grip.
    o.panel(black,{0,.171f,-.116f},{1.043f,.656f,.406f},.066f,10);
    o.panel(alloy,{0,.39f,-.106f},{1.063f,.235f,.422f},.043f,7);
    o.panel(alloy,{0,-.109f,-.106f},{1.065f,.114f,.423f},.036f,7);
    o.panel(black,{0,.107f,-.104f},{1.062f,.368f,.427f},.023f);
    o.panel(body,{0,.106f,-.103f},{1.069f,.344f,.44f},.027f);
    o.panel(black,{-.448f,.102f,.131f},{.151f,.351f,.095f},.041f,8);
    o.panel(body,{-.449f,.103f,.143f},{.142f,.34f,.099f},.038f,8);
    for(int i=0;i<5;i++)o.line(black,{-.495f+i*.022f,-.026f,.193f},{-.495f+i*.022f,.232f,.193f},.003f,7);
    for(int i=0;i<2;i++) {
        float x=i?.34f:-.322f;
        o.panel(black,{x,.397f,.118f},{.268f,.137f,.038f},.023f,5);
        o.panel(steel,{x,.397f,.138f},{.249f,.117f,.009f},.015f);
        o.panel(i?glass:flash,{x,.397f,.146f},{.231f,.099f,.01f},.012f);
        if(!i)for(int j=-12;j<=12;j++)
            o.slab(metal,{x+j*.0088f,.397f,.152f},{.0024f,.092f,.002f});
    }
    for(int i=0;i<3;i++)o.slab(i==0?walnut:i==1?ivory:brass,{.404f,.081f-i*.026f,.12f},{.254f,.023f,.008f});
    for(float x:{-.33f,.342f}){
        size_t first=o.vertices.size();
        float h=x<0?.045f:.067f, r=x<0?.069f:.085f;
        lathe(o,{},black,{{r,0},{r,h*.3f},{.91f*r,h*.4f}});
        lathe(o,{},alloy,{{r,h*.3f},{r,h},{r-.004f,h+.003f},{0,h+.003f}});
        disc(o,{0,0,h+.003f},x<0?red:black,r*.68f,.012f);
        for(int j=0;j<55;j++){
            float a=tau*j/55;
            V c(r*cosf(a),r*sinf(a),h*.63f);
            o.slab(steel,c,{.003f,.003f,h*.54f},a);
        }
        for(unsigned j=unsigned(first);j<o.vertices.size();j++){
            auto& v=o.vertices[j];v.p={x+v.p.x,.502f+v.p.z,-.076f-v.p.y};v.n={v.n.x,v.n.z,-v.n.y};
        }
    }
    // Strap lugs and the release, each in a machined socket.
    for(int sign:{-1,1}) {
        o.slab(metal,{.548f*sign,.345f,-.027f},{.038f,.035f,.051f});
        o.tube(alloy,[&](float t){return V((.57f+.023f*cosf(t*tau))*sign,.339f+.028f*sinf(t*tau),-.027f);},.005f,28,7);
        for(float h:{-.108f,.477f}){
            V c(sign*.48f,h,.107f);
            disc(o,c,steel,.009f,.002f,14);
            o.slab(black,c+V(0,0,.0021f),{.013f,.0021f,.001f},sign*.7f);
        }
    }
    V shutter(.404f,.198f,.117f);
    disc(o,shutter,metal,.055f,.024f);disc(o,shutter+V(0,0,.023f),black,.043f,.007f);
    disc(o,shutter+V(0,0,.029f),red,.035f,.011f);
    V c(0,.166f,.11f);
    lathe(o,c,steel,{{.264f,0},{.264f,.035f},{.249f,.046f},{.21f,.046f}},88);
    lathe(o,c,alloy,{{.25f,.038f},{.25f,.073f},{.243f,.077f},{.215f,.077f}},88);
    lathe(o,c,black,{{.235f,.066f},{.235f,.139f},{.202f,.141f}},88);
    for(int j=0;j<4;j++)lathe(o,c,j==1?brass:steel,{{.236f,.082f+.013f*j},{.236f,.087f+.013f*j}},72);
    auto first=o.vertices.size();
    lathe(o,c,rubber,{{.226f,.055f},{.246f,.073f},{.246f,.151f},{.231f,.159f},{.216f,.159f}},96);
    for(int i=0;i<120;i++){
        float a=tau*i/120;
        o.slab(i%10?black:steel,c+V(.246f*cosf(a),.246f*sinf(a),.112f),{.005f,.006f,.07f},a);
    }
    lathe(o,c,alloy,{{.228f,.151f},{.228f,.167f},{.219f,.172f},{.195f,.172f}},96);
    lathe(o,c,black,{{.216f,.168f},{.216f,.177f},{.21f,.181f},{.153f,.181f},{.148f,.168f}},96);
    for(int i=0;i<60;i++){
        float a=tau*i/60;
        o.slab(i==15?red:i%5?steel:ivory,c+V(.194f*cosf(a),.194f*sinf(a),.1811f),{i%5?.009f:.021f,.0034f,.0004f},a);
    }
    lathe(o,c,brass,{{.156f,.177f},{.156f,.182f},{.152f,.182f}},88);
    for(int i=0;i<5;i++) {
        float r=.154f-i*.006f,z=.177f-i*.004f;
        lathe(o,c,i%2?black:steel,{{r,z},{r-.006f,z},{r-.006f,z-.004f}},80);
    }
    o.grid(lens,88,15,[&](float u,float v){
        return c+V(.126f*v*cosf(tau*u),.126f*v*sinf(tau*u),.154f+.025f*(1-v*v));
    });
    part(o,first,1);
    o.panel(black,{0,-.117f,.113f},{.701f,.064f,.044f},.016f);
    o.panel(steel,{0,-.117f,.135f},{.636f,.035f,.012f},.009f);
    o.slab(black,{0,-.117f,.142f},{.609f,.021f,.004f});
    // A sheet bending forwards as it leaves the transport.
    first=o.vertices.size();
    auto sheet=[](float u,float v) {
        float t=1-v;
        return V(.401f*(u-.5f),-.116f-.45f*t*t-.03f*t,.147f+.312f*t-.057f*t*t+.008f*sq(2*u-1)*t);
    };
    o.grid(print,20,34,sheet);
    part(o,first,2);
}
