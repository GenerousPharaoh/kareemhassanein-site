#pragma once
// BodyParts3D, © 2008 Database Center for Life Science, CC BY-SA 2.1 Japan.
// The adapted lumbar geometry is distributed under the same terms. See
// public/objects/hero/kinetikare.txt for the source and modifications.
void segment(Piece& o,const fs::path& file,int m,int group) {
    ifstream f(file);
    if(!f) throw runtime_error("missing "+file.string());
    vector<V> p,n;
    vector<Face> faces;
    string line;
    while(getline(f,line)) {
        istringstream in(line);
        string kind; in>>kind;
        if(kind=="v"||kind=="vn") {
            float x,y,z; in>>x>>y>>z;
            // All five parts share the dataset's millimetre registration.
            if(kind=="v") p.push_back((V(x,z,-y)-V(-.8f,989.f,72.f))/103.f);
            else n.push_back(unit({x,z,-y}));
        } else if(kind=="f") {
            auto read=[&](){string v;in>>v;return unsigned(stoul(v)-1);};
            Face face{read(),read(),read()};faces.push_back(face);
        }
    }
    if(p.size()!=n.size() || faces.empty()) throw runtime_error("OBJ format");
    auto start=o.vertices.size();
    for(size_t i=0;i<p.size();i++)o.add(p[i],n[i],m);
    // Curved subdivision interpolates the two original tangent planes.
    map<pair<unsigned,unsigned>,unsigned> edgePoint;
    auto split=[&](unsigned a,unsigned b) {
        auto k=minmax(a,b);
        if(auto it=edgePoint.find(k);it!=edgePoint.end()) return it->second;
        auto d=(p[b]-p[a])*.5f;
        auto q=p[a]+d-(n[a]*dot(n[a],d)-n[b]*dot(n[b],d))*.24f;
        return edgePoint[k]=o.add(q,unit(n[a]+n[b]),m);
    };
    for(auto [a,b,c]:faces) {
        auto i=split(a,b),j=split(b,c),k=split(c,a);
        o.tri(unsigned(start+a),i,k);o.tri(unsigned(start+b),j,i);
        o.tri(unsigned(start+c),k,j);o.tri(i,j,k);
    }
    part(o,start,group);
}
void lumbar(Piece& o,const fs::path& dir) {
    int bone=paint("Cortical bone",0xeacba1,.57f,0,.045f,1);
    int fibre=paint("Disc",0x90b6c3,.41f,0,.035f,2);
    segment(o,dir/"L2.obj",bone,1);
    segment(o,dir/"D2.obj",fibre,2);
    segment(o,dir/"L3.obj",bone,3);
    segment(o,dir/"D3.obj",fibre,4);
    segment(o,dir/"L4.obj",bone,5);
}
