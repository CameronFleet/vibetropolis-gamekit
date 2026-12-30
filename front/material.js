// What a front is drawn with: its walls and lamps, the picture in its screen, the light on the pavement, and the picture of its name. By night, as the street is.
// U: the street's uniforms. COM: the shader text it shares with everything else (chance, sky, haze). uFoot: the height of the pavement there. uMe: from the front's metres to the street's, in which uCam is told too: the street itself may be turned, moved or mirrored in the picture
const VERT = `precision highp float;uniform mat4 projectionMatrix,viewMatrix,modelMatrix;uniform mat4 uMe;uniform float uFoot;in vec3 position,normal,colour,kind;in vec2 uv;out vec3 vW,vP,vN,vL,vC;flat out vec3 vK;out vec2 vU;
void main(){vW=(uMe*vec4(position,1.)).xyz-vec3(0.,uFoot,0.);vP=position;vN=mat3(uMe)*normal;vL=normal;vC=colour;vK=kind;vU=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
// what a wall is made of, by its kind (shape.js): its colour a, how much it shines gl, how blurred ro. The city's closed shops use the same
export const SKIN = `float line(float x,float w){float f=abs(fract(x)-.5),a=fwidth(x);return smoothstep(.5-w-a,.5-w+a,f)*smoothstep(1.,.3,a*3.);}
void skin(int k,vec2 p,inout vec3 a,inout float ro,inout float gl){if(k==0){float g=max(line(p.x*4.,.03),line(p.y*4.,.03));a*=(.86+.28*h2(floor(p*4.+.5)))*(1.-.6*g);gl=.32*(1.-g);ro=2.;}
 else if(k==1){float r=floor(p.y*8.);float g=max(line(p.y*8.+.5,.07),line(p.x*2.6+mod(r,2.)*.5,.025));a*=(.7+.6*h2(vec2(r,floor(p.x*2.6+mod(r,2.)*.5+.5))))*(1.-.5*g);}
 else if(k==2){float b=floor(p.y*3.3);a*=(.75+.5*h1(b+7.))*(.9+.1*sin(p.x*9.+sin(p.x*2.+b)*3.))*(1.-.7*line(p.y*3.3+.5,.03));gl=.1;}
 else if(k==3){gl=.4;ro=3.;}
 else if(k==7){vec2 q=floor(p*2.5);a*=mod(q.x+q.y,2.)<.5?1.:.12;gl=.35;ro=2.;}}`;
export const wallMaterial = (T, U, COM, own) =>
  new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    side: T.DoubleSide,
    uniforms: { ...U, ...own },
    vertexShader: VERT,
    fragmentShader:
      COM +
      `uniform sampler2D uSign;uniform vec3 uLight;uniform vec4 uAt;uniform float uRow;in vec3 vW,vP,vN,vL,vC;flat in vec3 vK;in vec2 vU;out vec4 o;
${SKIN}
vec3 near(vec3 at,vec3 c,vec3 n,float r){vec3 d=at-vP;float l=length(d);return c*max(dot(n,d/l)*.8+.2,0.)/(1.+l*l/(r*r));}
void main(){int k=int(vK.x+.5);vec3 V=normalize(vW-uCam),N=normalize(vN),n=normalize(vL),a=vC,c;float ro=4.,gl=.05;
if(k==6){float b=vK.z<0.?1.:.35+.65*step(.5,fract(uT*uRow-vK.z*.25));c=vC*vK.y*b;}
else if(k==5){vec3 t=texture(uSign,vU).rgb;c=vec3(.008,.009,.012)+uLight*(t.r*2.7+t.g*.55)+vec3(1.,.86,.62)*t.b*1.5;}
else{vec2 p=abs(n.x)>.5?vP.zy:abs(n.y)>.5?vP.xz:vP.xy;
 skin(k,p,a,ro,gl);
 // the lamps under the top, the screen, the sign, and a little of the whole street
 vec3 E=vec3(.05,.06,.065)*(.6+.4*n.y)+near(vec3(clamp(vP.x,-uAt.x,uAt.x),1.95,.68),vec3(1.,.74,.45)*1.5,n,1.5)+near(vec3(0.,1.31,uAt.z+.5),vec3(.5,.65,.9)*.7,n,1.3)+near(vec3(clamp(vP.x,-3.,3.),1.8,uAt.w+.9),uLight*.9,n,1.4);
 c=a*E;vec3 r=reflect(V,N);float f=gl+(1.-gl)*pow(1.-clamp(abs(dot(V,N)),0.,1.),5.)*.5;c+=textureLod(uEnv,r,ro).rgb*f*(k==3?a+.1:vec3(.6));}
o=vec4(haze(c*uOn,vW),1.);}`,
  });
// The screen. What the page paints comes out of the street's finish (its curve, its colours, its darker corners) as it went in, so that nobody sees when the page itself takes the picture's place.
// uHas: how much of the game's picture there is, 0 to 1; before that a play of light, with how far its page has loaded (uGone). uTube: 1 a tube seen from the street, 0 plain
export const screenMaterial = (T, U, COM, own) =>
  new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    uniforms: { ...U, ...own },
    vertexShader: `precision highp float;uniform mat4 projectionMatrix,viewMatrix,modelMatrix;uniform mat4 uMe;uniform float uFoot;uniform vec2 uUp;in vec3 position;in vec2 uv;out vec3 vW;out vec2 vU;out vec4 vS;void main(){vW=(uMe*vec4(position+vec3(0.,uUp.x,uUp.y),1.)).xyz-vec3(0.,uFoot,0.);vU=vec2(uv.x,1.-uv.y);gl_Position=vS=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    fragmentShader:
      COM +
      `uniform sampler2D map;uniform vec3 uLight;uniform float uHas,uGone,uTube,uShape;in vec3 vW;in vec2 vU;in vec4 vS;out vec4 o;
vec3 back(vec3 s){const float A=.22,B=.30,C=.10,D=.20,E=.01,F=.30;vec3 y=pow(s,vec3(2.2));float l=dot(y,vec3(.25,.65,.1));y/=mix(vec3(1.),vec3(.93,1.02,.98),smoothstep(.35,.0,l));y=max(vec3(l)+(y-l)/1.1,0.);
 float w=(9.*(A*9.+C*B)+D*E)/(9.*(A*9.+B)+D*F)-E/F;vec3 t=min(y*w,vec3(w))+E/F,a=A*(t-1.),b=B*(t-C),c=D*(t*F-E);vec3 x=(-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a);vec2 e=vS.xy/vS.w*.5;return max(x,0.)/2.35/mix(1.-dot(e,e)*.55,1.,uTube);}
void main(){vec2 p=(vU-.5)*vec2(uShape,1.);float s=.5+.5*sin((p.x+p.y*.6)*9.-uT*1.6),q=.5+.5*sin((p.x*.7-p.y)*13.+uT*1.1);vec3 c=uLight*(.10+.22*s*s+.12*q*q)+vec3(.03,.035,.05);
 vec2 b=abs(vec2(p.x,vU.y-.86));if(uGone>0.&&b.x<.31&&b.y<.022)c=b.x>.302||b.y>.014?vec3(1.2):p.x+.3<.6*uGone?uLight*2.2:vec3(.02);
 c=mix(c,back(texture(map,vU).rgb),uHas);vec2 e=abs(vU*2.-1.);c*=mix(1.,smoothstep(1.,.985,max(e.x,e.y))*(.94+.06*sin(vU.y*1100.)*smoothstep(9.,4.,distance(vW,uCam))),uTube);o=vec4(haze(c,vW),1.);}`,
  });
// light from under the top on the pavement before it: one flat piece that only adds
export const poolMaterial = (T, U, COM, own) =>
  new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    uniforms: { ...U, ...own },
    vertexShader: `precision highp float;uniform mat4 projectionMatrix,viewMatrix,modelMatrix;in vec3 position;in vec2 uv;out vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    fragmentShader: `precision highp float;uniform vec3 uLight;in vec2 vU;out vec4 o;void main(){float d=length(vU*vec2(1.,1.)),f=max(0.,1.-d);f*=f;o=vec4((uLight*.10+vec3(.10,.074,.045))*f,0.);}`,
  });
export const BY = 0.43; // 0.40 to 0.45
/** The name with "by <maker>" below it, and the word letter by letter. Red: the tube, green: its glow, blue: the maker's line. fine: 1, or 0.5 for a phone */
export function signPicture(T, { name, maker, word }, fine = 1, font = 'D') {
  // Match the 70.5 × 20.1 cm marquee so the atlas does not halve the width of the lettering.
  const k = document.createElement('canvas'), W = (k.width = 1120 * fine), H = (k.height = 416 * fine), S = 320 * fine, g = k.getContext('2d');
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.globalCompositeOperation = 'lighter';
  const put = (text, x, y, size, most, core = '#f00') => {
    const f = () => (g.font = `700 ${size}px ${font}, sans-serif`);
    f();
    const w = g.measureText(text).width;
    if (w > most) ((size *= Math.max(0.55, most / w)), f());
    if (y === null) y = S * 0.5 - size * 0.194; // the two lines together stand in the middle
    if (core === '#f00') {
      g.strokeStyle = '#005000';
      g.shadowColor = '#00c000';
      g.shadowBlur = size * 0.28;
      g.lineWidth = size * 0.1;
      g.strokeText(text, x, y, most);
      g.shadowBlur = 0;
    }
    g.fillStyle = core;
    g.fillText(text, x, y, most);
    return size;
  };
  // the rule for every sign: the name large, right beneath it "by <maker>", its letters BY of the name's as high
  const tall = put(String(name).toUpperCase(), W / 2, null, S * 0.72, W * 0.92);
  put('by ' + maker, W / 2, S * 0.5 + tall * 0.426, tall * BY, W * 0.92, '#00f');
  // The strip below the controls packs eight 42 × 56 mm letters.
  const cell = (H - S) * 42 / 56;
  g.save();
  g.scale(W / (8 * cell), 1);
  [...word.toUpperCase()].forEach((l, i) => put(l, cell * (i + 0.5), S + (H - S) * 0.54, (H - S) * 0.78, cell * 0.9));
  g.restore();
  const t = new T.CanvasTexture(k);
  t.flipY = false;
  t.colorSpace = T.NoColorSpace;
  t.anisotropy = 8;
  t.minFilter = T.LinearMipmapLinearFilter;
  return t;
}
