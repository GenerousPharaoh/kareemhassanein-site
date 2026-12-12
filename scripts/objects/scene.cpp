#include "objects.hpp"
#include "glb.hpp"

int main(int argc,char** argv) {
    const int spp=argc>1?max(1,atoi(argv[1])):96;
    const int width=argc>2?max(200,atoi(argv[2])):750;
    ifstream in("output/objects/atlas.rgb",ios::binary);
    if(!in.read(reinterpret_cast<char*>(prints.data()),prints.size()))throw runtime_error("Atlas missing");
    for(int i=0;i<256;i++)srgb[i]=powf(i/255.f,2.2f);
    emboss();
    makeObjects();
    bakeEnvironment(max(256,spp*2));
    for(int i=0;i<countPieces;i++) {
        BVH scene(i);
        auto& p=pieces[i];
        bakeAO(scene,p,clamp(spp,32,96));
        render(scene,p.name,width,field,spp);
    }
    Writer{}.save("public/objects/scene.glb");
}
