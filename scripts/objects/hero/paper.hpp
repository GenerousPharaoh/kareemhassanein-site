#pragma once
// A bound, scored version of Folio's vermilion open-page symbol. Each
// signature has its own hinge along the spine and a rolled free corner.
void paper(Piece& o) {
    int ox=paint("Dyed edge",0x8e1f13,.65f);
    int cover=paint("Vermilion",0xbb3018,.49f,0,.12f);
    int orange=paint("Turn-in",0xdb441f,.51f,0,.069f);
    int blue=paint("Index",0x143a64,.53f,0,.13f);
    int seam=paint("Flax",0xffb892,.7f);
    int foil=paint("Embossed mark",0xffcb87,.37f,.68f);
    int paperEdge=paint("Gilt edge",0xf9e4b3,.54f,.4f);
    int match=printTile(3,"Folio demo",.67f,.06f);
    int brass=paint("Brass",0xd5a55a,.27f,.87f);
    auto left=[](float u,float v) {
        return V(-.55f*(1-u),-.392f+.76f*v+.052f*(1-u)*(1+.25f*v),
            .045f+.029f*sinf(u*pi)+.021f*(1-u)*v*v);
    };
    auto start=o.vertices.size();
    o.grid(cover,32,28,left,false);
    o.grid(ox,32,16,[&](float u,float v){return left(u,v)-V(0,0,.027f);},true);
    for(float s:{0.f,1.f}) {
        auto along=[&](float t){return left(t,s)-V(0,0,.013f);};
        o.tube(ox,along,.014f,30,9);
        o.tube(orange,[&](float t){return left(t,s)+V(0,0,.0008f);},.0035f,26,6);
        o.tube(ox,[&](float t){return left(s,t)-V(0,0,.013f);},.014f,20,9);
        for(int i=0;i<36;i++) {
            float t=i/36.f;
            o.line(seam,left(.036f+t*.92f,.035f+.93f*s)+V(0,0,.002f),
                left(.052f+t*.92f,.035f+.93f*s)+V(0,0,.002f),.00165f);
            o.line(seam,left(.044f+.912f*s,.034f+t*.92f)+V(0,0,.002f),
                left(.044f+.912f*s,.05f+t*.92f)+V(0,0,.002f),.00165f);
        }
    }
    // Raised three-leaf emblem following the actual Folio mark.
    auto crest=[&](float x,float y,float z) {
        return left(.526f+.6f*(x-.5f),.599f-.428f*(y-.5f))+V(0,0,z);
    };
    o.grid(foil,16,14,[&](float u,float v){
        return crest(.442f+(u-1)*(.224f+.042f*v),.851f-.117f*(1-u)-.404f*v-.028f*(1-u)*v,
            .01f+.031f*u-.007f*v);
    });
    o.grid(foil,16,14,[&](float u,float v){
        return crest(.442f+u*(.21f+.029f*v),.851f-.111f*u-v*(.25f+.051f*u),.042f-.036f*u);
    });
    for(int k=0;k<2;k++)o.grid(k==0?paperEdge:foil,20,15,[&](float u,float v){
        float t=u*(.271f+.089f*k)+.027f*v;
        float y=(k==0?.85f-.291f*v:.684f-.25f*v)-(.251f+.037f*k)*sqrtf(.003f+u);
        return crest(.442f+t,y,.046f+.007f*k+.018f*sinf(pi*u)-.01f*u);
    });
    // Inside diagonal pocket with two press studs and a piped rim.
    auto pocket=[&](float u,float v) {
        return left(.988f*u,v*(.302f-.105f*u))+V(0,0,.008f+.027f*v*(.4f+sinf(pi*u)));
    };
    o.grid(orange,28,10,pocket);
    o.tube(ox,[&](float t){return pocket(t,1);},.0042f,30,7);
    for(float u:{.088f,.91f})disc(o,pocket(u,.32f),brass,.016f,.006f);
    part(o,start,1);
    // Behind the listing, the backing, dividers and page block are
    // deliberately offset so the coloured paper edges remain visible.
    for(int i=0;i<10;i++){
        start=o.vertices.size();
        int material=i==0?ox:i==1?orange:i==2?blue:i==9?match:i%2?pearl:ivory;
        auto leaf=[&](float u,float v){
            float index=i*.0029f;
            float lift=(i==1?.057f:i==0?-.025f:i==2?.034f:0.f);
            float curl=smooth((u+v-1.5f)*2);
            return V((.554f-index+(i==1?.038f:0.f))*u,
                -.397f+.76f*v+.044f*u+(lift+.002f*i)*smooth(u)+.0026f*i,
                -.015f+index*2.65f+.023f*sinf(pi*u)+(.036f+lift*.4f)*curl+.007f*v*u);
        };
        o.grid(material,26,20,leaf);
        float w=i==0?.011f:.0017f;
        o.tube(i<3?material:pearl,[&](float t){return leaf(1,t);},w,22);
        for(float v:{0.f,1.f})o.tube(i==9?pearl:material,[&](float t){return leaf(t,v);},w,20);
        if(i==2) for(int k=0;k<3;k++)
            o.panel(k==0?orange:k==1?blue:cover,leaf(.998f,.7f-k*.152f)-V(0,0,.003f),
                {.081f,.094f,.008f},.012f,4);
        part(o,start,i<3?2+i:i<6?5:6);
    }
    o.tube(ox,[&](float t){return left(1,t)-V(0,0,.017f);},.022f,24,12);
}
