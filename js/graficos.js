/* GRÁFICOS ALTOS: la escena se dibuja en un búfer con antialias 4x y después pasa por
   resplandor (bloom), enfoque, color de cine y viñeta. Se desactiva desde el menú. */
(()=>{
if(!R.capabilities.isWebGL2)return;
let activo=true;try{activo=localStorage.getItem('graficos')!=='ligeros'}catch(e){}
const dibuja=R.render.bind(R),tam=new T.Vector2();
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),esc=new T.Scene();
quad.frustumCulled=false;esc.add(quad);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat=(u,fs)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,depthTest:false,depthWrite:false});
const brillo=mat({t:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 p;
void main(){vec3 c=(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb)*.25;
 float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,1.05,l),1.);}`);
const desenfoque=mat({t:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 p;
void main(){vec3 c=texture2D(t,v).rgb*.227;
 c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;
 c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}`);
const final=mat({t:{value:null},a:{value:null},b:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D t,a,b;uniform vec2 p;
void main(){vec3 c=texture2D(t,v).rgb;
 vec3 n=texture2D(t,v+vec2(p.x,0.)).rgb,s=texture2D(t,v-vec2(p.x,0.)).rgb,e=texture2D(t,v+vec2(0.,p.y)).rgb,o=texture2D(t,v-vec2(0.,p.y)).rgb;
 c+=clamp((c*4.-n-s-e-o)*.16,-.07,.07);
 c+=texture2D(a,v).rgb*.14+texture2D(b,v).rgb*.15;
 c=clamp(c,0.,1.);
 c=mix(c,c*c*(3.-2.*c),.22);
 float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,1.12);
 c*=mix(vec3(.97,.99,1.04),vec3(1.04,1.01,.96),smoothstep(.15,.8,l));
 vec2 d=v-.5;c*=1.-dot(d,d)*.32;
 c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 gl_FragColor=vec4(c,1.);}`);
let rt,A,A2,B,B2,w=0,h=0;
const nuevo=(x,y)=>new T.WebGLRenderTarget(x,y,{depthBuffer:false});
function mide(){R.getDrawingBufferSize(tam);if(tam.x===w&&tam.y===h)return;w=tam.x;h=tam.y;
 for(const r of[rt,A,A2,B,B2])r&&r.dispose();
 rt=new T.WebGLMultisampleRenderTarget(w,h);rt.samples=4;
 const q=n=>[Math.max(1,w/n|0),Math.max(1,h/n|0)];
 A=nuevo(...q(4));A2=nuevo(...q(4));B=nuevo(...q(8));B2=nuevo(...q(8))}
const pasa=(m,destino)=>{quad.material=m;R.setRenderTarget(destino);dibuja(esc,cam)};
const borra=(m,de,a,x,y)=>{m.uniforms.t.value=de.texture;m.uniforms.p.value.set(x,y);pasa(m,a)};
R.render=(s,c)=>{
 if(!activo||s!==scene||R.getRenderTarget())return dibuja(s,c);
 mide();R.setRenderTarget(rt);dibuja(s,c);
 borra(brillo,rt,A,1/w,1/h);
 borra(desenfoque,A,A2,1/A.width,0);borra(desenfoque,A2,A,0,1/A.height);
 borra(desenfoque,A,B2,1/B.width,0);borra(desenfoque,B2,B,0,1/B.height);
 Object.assign(final.uniforms.t,{value:rt.texture});final.uniforms.a.value=A.texture;final.uniforms.b.value=B.texture;final.uniforms.p.value.set(1/w,1/h);
 pasa(final,null)};
const bt=document.createElement('button'),pon=()=>bt.textContent='Gráficos: '+(activo?'altos':'ligeros');
bt.onclick=()=>{bt.blur();activo=!activo;try{localStorage.setItem('graficos',activo?'altos':'ligeros')}catch(e){}pon()};
pon();document.getElementById('menu').appendChild(bt);
})();
