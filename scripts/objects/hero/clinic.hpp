#pragma once
// Endorphins' stone entrance, recessed brick arch, transom and paired doors.
// A cutaway with individual masonry courses, reveals and stepped coping.
void clinic(Piece& o) {
    int limestone=paint("Limestone",0xdbcbad,.84f,0,.055f);
    int mortar=paint("Mortar",0x534d48,.88f);
    int wall=paint("Recess",0x69483b,.81f);
    int stone=paint("Split face",0x786f64,.83f,0,.05f,5);
    for(int c:{0x96877a,0x766e68,0xa0978c,0x897664,0x7f776b})
        paint("Ashlar",c,.79f,0,.06f,5);
    int frame=paint("Satin aluminium",0xc8c6b6,.31f,.57f);
    int graphite=paint("Glazing stops",0x212931,.36f,.34f);
    int pane=paint("Sky glass",0x2b5157,.19f,.43f,.02f,6);
    int sign=printTile(7,"Endorphins Health",.37f,.21f);
    int medallion=printTile(8,"Roundel",.33f,.15f);
    int lamp=paint("Warm wall lights",0xffd791,.29f,0,.01f,-1,1.6f);
    int oak=paint("Soffit",0x88684d,.85f);
    RNG r{1337};
    auto base=o.vertices.size();
    o.slab(graphite,{0,-.492f,.005f},{1.047f,.045f,.645f});
    o.slab(limestone,{0,-.462f,.005f},{1.063f,.025f,.655f});
    for(int j=0;j<8;j++)for(int i=0;i<5;i++)
        o.slab(i%3?limestone:ivory,{-.459f+.131f*j,-.448f,-.251f+.129f*i},{.1297f,.009f,.1275f});
    part(o,base,1);
    base=o.vertices.size();
    o.slab(wall,{0,-.103f,-.066f},{.929f,.68f,.451f});
    for(int j=0;j<27;j++)for(int i=0;i<7;i++) {
        float x=(i-3)*.074f+.037f*(j%2);
        float y=-.43f+j*.024f;
        if(y<.082f && abs(x)<.178f)continue;
        o.slab(j%4==i%5?wall:oak,{x,y,.159f},{.072f,.0215f,.008f});
    }
    // Outer arch and radial brick lintel.
    auto arch=[](float t){return V(.19f*t,.039f+.084f*(1-t*t),.173f);};
    for(int i=-12;i<12;i++){
        float t=(i+.5f)/12;
        o.slab(i%3?wall:oak,arch(t)+V(t*.016f,.02f,-.005f),{.016f,.04f,.014f},-.64f*t);
    }
    o.grid(pane,32,7,[&](float u,float v){auto q=arch(2*u-1);return V(q.x,.018f+v*(q.y-.018f),.171f);});
    o.tube(frame,[&](float t){return arch(2*t-1);},.009f,42,9);
    for(int side:{-1,1}){
        float s=float(side);
        o.slab(frame,{s*.095f,-.211f,.173f},{.191f,.464f,.023f});
        o.slab(graphite,{s*.095f,-.209f,.184f},{.161f,.43f,.009f});
        face(o,pane,{s*.095f,-.205f,.19f},.15f,.409f,12);
        o.slab(frame,{s*.19f,-.2f,.174f},{.017f,.478f,.02f});
        o.slab(metal,{s*.09f,-.421f,.191f},{.179f,.038f,.005f});
        for(float y:{-.296f,-.159f})o.line(steel,{s*.031f,y,.189f},{s*.031f,y,.212f},.004f,9);
        o.line(metal,{s*.031f,-.302f,.212f},{s*.031f,-.149f,.212f},.005f,10);
    }
    o.slab(frame,{0,.02f,.178f},{.388f,.025f,.024f});
    o.slab(metal,{0,-.438f,.197f},{.402f,.009f,.055f});
    o.slab(lamp,{0,.167f,.182f},{.027f,.012f,.018f});
    part(o,base,2);
    // Random-sized masonry, modelled return blocks catch the side light.
    auto masonry=[&](float x0,float x1,float y0,float y1,float z0,float z1,int rows){
        float h=(y1-y0)/rows;
        o.slab(mortar,{(x1+x0)*.5f,(y1+y0)*.5f,(z1+z0)*.5f},{x1-x0-.02f,y1-y0,z1-z0-.015f});
        for(int row=0;row<rows;row++){
            float y=y0+h*(row+.5f);
            for(float x=x0;x<x1-.0001f;){
                float w=.07f+r()*.131f;
                if(x+w>x1-.05f)w=x1-x;
                o.slab(stone+int(r()*6),{x+w*.5f,y,z1-.008f+r()*.009f},{w-.003f,h-.0032f,.023f});
                x+=w;
            }
            for(int side:{-1,1})for(float z=z0;z<z1-.016f;){
                float d=.092f+r()*.11f;
                if(z+d>z1-.058f)d=z1-z-.016f;
                o.slab(stone+int(r()*6),{side>0?x1-.005f:x0+.005f,y,z+d*.5f},{.015f+r()*.01f,h-.003f,d-.0028f});
                z+=d;
            }
        }
    };
    for(int side:{-1,1}) {
        base=o.vertices.size();
        float x=side*.353f;
        masonry(x-.124f,x+.124f,-.443f,.196f,-.29f,.243f,15);
        o.slab(limestone,{x,-.418f,-.015f},{.26f,.052f,.55f});
        o.slab(steel,{x,-.035f,.257f},{.038f,.076f,.016f});
        o.slab(lamp,{x,-.036f,.267f},{.028f,.063f,.02f});
        for(float y:{-.079f,.008f})o.slab(graphite,{x,y,.269f},{.052f,.026f,.049f});
        part(o,base,side<0?3:4);
    }
    base=o.vertices.size();
    o.slab(limestone,{0,.202f,-.014f},{1,.024f,.572f});
    masonry(-.481f,.481f,.213f,.496f,-.296f,.253f,7);
    o.slab(limestone,{0,.492f,-.014f},{.995f,.029f,.584f});
    o.slab(steel,{0,.514f,-.014f},{1.004f,.016f,.592f});
    o.slab(graphite,{0,.524f,-.014f},{.943f,.012f,.538f});
    for(int i=0;i<11;i++)o.slab(steel,{(i-5)*.087f,.533f,-.014f},{.006f,.007f,.529f});
    part(o,base,5);
    base=o.vertices.size();
    o.panel(steel,{0,.306f,.279f},{.62f,.16f,.019f},.01f,4);
    o.panel(pearl,{0,.306f,.292f},{.618f,.156f,.013f},.01f,4);
    face(o,sign,{0,.306f,.299f},.514f,.15f,10);
    disc(o,{0,.439f,.267f},steel,.047f,.027f,48);
    o.grid(medallion,48,4,[&](float u,float v){return V(.044f*v*cosf(tau*u),.439f+.044f*v*sinf(tau*u),.295f);});
    part(o,base,6);
    // Two planters flank the threshold. Each leaf bends about its midrib.
    int pot=paint("Ceramic",0x24434b,.38f);
    int foliage=paint("Leaf",0x477831,.72f);
    paint("Leaf tip",0x92ad4b,.7f);
    paint("Leaf shadow",0x224936,.67f);
    for(int side:{-1,1}){
        base=o.vertices.size();
        V c(side*.335f,-.442f,.284f);
        o.panel(pot,c+V(0,.05f,0),{.097f,.1f,.084f},.008f,3);
        o.slab(steel,c+V(0,.1f,0),{.102f,.009f,.091f});
        for(int i=0;i<93;i++) {
            float a=i*2.39996f,d=.015f+r()*.06f,ht=.11f+r()*.105f;
            V end=c+V(d*cosf(a),ht-.37f*d,d*sinf(a));
            V root=c+V(0,.095f,0),sideways(-sinf(a),0,cosf(a));
            o.grid(foliage+int(r()*3),2,3,[&](float u,float v){
                return mix(root,end,v)+sideways*((u-.5f)*.031f*sinf(pi*v))+
                    V(0,.024f*sinf(v*pi)-.012f*abs(u-.5f),0);
            });
        }
        part(o,base,7);
    }
}
