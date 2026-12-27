/* TORRE DE CAIXABANK con reflejos tipo RTX: espejo plano en tiempo real (la ciudad, los coches y el cielo
   se dibujan otra vez desde la cámara reflejada) sobre un muro cortina de vidrio con paneles algo desiguales. */
(()=>{
const espera=setInterval(()=>{if(!window.rtxTorre||typeof camera=='undefined')return;clearInterval(espera);monta(window.rtxTorre)},300);
function monta({L,mx,mz,nx,nz,alt}){
 const V=T.Vector3,BAJO=4.4,H=alt-BAJO,movil=!!window.MOVIL,giro=Math.atan2(nx,nz);
 const G=new T.Group();G.position.set(mx+nx*.64,0,mz+nz*.64);G.rotation.y=giro;scene.add(G);
 const rt=new T.WebGLRenderTarget(movil?512:1280,movil?512:1280);rt.texture.encoding=R.outputEncoding;
 const u=T.UniformsUtils.merge([T.UniformsLib.fog,{m:{value:new T.Matrix4()},k:{value:0},nn:{value:0},rej:{value:new T.Vector2(Math.max(4,Math.round(L/1.25)),Math.max(4,Math.round(H/1.15)))}}]);
 u.t={value:rt.texture};
 const mat=new T.ShaderMaterial({uniforms:u,fog:true,
  vertexShader:`uniform mat4 m;varying vec4 p;varying vec2 v;varying vec3 w;
  #include <fog_pars_vertex>
  void main(){v=uv;p=m*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;
   vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,
  fragmentShader:`uniform sampler2D t;uniform float k,nn;uniform vec2 rej;varying vec4 p;varying vec2 v;varying vec3 w;
  #include <fog_pars_fragment>
  float az(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 g=v*rej,c=floor(g),f=fract(g);
   /* cada luna refleja un poco torcida, como en la fachada real */
   vec2 d=(vec2(az(c),az(c+7.3))-.5)*.012+vec2(sin((f.y+az(c))*3.14),sin((f.x+az(c+3.1))*3.14))*.0025;
   vec2 q=clamp(p.xy/p.w+d,.001,.999);
   vec3 cielo=mix(mix(vec3(.45,.53,.58),vec3(.36,.55,.76),v.y),vec3(.015,.022,.038),nn);
   vec3 r=mix(cielo,texture2D(t,q).rgb,k);
   float fr=pow(1.-abs(dot(normalize(cameraPosition-w),vec3(${nx.toFixed(4)},0.,${nz.toFixed(4)}))),3.);
   vec3 col=mix(vec3(.035,.06,.075),r*vec3(.88,.96,1.),.68+.3*fr);
   /* oficinas encendidas de noche */
   col+=nn*step(.82,az(c+19.7))*vec3(.55,.43,.24)*(.6+.4*az(c+2.2))*step(.1,f.y)*step(f.y,.8);
   /* forjados y montantes de aluminio */
   float forjado=step(mod(c.y,3.),.5)*step(f.y,.3);col=mix(col,col*.45,forjado);
   float linea=max(step(f.x,.035)+step(.965,f.x),step(f.y,.045));
   col=mix(col,mix(vec3(.34,.37,.39),vec3(.07),nn),min(linea,1.));
   gl_FragColor=vec4(col,1.);
   #include <fog_fragment>
  }`});
 const vidrio=new T.Mesh(new T.PlaneGeometry(L,H),mat);vidrio.position.y=BAJO+H/2;G.add(vidrio);
 /* cámara reflejada */
 const vc=new T.PerspectiveCamera(),P=new V(),N=new V(),C=new V(),ojo=new V(),mira=new V(),rot=new T.Matrix4(),plano=new T.Plane(),cl=new T.Vector4(),q=new T.Vector4();
 let ligeros=false;try{ligeros=localStorage.getItem('graficos')==='ligeros'}catch(e){}
 vidrio.onBeforeRender=(rd,sc,cam)=>{u.nn.value=noche?1:0;u.k.value=0;mat.uniformsNeedUpdate=true;
  if(cam!==camera||ligeros)return;
  P.setFromMatrixPosition(vidrio.matrixWorld);C.setFromMatrixPosition(cam.matrixWorld);rot.extractRotation(vidrio.matrixWorld);N.set(0,0,1).applyMatrix4(rot);
  ojo.subVectors(P,C);if(ojo.dot(N)>0||ojo.length()>170)return;
  ojo.reflect(N).negate().add(P);rot.extractRotation(cam.matrixWorld);
  mira.set(0,0,-1).applyMatrix4(rot).add(C);mira.subVectors(P,mira).reflect(N).negate().add(P);
  vc.position.copy(ojo);vc.up.set(0,1,0).applyMatrix4(rot).reflect(N);vc.lookAt(mira);vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  u.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse).multiply(vidrio.matrixWorld);
  /* plano de corte oblicuo: nada de lo que queda detrás del vidrio entra en el reflejo */
  plano.setFromNormalAndCoplanarPoint(N,P).applyMatrix4(vc.matrixWorldInverse);cl.set(plano.normal.x,plano.normal.y,plano.normal.z,plano.constant);
  const e=vc.projectionMatrix.elements;q.set((Math.sign(cl.x)+e[8])/e[0],(Math.sign(cl.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cl.multiplyScalar(2/cl.dot(q));
  e[2]=cl.x;e[6]=cl.y;e[10]=cl.z+1;e[14]=cl.w;
  const antes=rd.getRenderTarget(),som=rd.shadowMap.autoUpdate;vidrio.visible=false;rd.shadowMap.autoUpdate=false;
  rd.setRenderTarget(rt);rd.state.buffers.depth.setMask(true);rd.clear();rd.render(sc,vc);
  rd.setRenderTarget(antes);rd.shadowMap.autoUpdate=som;vidrio.visible=true;u.k.value=1;mat.uniformsNeedUpdate=true};
 /* coronación: celosía metálica con el rótulo, como en la foto */
 const rot_=new T.Mesh(new T.PlaneGeometry(L,3.6),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,map:tex(1024,256,(g,w,h)=>{
  g.strokeStyle='#8f989d';g.lineWidth=3;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
  for(let y=2;y<h;y+=25){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  g.shadowColor='#0009';g.shadowBlur=10;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  g.font='italic 700 138px Georgia,serif';g.fillText('CaixaBank',w*.58,h*.52);
  g.translate(w*.17,h*.5);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?26:74;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()})}));
 rot_.position.set(0,alt+1.8,.05);G.add(rot_);
 /* rótulo de la oficina en la planta baja */
 const bajo=new T.Mesh(new T.PlaneGeometry(L*.96,.9),new T.MeshBasicMaterial({map:tex(1024,64,(g,w,h)=>{g.fillStyle='#14181c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='700 44px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('✶ CaixaBank',w/2,h/2)})}));
 bajo.position.set(0,BAJO-.45,.06);G.add(bajo);
}})();
