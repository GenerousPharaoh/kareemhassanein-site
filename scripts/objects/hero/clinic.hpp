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
    auto y=[](float px,float py,bool side) {
        float u=side?(px-1096)/262.f:px/1096.f;
        float sill=side?794-54*u:773+21*u;
        float h=side?596-193*u:440+156*u;
        return ground+.722f*(sill-py)/h;
    };
    // Front plane followed by the right-hand return. Coordinates in pixels
    // keep the reveal of each of the two entrances registered to its arch.
    auto mount=[&](int m,bool side,float a,float b,float ta,float tb,float ba,float bb,float depth,int w=4,int h=3) {
        Mark first=o.vertices.size();
        auto pt=[&](float u,float v) {
            float px=a+(b-a)*u,top=ta+(tb-ta)*u,bottom=ba+(bb-ba)*u;
            float py=bottom+(top-bottom)*v;
            return V(side?.709f+depth:x(px),y(px,py,side),side?z(px):.30f+depth);
        };
        o.grid(m,w,h,pt);
        for(size_t i=first;i<o.vertices.size();i++) {
            auto& q=o.vertices[i];
            float u=q.u,v=q.v;
            q.u=(a+(b-a)*u)/1383;
            q.v=((ta+(tb-ta)*u)*(1-v)+(ba+(bb-ba)*u)*v)/885;
        }
        if(depth>.018f){
            V r=side?V(-depth,0):V(0,0,-depth);
            V l=pt(0,0),a1=pt(0,1),b1=pt(1,1),right=pt(1,0);
            o.patch(l,l+r,a1+r,a1,stone);
            o.patch(b1,b1+r,right+r,right,stone);
            o.patch(a1,a1+r,b1+r,b1,coping);
            o.patch(right,right+r,l+r,l,grout);
        }
    };
    // Continuous walls and raised roof parapets.
    o.slab(roof,{-.03f,-.047f,-.039f},{1.47f,.556f,.666f});
    o.slab(stone,{-.759f,-.049f,-.039f},{.02f,.551f,.675f});
    mount(brick,false,1,1096,425,293,772,794,0,42,20);
    mount(brick,true,1096,1355,282,394,794,741,0,24,18);
    for(float h:{.225f,.239f})
        o.slab(h>.23f?flashing:grout,{-.025f,h,-.036f},{1.5f,.015f,.7f});
    o.slab(roof,{-.025f,.249f,-.036f},{1.473f,.009f,.674f});
    for(int i=0;i<11;i++)o.slab(steel,{i*.134f-.7f,.255f,-.035f},{.003f,.003f,.67f});
    // Window bays. The glass sits inside the metal stops.
    auto window=[&](float left,float right,float top,float bottom,bool side=false) {
        mount(glazing,side,left,right,top,top-2,bottom,bottom,.004f);
        for(float u:{left,right}) {
            float v=y(u,top,side),w=y(u,bottom,side);
            o.slab(flashing,{side?.717f:x(u),.5f*(v+w),side?z(u):.308f},{.007f,v-w+.01f,.008f});
        }
    };
    window(45,111,593,745);
    window(404,449,569,746);
    window(560,657,562,746);
    window(1132,1169,539,741,true);
    window(1236,1250,560,724,true);
    window(1298,1311,572,714,true);
    for(float a:{110.f,308.f,483.f,688.f,1001.f}) {
        float b=a==1001?1095:a==483?520:a+(a==688?65:45);
        float top=533-.074f*a,bottom=773+.019f*a;
        float depth=a>600?.062f:a==483?.018f:.046f;
        mount(brick,false,a,b,top,top-3,bottom,bottom+1,depth,4,17);
        o.slab(coping,{.5f*(x(a)+x(b)),ground+.047f,.306f+depth},{x(b)-x(a)+.014f,.009f,.029f});
    }
    // Two doors, one under the arched transom. The top of the brickwork
    // stays visible between the arch and the projecting stone lintel.
    for(int main:{0,1}){
        float a=main?803:202,b=main?956:295;
        float mid=.5f*(x(a)+x(b)),top=main?-.094f:-.1f;
        mount(glazing,false,a,b,main?544:584,main?542:582,main?790:779,main?790:779,.009f,8,10);
        if(main) {
            o.tube(flashing,[&](float t){
                float u=t*2-1;
                return V(mid+u*(x(b)-mid),-.022f+.029f*(1-u*u),.315f);
            },.004f,24);
        }
        for(float p:{x(a),mid,x(b)})
            o.slab(flashing,{p,(ground+top)*.5f,.316f},{.009f,top-ground,.009f});
        o.slab(flashing,{mid,top,.316f},{x(b)-x(a),.013f,.01f});
        for(float side:{-1.f,1.f}){
            float p=mid+side*.01f;
            o.line(steel,{p,-.235f,.324f},{p,-.188f,.324f},.0025f,8);
        }
    }
    mount(brick,false,686,1095,271,207,474,446,.063f,18,9);
    mount(brick,true,1096,1227,208,297,446,481,.062f,10,9);
    mount(brick,true,1096,1132,446,457,793,787,.062f,4,12);
    mount(brick,true,1201,1227,478,482,772,764,.062f,4,12);
    mount(brick,true,1261,1348,345,386,498,517,.033f,6,6);
    mount(brick,true,1263,1287,498,504,755,750,.033f,4,9);
    mount(brick,true,1331,1350,517,524,746,740,.033f,4,9);
    float a=x(686),b=x(1095),c=(a+b)*.5f,back=z(1227);
    o.slab(roof,{c,.304f,(back+.35f)*.5f},{b-a-.011f,.126f,.35f-back});
    o.slab(flashing,{c,.38f,(back+.36f)*.5f},{b-a+.021f,.024f,.383f-back});
    o.slab(roof,{c,.393f,(back+.36f)*.5f},{b-a-.015f,.004f,.35f-back});
    o.slab(coping,{c,.088f,.332f},{b-a+.021f,.011f,.082f});
    // Low curved cornice on the neighbouring bay.
    auto arc=[&](float u){return V(x(111+240*u),.354f-.026f*sq(2*u-1),.35f);};
    for(int i=0;i<16;i++) {
        float u=i/16.f,v=u+.0625f;
        auto py=[](float t){return 347-12*(1-sq(2*t-1))-12*t;};
        mount(brick,false,111+240*u,111+240*v,py(u),py(v),526-19*u,526-19*v,.047f,1,7);
        auto p=arc(u),q=arc(v);
        V r(0,0,-.193f),down(0,-.088f);
        o.patch(p,q,q+r,p+r,roof);
        o.patch(p+down,p,p+r,p+r+down,stone);
        o.patch(q,q+down,q+r+down,q+r,stone);
        o.patch(p-V(0,.023f),q-V(0,.023f),q,p,flashing);
    }
    // Use the current artwork, registered over the former sign.
    float sx=x(857),sy=y(853,305,false);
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
        o.slab(paving,{.778f,ground-.003f,-.321f+.112f*i},{.124f,.012f,.11f});
}
