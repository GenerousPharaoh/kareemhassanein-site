#pragma once
#include "scene.hpp"

// Periodic, embossed leather. A broad cellular grain is cut by a torn
// micro-grain. Signed slopes and pore depth are shared by the two renderers.
constexpr int grainSize=384;
vector<uint8_t> leather(grainSize*grainSize*3);
int loop(int x,int period) {return ((x%period)+period)%period;}
float grainSeed(int x,int y,int period,int seed) {
    uint32_t s=uint32_t(loop(x,period))*0x68bc21ebu + uint32_t(loop(y,period))*0x02e5be93u + uint32_t(seed);
    s^=s>>16;s*=0x7feb352du;s^=s>>15;s*=0x846ca68bu;s^=s>>16;
    return float(s>>8)/16777216.f;
}
float cell(float u,float v,int frequency) {
    float px=u*frequency,py=v*frequency;
    int x=int(floorf(px)),y=int(floorf(py));
    float first=10,second=10;
    for(int i=x-1;i<=x+1;i++)for(int j=y-1;j<=y+1;j++) {
        float d=sq(px-i-.085f-.83f*grainSeed(i,j,frequency,7849))+
                sq(py-j-.094f-.81f*grainSeed(i,j,frequency,1561));
        if(d<first){second=first;first=d;}else second=min(second,d);
    }
    return powf(sat(1.7f*(sqrtf(second)-sqrtf(first))),.54f);
}
int grainIndex(int x,int y){return loop(y,grainSize)*grainSize+loop(x,grainSize);}
void emboss() {
    vector<float> height(grainSize*grainSize);
    parallel(grainSize,[&](int y) {
        for(int x=0;x<grainSize;x++) {
            float u=float(x)/grainSize,v=float(y)/grainSize;
            u+=.002f*sinf(8*tau*v)+.00081f*cosf(29*tau*u+11*tau*v);
            v+=.0027f*cosf(9*tau*u+12*tau*v)+.00089f*cosf(44*tau*u+18*tau*v);
            height[grainIndex(x,y)]=.67f*cell(u,v,46)+.21f*cell(u,v,105)+
                .057f*grainSeed(x,y,grainSize,237)+.061f*cell(u,v,12);
        }
    });
    for(int y=0;y<grainSize;y++)for(int x=0;x<grainSize;x++) {
        int i=3*grainIndex(x,y);
        float dx=height[grainIndex(x-1,y)]-height[grainIndex(x+1,y)];
        float dy=height[grainIndex(x,y-1)]-height[grainIndex(x,y+1)];
        leather[i]=uint8_t(255*sat(.5f+.93f*dx));
        leather[i+1]=uint8_t(255*sat(.5f+.93f*dy));
        leather[i+2]=uint8_t(255*sat(height[grainIndex(x,y)]));
    }
    raw("output/objects/grain.rgb",leather.data(),leather.size());
}
V textureGrain(float u,float v) {
    int i=grainIndex(int(floorf(u*grainSize)),int(floorf(v*grainSize)))*3;
    return V(leather[i],leather[i+1],leather[i+2])/255.f-V(.5f);
}
