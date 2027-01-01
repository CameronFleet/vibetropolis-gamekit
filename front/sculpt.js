// One indexed mesh for the whole set. Geometry and light are shared between
// the maker's turntable and the street, which provide their own Three.js.
const {sin, cos, PI, abs, pow} = Math;
export const tau=2*PI;

// A circle at p=2, approaching a rectangle at higher powers. Project rays
// onto the curve so even the flat faces have samples for tufting and folds.
export function oval(t,p) {
  const x=cos(t), y=sin(t), d=pow(pow(abs(x),p)+pow(abs(y),p),1/p);
  return [x/d,y/d];
}
export function sculpt(T) {
  const xyz=[], indices=[], colors=[], finishes=[];
  const rgb=new T.Color();
  function vertex(x,y,z,finish) {
    xyz.push(x,y,z);
    colors.push(rgb.r,rgb.g,rgb.b);
    finishes.push(finish);
  }
  function add(geo,c,finish=0) {
    const {position:p}=geo.attributes, base=xyz.length/3;
    rgb.set(c);
    for (let i=0;i<p.count;i++) vertex(p.getX(i),p.getY(i),p.getZ(i),finish);
    for (const i of geo.index.array) indices.push(i+base);
  }
  function box(x,y,z,w,h,d,c,angle=0,finish=0) {
    add(new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z),c,finish);
  }
  function drum(x,y,z,r,d,c,axis='z',end=r,n=20,finish=0) {
    const g=new T.CylinderGeometry(end,r,d,n);
    if(axis==='z')g.rotateX(PI/2);
    if(axis==='x')g.rotateZ(-PI/2);
    add(g.translate(x,y,z),c,finish);
  }
  // Shared rings avoid a normal seam around the back of every cushion.
  function form(at,c,n=20,m=12,finish=1) {
    rgb.set(c);
    const start=xyz.length/3;
    for (let j=0;j<=m;j++) {
      const pole=j===0||j===m;
      for(let i=0;i<(pole?1:n);i++) {
        const [x,y,z]=at(tau*i/n,PI*(j/m-.5));
        vertex(x,y,z,finish);
      }
    }
    const id=(i,j)=>start+(j===0?0:1+(j-1)*n+(j===m?0:i%n));
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=id(i,j), b=id(i+1,j), d=id(i,j+1), e=id(i+1,j+1);
      if(j>0)indices.push(a,b,d);
      if(j<m-1)indices.push(b,e,d);
    }
  }
  // The parametric surface is also the pattern for the sewn edging.
  function pad(x,y,z,w,h,d,c,p=3.5,warp,finish=1,n=16,m=10) {
    function at(u,v) {
      const [r,k]=oval(v,p), [a,b]=oval(u,p);
      const [l,t,f]=warp?warp(r*a,r*b,k):[r*a,r*b,k];
      return [x+l*w/2,y+t*h/2,z+f*d/2];
    }
    form(at,c,n,m,finish);
    return at;
  }
  const bead=(x,y,z,w,h,d,c,finish=0)=>pad(x,y,z,w,h,d,c,2,null,finish,12,8);
  const puff=(x,y,z,w,h,d,c)=>pad(x,y,z,w,h,d,c,5,null,0,12,6);
  function pipe(points,r,c,closed=false,steps=points.length*2,finish=0) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
    // Short stitches need only a handful of samples.
    path.arcLengthDivisions=Math.max(8,steps*2);
    add(new T.TubeGeometry(path,steps,r,6,closed),c,finish);
  }
  function welt(at,v,r,c) {
    pipe(Array.from({length:24},(_,i)=>at(i*tau/24,v)),r,c,true,32,1);
  }
  function build() {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('finish',new T.Float32BufferAttribute(finishes,1));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }
  return {box,drum,pad,bead,puff,pipe,welt,build,get count(){return indices.length}};
}

// A soft key, reflected blue and pink arcade light, and a fabric sheen.
// Finish 0 is enamel, 1 is cloth, 2 is a self-lit lens or lamp.
export function couchMaterial(T) {
  return new T.ShaderMaterial({
    vertexColors:true,
    vertexShader:`
      attribute float finish;
      varying vec3 p, N, base, eye;
      varying float surface;
      void main() {
        p=position; N=normal; base=color; surface=finish;
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=(-view.xyz)*mat3(modelViewMatrix);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 p, N, base, eye;
      varying float surface;
      void main() {
        vec3 n=normalize(N), v=normalize(eye);
        vec3 key=normalize(vec3(-.48,.83,.54));
        float cloth=1.-abs(surface-1.);
        float rim=pow(1.-max(0.,dot(n,v)),3.);
        float shine=pow(max(0.,dot(normalize(v+key),n)),mix(36.,9.,cloth));
        float edge=abs(n.x);
        vec3 bounce=mix(vec3(.35,.9,1.),vec3(1.,.31,.63),.5+.5*n.x);
        vec3 light=vec3(.43+.67*max(0.,dot(n,key))+.32*n.y)+bounce*(.14+.16*edge);
        float ao=.45+.55*smoothstep(.055,.53,p.y);
        if (p.z>.3 && p.y>.28 && p.y<1.2 && abs(p.x)<1.96) {
          float seam=abs(fract(p.x/.96+.5)-.5);
          ao*=.66+.34*smoothstep(.0,.092,seam);
        }
        vec3 c=base*light*ao + shine*mix(.245,.068,cloth) + rim*(.06+.10*cloth)*bounce;
        if(cloth>.5) {
          // Short crossing fibres. Fade out before the yarn is subpixel.
          vec2 uv=vec2(p.x+p.z*.46,p.y+p.z*.87)*145.;
          float weave=sin(uv.x+uv.y)*cos(uv.x-uv.y);
          c*=1.+.136*weave*(1.-smoothstep(.8,2.2,length(fwidth(uv))));
        }
        if(surface>1.5)c=base*1.72;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
}
