'use strict';
// glTF models + textures drawn on top of the game. Physics and collision are untouched.
const art={ready:false,R:240};
(()=>{
const vs=`attribute vec3 p,n;attribute vec2 u;attribute vec4 j,w;uniform mat4 m,M,J[17];uniform vec3 ns;uniform float sk;varying vec3 P,N;varying vec2 U;
void main(){mat4 S=M;if(sk>.5)S=M*(J[int(j.x)]*w.x+J[int(j.y)]*w.y+J[int(j.z)]*w.z+J[int(j.w)]*w.w);
vec4 q=S*vec4(p,1.);P=q.xyz;N=(S*vec4(n*ns,0.)).xyz;U=u;gl_Position=m*q;}`;
const fs=`#extension GL_OES_standard_derivatives:enable
precision highp float;varying vec3 P,N;varying vec2 U;uniform sampler2D tc,tn,to;uniform vec3 eye,tint;uniform float nf,lit;
uniform sampler2D sh;uniform mat4 lm;uniform float son,dm;
vec4 pack(){vec3 e=fract(gl_FragCoord.z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);return vec4(e,1.);}
vec3 vivid(vec3 c){c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.45);return clamp((c-.5)*1.1+.52,0.,1.);}
float shade(vec3 p){if(son<.5)return 1.;vec3 q=(lm*vec4(p,1.)).xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float s=0.;
for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.),floor(float(i)/2.))*2.-1.;s+=step(q.z-.0015,dot(texture2D(sh,q.xy+o*.0009).rgb,vec3(1.,1./255.,1./65025.)));}return s*.25;}
void main(){vec4 b=texture2D(tc,U);if(b.a<.3)discard;if(dm>.5){gl_FragColor=pack();return;}vec3 n=normalize(N),o=texture2D(to,U).rgb;
vec3 a=dFdx(P),c=dFdy(P);vec2 s=dFdx(U),t=dFdy(U);vec3 T=cross(c,n)*s.x+cross(n,a)*t.x,B=cross(c,n)*s.y+cross(n,a)*t.y;
float k=max(dot(T,T),dot(B,B));if(k>0.){vec3 x=texture2D(tn,U).xyz*2.-1.;n=normalize(mat3(T/sqrt(k),-B/sqrt(k),n)*x);}
vec3 sun=normalize(vec3(.6,.55,.35)),v=normalize(eye-P),col=b.rgb*tint;
float lit1=shade(P),d=max(dot(n,sun),0.)*lit1,sp=pow(max(dot(n,normalize(sun+v)),0.),mix(90.,4.,o.g))*(1.-o.g)*lit1;
col=col*(.45+.75*d)*(.55+.45*o.r)+mix(vec3(.6),col*2.,o.b)*sp;
if(lit>.5&&b.b>b.r*1.12)col=mix(col,vec3(.6,.74,.95),.12+.6*pow(1.-max(dot(n,v),0.),3.));
col*=mix(vec3(1.),vec3(.3,.34,.55),nf);
if(lit>.5&&b.b>b.r*1.12&&fract(sin(dot(floor(P/3.6),vec3(12.9,78.2,37.7)))*43758.5)>.36)col=mix(col,vec3(1.35,1.05,.55),nf);
if(lit>.5&&P.y<4.5)col+=b.rgb*vec3(1.,.7,.4)*nf;
gl_FragColor=vec4(vivid(mix(col,mix(vec3(.72,.8,.9),vec3(.07,.07,.15),nf),1.-exp(-length(P-eye)*.0022))),1.);}`;
gl.getExtension('OES_standard_derivatives');const u32=gl.getExtension('OES_element_index_uint');
const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));
['p','n','u','j','w'].forEach((a,i)=>gl.bindAttribLocation(pr,i,a));gl.linkProgram(pr);
const L=n=>gl.getUniformLocation(pr,n),um=L('m'),uM=L('M'),uJ=L('J[0]'),uns=L('ns'),usk=L('sk'),ue=L('eye'),ut=L('tint');
const get=(url,type)=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',url);x.responseType=type;x.onload=()=>ok(x.response);x.onerror=no;x.send()});
const texs={};
let texActive=0;const texQueue=[];
function queueTex(job){return new Promise((ok,no)=>{const run=()=>{texActive++;job().then(ok,no).finally(()=>{texActive--;const n=texQueue.shift();if(n)n()})};texActive<4?run():texQueue.push(run)})}
function tex(file,rgb=[150,150,150]){
  if(texs[file])return texs[file];
  const t=texs[file]=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(rgb));
  if(file[0]!='#')queueTex(()=>get('models/textures/'+file,'blob').then(createImageBitmap)).then(img=>{
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }).catch(e=>console.warn(file,e));
  return t;
}
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
function trs(t=[0,0,0],q=[0,0,0,1],s=[1,1,1]){
  const[x,y,z,w]=q;return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,
    2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1];
}
const basis=(x,y,z,p)=>[...x,0,...y,0,...z,0,...p,1];
const models={};
function simplify(pos,idx,cell){
  const map=new Map(),rep=new Uint32Array(pos.length/3),out=[];
  for(let v=0;v<rep.length;v++){const k=Math.round(pos[v*3]/cell)+','+Math.round(pos[v*3+1]/cell)+','+Math.round(pos[v*3+2]/cell);if(!map.has(k))map.set(k,v);rep[v]=map.get(k)}
  for(let t=0;t<idx.length;t+=3){const a=rep[idx[t]],b=rep[idx[t+1]],c=rep[idx[t+2]];if(a!=b&&b!=c&&a!=c)out.push(a,b,c)}
  return new idx.constructor(out);
}
async function load(name){
  const g=JSON.parse(await get(`models/${name}.gltf`,'text')),bin=await get('models/'+g.buffers[0].uri,'arraybuffer');
  const data=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    return{a:new T(bin,(v.byteOffset||0)+(a.byteOffset||0),a.count*n),n,type:a.componentType,norm:!!a.normalized,count:a.count}};
  const buf=(d,target=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,d.a,gl.STATIC_DRAW);return{b,...d}};
  const file=(t,f,rgb)=>t?tex(g.images[g.textures[t.index].source].uri.split('/').pop(),rgb):tex(f,rgb);
  const meshes=(g.meshes||[]).map(m=>m.primitives.map(p=>{
    const at=p.attributes,m2=g.materials[p.material]||{},r=m2.pbrMetallicRoughness||{};
    const idx=data(p.indices);if(idx.type==5125&&!u32)return null;
    let lo;if(/^(car_|prop_|sign_)/.test(name)){const a=simplify(data(at.POSITION).a,idx.a,name[0]=='c'?.14:.09);lo=buf({a,type:idx.type,count:a.length},gl.ELEMENT_ARRAY_BUFFER)}
    return{lo,at:['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'].map(k=>at[k]===undefined?null:buf(data(at[k]))),i:buf(idx,gl.ELEMENT_ARRAY_BUFFER),
      c:file(r.baseColorTexture,'#'+(r.baseColorFactor||[.7,.7,.7]),(r.baseColorFactor||[.5,.5,.5]).slice(0,3).map(v=>v**.45*255)),
      nm:file(m2.normalTexture,'#n',[128,128,255]),o:file(r.metallicRoughnessTexture,'#o',[255,180,0]),
      cn:r.baseColorTexture?g.images[g.textures[r.baseColorTexture.index].source].uri:''};
  }).filter(Boolean));
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],par={};
  g.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>par[c]=i));
  const M={g,meshes,par,lo,hi,skin:g.skins&&{joints:g.skins[0].joints,inv:data(g.skins[0].inverseBindMatrices).a},anim:{}};
  for(const a of g.animations||[])M.anim[a.name]=a.channels.map(c=>{const s=a.samplers[c.sampler];return{node:c.target.node,path:c.target.path,t:data(s.input).a,v:data(s.output)}});
  M.world=world(M);
  g.nodes.forEach((n,i)=>{if(n.mesh===undefined)return;for(const p of g.meshes[n.mesh].primitives){const a=g.accessors[p.attributes.POSITION];
    for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],a.min[k]+M.world[i][12+k]);hi[k]=Math.max(hi[k],a.max[k]+M.world[i][12+k])}}});
  return models[name]=M;
}
function world(M,anim,time){
  const pose=M.g.nodes.map(n=>({translation:n.translation,rotation:n.rotation,scale:n.scale}));
  for(const c of anim||[]){
    const end=c.t[c.t.length-1],t=end?time%end:0;let i=0;while(i<c.t.length-2&&c.t[i+1]<t)i++;
    const f=c.t.length>1?clamp((t-c.t[i])/(c.t[i+1]-c.t[i]),0,1):0,n=c.v.n,a=c.v.a.subarray(i*n,i*n+n),j=Math.min(i+1,c.t.length-1),b=c.v.a.subarray(j*n,j*n+n);
    const s=n==4&&a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,o=Array.from(a,(v,k)=>v+(s*b[k]-v)*f);
    if(n==4){const l=Math.hypot(...o);o.forEach((v,k)=>o[k]=v/l)}
    pose[c.node][c.path]=o;
  }
  const out=[],solve=i=>{if(!out[i]){const p=pose[i],m=trs(p.translation,p.rotation,p.scale);out[i]=M.par[i]===undefined?m:mul(solve(M.par[i]),m)}return out[i]};
  M.g.nodes.forEach((n,i)=>solve(i));return out;
}
const vx=gl.getExtension('OES_vertex_array_object'),tmp=new Float32Array(16),UL={};
const into=(o,a,b)=>{for(let c=0;c<16;c+=4)for(let r=0;r<4;r++)o[c+r]=a[r]*b[c]+a[4+r]*b[c+1]+a[8+r]*b[c+2]+a[12+r]*b[c+3];return o};
function setup(p,ib){
  p.at.forEach((a,k)=>{if(!a){gl.disableVertexAttribArray(k);return}gl.enableVertexAttribArray(k);gl.bindBuffer(gl.ARRAY_BUFFER,a.b);gl.vertexAttribPointer(k,a.n,a.type,a.norm,0,0)});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib.b);
}
function draw(M,mat,{ns=[1,1,1],paint,joints,red,low,tint=[1,1,1]}={}){
  gl.uniform3fv(uns,ns);gl.uniform3fv(ut,tint);gl.uniform1f(usk,joints?1:0);if(joints)gl.uniformMatrix4fv(uJ,false,joints);
  M.g.nodes.forEach((node,i)=>{
    if(node.mesh===undefined)return;
    gl.uniformMatrix4fv(uM,false,joints?new Float32Array(mat):into(tmp,mat,M.world[i]));
    for(const p of M.meshes[node.mesh]){
      const small=(low||SH)&&p.lo,ib=small?p.lo:p.i,slot=small?'vl':'v';
      if(!vx)setup(p,ib);else if(p[slot])vx.bindVertexArrayOES(p[slot]);else{p[slot]=vx.createVertexArrayOES();vx.bindVertexArrayOES(p[slot]);setup(p,ib)}
      const c=red?tex('#red',[235,15,20]):paint&&/car_\w+_color/.test(p.cn)?tex(paint):p.c;
      [c,p.nm,p.o].forEach((t,k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,t)});
      gl.drawElements(gl.TRIANGLES,ib.count,ib.type,0);
    }
  });
}
const CARS=[['taxi'],['sedan','silver','black','red','blue','white'],['suv','black','white','green','silver'],['coupe','red','yellow','blue','white'],['van','white','teal'],['bus','blue']];
const SIGNS=['sign_stop','sign_pedestrian','sign_speed_limit','sign_no_parking','sign_bus_stop','sign_no_standing','sign_do_not_enter','sign_road_work','sign_street_corner'];
const at=(name,x,y,z,yaw=0,s=1)=>{const M=models[name],far=Math.hypot(x-P.p[0],z-P.p[2]);if(M&&!(SH&&far>80))draw(M,trs([x,y,z],[0,Math.sin(yaw/2),0,Math.cos(yaw/2)],[s,s,s]),{low:far>45})};
art.draw=(vp,eye)=>{
  if(!art.ready)return;
  gl.useProgram(pr);gl.uniformMatrix4fv(um,false,vp);gl.uniform3fv(ue,eye);fx.use(pr);gl.uniform1f(UL.nf||(UL.nf=L('nf')),NIGHT);
  ['tc','tn','to'].forEach((n,i)=>gl.uniform1i(UL[n]||(UL[n]=L(n)),i));
  const now=performance.now()/1000,px=P.p[0],pz=P.p[2];
  const ci=Math.floor(px/S),cj=Math.floor(pz/S);
  for(let a=-3;a<4;a++)for(let b=-3;b<4;b++){
    const i=ci+a,j=cj+b,k=getBlock(i,j),dist=Math.hypot(i*S+55-px,j*S+55-pz);
    if(dist>=art.R)continue;
    gl.uniform1f(UL.lit||(UL.lit=L('lit')),1);for(const q of k.d){if(!visible(q.x,q.h/2,q.z,q.h*.75+30))continue;const M=models[`bld_${q.name}${dist<50?'':'_lod1'}`];if(M)draw(M,q.mat,{ns:q.ns})}
    gl.uniform1f(UL.lit,0);if(WORLD!='city'||dist>170)continue;
    const x=i*S,z=j*S,h=hash(i,j,40);if(!visible(x+55,5,z+55,90))continue;
    at('prop_street_lamp',x+19.5,0,z+55,-Math.PI/2);at('prop_street_lamp',x+55,0,z+19.5,Math.PI);
    at('prop_traffic_light',x+19,0,z+19,h<.5?Math.PI:Math.PI/2);at('prop_hydrant',x+20,0,z+40);at('prop_trash_can',x+20.5,0,z+70);
    at(SIGNS[h*9|0],x+20,0,z+85,0);
    if(h<.08)at('prop_transit_entrance',x+75,0,z+20.5,Math.PI/2);
    for(const t of k.t||[])at('prop_street_tree',t[0],0,t[1]);
  }
  cars.forEach((c,n)=>{if(WORLD=='canyon'||WORLD=='space')return;
    const x=c.axis?c.lane:c.t,z=c.axis?c.t:c.lane;if(Math.hypot(x-px,z-pz)>(SH?70:220))return;
    const v=CARS[n%11<6?n%11:n%5],paint=v.length>1?v[1+n%(v.length-1)]:null;
    const M=models['car_'+v[0]];c.model=M;if(!visible(x,2,z,9))return;if(M)draw(M,trs([x,0,z],c.axis?[0,c.dir>0?0:1,0,c.dir>0?1:0]:[0,c.dir*.7071,0,.7071]),{low:Math.hypot(x-px,z-pz)>35,paint:paint&&`car_${v[0]}_${paint}_color.jpg`});
  });
  // character: model and animation follow the movement mode
  const hs=Math.hypot(P.v[0],P.v[2]),wing=P.mode=='wing';
  const M=models[wing?'character_courier_wingsuit':'character_courier_grapple'];
  const clip=wing?'glide':P.mode=='swing'?'swing':P.mode=='grapple'?'aim_grapple':(P.mode=='ground'&&hs>1)||P.mode=='wall'?'run':'idle_hold_grapple';
  const w=world(M,M.anim[clip],P.mode=='wall'?P.walk*.3:now);
  const joints=new Float32Array(17*16);M.skin.joints.forEach((n,i)=>joints.set(mul(w[n],M.skin.inv.subarray(i*16,i*16+16)),i*16));
  const step1=Math.min(1,(now-(art.t||0))*12);art.t=now;
  if(art.pm===M)for(let i=0;i<joints.length;i++)joints[i]=art.prev[i]+(joints[i]-art.prev[i])*step1;art.pm=M;art.prev=joints;
  let F=P.mode=='wall'?[-P.n[0],0,-P.n[2]]:P.face,U=Y,o=add(P.p,Y,-.9);const size=.82;
  if(wing){
    const ys=M.skin.joints.map(n=>w[n][13]),zs=M.skin.joints.map(n=>w[n][14]),span=a=>Math.max(...a)-Math.min(...a),d=P.F||norm(P.v);
    const down=P.U?P.U.map(v=>-v):norm(add([0,-1,0],d,d[1]));
    if(span(zs)>span(ys)){F=d;U=down.map(v=>-v);o=add(P.p,U,-(Math.max(...ys)+Math.min(...ys))/2*size)}
    else{U=d;F=down;o=add(P.p,d,-.9*size)}
  }
  if(art.F){F=norm(add(art.F,sub(F,art.F),step1));U=norm(add(art.U,sub(U,art.U),step1))}art.F=F;art.U=U;
  const squash=1-.35*(P.land||0);P.land=Math.max(0,(P.land||0)-step1*.3);
  if(SH||view!=4)draw(M,basis(...[norm(cross(U,F)),U,F].map((a,i)=>a.map(v=>v*size*(i==1?squash:1))),o),{joints,red:true,tint:[1.15,1,1]});
  if(P.hook&&P.mode!='swing'){
    const a=add(P.p,Y,.5),d=sub(P.hook.p,a),z=norm(d),x=norm(cross(Math.abs(z[1])>.9?X:Y,z)),y=cross(z,x);
    if(models.grapple_cable_1m)draw(models.grapple_cable_1m,basis(x.map(v=>v*4),y.map(v=>v*4),d,a),{ns:[1/16,1/16,1/dot(d,d)]});
    if(models.grapple_hook_open)draw(models.grapple_hook_open,basis(x.map(v=>v*3),y.map(v=>v*3),z.map(v=>v*3),P.hook.p));
  }
  if(vx)vx.bindVertexArrayOES(null);
  for(let k=1;k<5;k++)gl.disableVertexAttribArray(k);
};
// textures for the ground, roofs and distant walls
['asphalt_color.jpg','sidewalk_color.jpg','roof_gravel_color.jpg','brick_red_color.jpg','limestone_color.jpg'].forEach((f,i)=>{
  const t=tex(f);gl.useProgram(prog);gl.uniform1i(gl.getUniformLocation(prog,'s'+i),3+i);gl.activeTexture(gl.TEXTURE3+i);gl.bindTexture(gl.TEXTURE_2D,t);
});
gl.activeTexture(gl.TEXTURE0);
const BLD=Object.keys(TIERS);
const names=[...BLD.flatMap(v=>[`bld_${v}`,`bld_${v}_lod1`]),'character_courier_grapple','character_courier_wingsuit',...CARS.map(v=>'car_'+v[0]),
  ...SIGNS,'prop_street_lamp','prop_traffic_light','prop_hydrant','prop_trash_can','prop_transit_entrance','prop_street_tree','grapple_cable_1m','grapple_hook_open'];
art.loading=Promise.all(names.map(load)).then(()=>art.ready=true).catch(e=>{art.error=e;console.error('models failed, using block graphics',e)});
})();
requestAnimationFrame(frame);
