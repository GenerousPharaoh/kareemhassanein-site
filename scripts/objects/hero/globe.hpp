// The practice finder and the international coverage map use the same
// 594 x 283 cropped projection. Keep its islands and its city registration.
void globe(Piece& o,const fs::path& source) {
    constexpr float radius=.535f;
    const int sea=paint("Enamel",0x183858,.31f,.32f,.015f,24);
    const int land=paint("Porcelain",0xf0e9d9,.36f,.13f,.017f,25);
    const int wire=paint("Routes",0xffedce,.23f,.69f,.01f,26);
    const int rim=paint("Rings",0xe5c295,.24f,.71f,.02f,27);
    const int pin=paint("Cities",0xc12438,.22f,.22f,.02f,28);
    auto point=[](float x,float y){
        float a=(350*x-170)*pi/180,b=(75-133*y)*pi/180;
        return V(sinf(a)*cosf(b),sinf(b),cosf(a)*cosf(b));
    };
    o.ball(sea,{},V(radius,radius,radius),0,0,112,64);
    // Low domes for the printed dots. Narrow the rim near the poles.
    ifstream dots(source/"land-points.txt");
    float x,y;
    int total=0;
    while(dots>>x>>y){
        V n=point(x/594,y/283);
        V a=unit(cross(V(0,1,0),n)),b=cross(n,a);
        float r=.0063f*min(1.f,1.47f*sqrtf(1-n.y*n.y));
        auto k=o.add(n*(radius+.0038f),n,land);
        for(int j=0;j<7;j++){
            V t=a*cosf(tau*j/7)+b*sinf(tau*j/7);
            o.add(n*(radius-.00045f)+t*r,n+t*.85f,land);
        }
        for(int j=0;j<7;j++)o.tri(k,k+1+j,k+1+(j+1)%7);
        total++;
    }
    if(total!=5506)throw runtime_error("Unexpected coverage map");
    // Office, San Francisco, Los Angeles, Stockholm, Moscow, Rome,
    // Mumbai, Tokyo, Sydney and Auckland. Arcs follow great circles.
    const pair<float,float> cities[]={{27.5f,37.5f},{14.5f,39},{16,42},{52.5f,21.5f},
        {58.5f,25},{51,36},{69,50},{87,40},{90.5f,77},{96.5f,82}};
    const V origin=point(.275f,.375f);
    int index=0;
    for(auto [lon,lat]:cities){
        V n=point(lon*.01f,lat*.01f);
        float r=index?.013f:.0235f;
        auto k=o.vertices.size();
        V a=unit(cross(V(0,1,0),n)),b=cross(n,a);
        o.grid(rim,24,6,[&](float u,float v){
            return n*(radius+.005f+.0036f*sinf(v*tau))+
                (a*cosf(u*tau)+b*sinf(u*tau))*(r+.0036f*cosf(v*tau));
        });
        o.ball(pin,n*(radius+.004f),V(r,r,r),0,0,14,8);
        if(index){
            float arc=acosf(clamp(dot(n,origin),-1.f,1.f));
            o.tube(wire,[&](float t){
                V dir=(origin*sinf((1-t)*arc)+n*sinf(t*arc))/sinf(arc);
                return dir*(radius+.006f+.54f*min(.245f,arc*.12f)*sinf(pi*t));
            },.00235f,72,7);
        }
        part(o,k,index++);
    }
}
