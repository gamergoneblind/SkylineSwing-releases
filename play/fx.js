// shadows, glow, motion blur, speed lines and graphics presets
const fx={level:2,auto:true,n:0,lm:new Float32Array(16),shadows:false};
(()=>{
const unit=gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)>8?8:1,locs=new Map();
const tex=(w,h)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
function target(w,h,t=tex(w,h)){
  const f=gl.createFramebuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
  gl.bindTexture(gl.TEXTURE_2D,null);return{f,t,d,w,h};
}
const shadow=target(1024,1024);let scene=null,dm=0;
fx.use=p=>{let l=locs.get(p);if(!l)locs.set(p,l=['sh','lm','son','dm'].map(n=>gl.getUniformLocation(p,n)));
  gl.uniform1i(l[0],unit);gl.uniformMatrix4fv(l[1],false,fx.lm);gl.uniform1f(l[2],fx.shadows?1:0);gl.uniform1f(l[3],dm)};
const bindShadow=t=>{if(unit==8){gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE0)}};
// render the city from the sun's point of view
fx.shadowPass=draw=>{
  fx.shadows=unit==8&&fx.level>0;fx.n++;
  if(!fx.shadows||fx.n%(fx.level==2?3:6))return;
  const s=norm([.6,.55,.35]),f=s.map(v=>-v),r=norm(cross(f,Y)),u=cross(r,f),E=150,c=P.p.map(v=>Math.round(v/2)*2);
  fx.lm.set([r[0]/E,u[0]/E,f[0]/700,0,r[1]/E,u[1]/E,f[1]/700,0,r[2]/E,u[2]/E,f[2]/700,0,-dot(r,c)/E,-dot(u,c)/E,-dot(f,c)/700,1]);
  bindShadow(null);gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.f);gl.viewport(0,0,1024,1024);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  dm=1;draw(fx.lm);dm=0;bindShadow(shadow.t);
};
fx.begin=(w,h)=>{
  if(fx.level&&(!scene||scene.w!=w||scene.h!=h)){if(scene){gl.deleteFramebuffer(scene.f);gl.deleteTexture(scene.t);gl.deleteRenderbuffer(scene.d)}scene=target(w,h)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fx.level?scene.f:null);
};
const pr=gl.createProgram();
gl.attachShader(pr,shader(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`));
gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D t;uniform float blur,time,night;uniform vec2 px;
void main(){vec2 d=v-.5;float r=length(d);vec3 c=vec3(0.),g=vec3(0.);
if(blur>.01){for(int i=0;i<4;i++)c+=texture2D(t,v-d*float(i)*blur*r*.033).rgb;c*=.25;}else c=texture2D(t,v).rgb;
for(int i=0;i<4;i++){float a=float(i)*1.571+.4;g+=max(texture2D(t,v+vec2(cos(a),sin(a))*px*(4.+mod(float(i),2.)*5.)).rgb-.72,0.);}
c+=g*(.24+.8*night);
float a=atan(d.y,d.x),line=step(.94,fract(sin(floor(a*40.)*91.7+floor(time*16.))*4375.5));
c+=line*blur*smoothstep(.28,.7,r)*.35;gl_FragColor=vec4(c,1.);}`));
gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);
const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const L=['t','blur','time','night','px'].map(n=>gl.getUniformLocation(pr,n));
fx.end=()=>{
  if(!fx.level)return;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr);for(let k=1;k<5;k++)gl.disableVertexAttribArray(k);
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,scene.t);gl.uniform1i(L[0],0);
  gl.uniform1f(L[1],P.mode=='wing'?clamp((len(P.v)-25)/60,0,1):0);gl.uniform1f(L[2],performance.now()/1000%100);gl.uniform1f(L[3],NIGHT);gl.uniform2f(L[4],1/scene.w,1/scene.h);
  gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindTexture(gl.TEXTURE_2D,null);gl.useProgram(prog);
};
// presets: Auto picks from the phone's specs, then steps down if frames are slow
const NAMES=['Low','Medium','High'],device=()=>(navigator.deviceMemory||4)>=6&&(navigator.hardwareConcurrency||4)>=8?2:1;
let pick=-1;try{const v=localStorage.getItem('gfx');if(v!==null)pick=+v}catch(e){}
function apply(){fx.auto=pick<0;fx.level=fx.auto?device():pick;const b=$('gfx');b.textContent='Graphics: '+(fx.auto?'Auto':NAMES[pick])}
fx.cycle=()=>{pick=pick>=2?-1:pick+1;try{localStorage.setItem('gfx',pick)}catch(e){}apply()};
$('gfx').onclick=fx.cycle;apply();
let slow=0;fx.tune=(dt,ema)=>{slow=ema>1/55?slow+dt:0;if(fx.auto&&slow>3&&fx.level>0){fx.level--;slow=0}};
fx.res=()=>[.75,.9,1][fx.level];fx.range=()=>[150,200,240][fx.level];
})();
