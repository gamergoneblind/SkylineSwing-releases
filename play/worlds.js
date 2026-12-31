// space, its portals, and the canyon and suburb worlds. Same road grid as the city, so walkers, rings and physics all apply.
const PORTALS=[{w:'city',name:'New York City',c:[.1,.35,1],o:[-260,0,420]},{w:'canyon',name:'Canyon Woods',c:[.1,1,.2],o:[0,90,540]},{w:'suburb',name:'Suburbs',c:[1,.85,0],o:[260,-70,420]}];
let spaceAt=[0,1000,0],bannerT=0;
function worldBlock(k,i,j){
  let n=0;const r=()=>hash(i,j,200+n++),x=i*S+23,z=j*S+23,m=k.m;k.s=[];k.t=[];
  const put=(c,s,col,type=0)=>m.push([c,s,col,type]);
  const solid=(x0,z0,w,d,h,col)=>{k.b.push({x0,x1:x0+w,z0,z1:z0+d,h});put([x0+w/2,h/2,z0+d/2],[w,h,d],col)};
  const post=(px,pz,w,h)=>k.s.push({x0:px-w,x1:px+w,z0:pz-w,z1:pz+w,y0:0,y1:h});
  const tree=(px,pz,s,pine)=>{put([px,2*s,pz],[.8*s,4*s,.8*s],[.32,.2,.1]);
    for(let t=0;t<(pine?3:1);t++)put([px,(4.5+t*2.2)*s,pz],pine?[(5-t*1.4)*s,2.4*s,(5-t*1.4)*s]:[5*s,4*s,5*s],[.08,.3+r()*.2,.14]);post(px,pz,.5*s,4*s)};
  if(WORLD=='canyon'){
    put([x+32,.05,z+32],[64,.1,64],[.2+r()*.1,.34+r()*.1,.14]);
    const kind=r();
    if(kind<.68){ // layered mesa or peak
      let w=40+r()*24,h=0;const ox=x+(64-w)*r(),oz=z+(64-w)*r(),top=40+r()*r()*(120+220*hash(i>>2,j>>2,7)),layers=2+(r()*3|0);
      for(let l=1;l<=layers;l++){const cut=(l-1)*w*.11,sh=r()*.08;h=top*l/layers;
        solid(ox+cut,oz+cut,w-cut*2,w-cut*2,h,[.66+sh-l%2*.1,.34+sh-l%2*.06,.19+sh*.5]);}
      if(top>190)put([ox+w/2,h+3,oz+w/2],[w*.4,6,w*.4],[.93,.95,.98]);
    }
    for(let t=0,c=kind<.68?5:22;t<c;t++){const px=x+r()*64,pz=z+r()*64;if(!k.b.some(b=>px>b.x0-2&&px<b.x1+2&&pz>b.z0-2&&pz<b.z1+2))tree(px,pz,.8+r()*1.4,true)}
  }else{
    put([x+32,.05,z+32],[64,.1,64],[.28,.56,.2]);
    const WALL=[[.92,.9,.82],[.55,.72,.85],[.95,.78,.5],[.75,.4,.35],[.65,.8,.6]],ROOF=[[.4,.14,.1],[.18,.2,.26],[.33,.24,.18]];
    const pond=r()<.12;if(pond){put([x+32,.15,z+32],[40,.1,34],[.15,.45,.75]);for(let t=0;t<6;t++)tree(x+4+r()*8,z+4+r()*56,.9)}
    else for(let a=0;a<2;a++)for(let b=0;b<2;b++){
      const w=15+r()*6,d=13+r()*5,h=6+(r()<.4?5:0),hx=x+6+a*33,hz=z+6+b*33,wall=WALL[r()*5|0],roof=ROOF[r()*3|0];
      solid(hx,hz,w,d,h,wall);
      for(let t=0;t<3;t++){const in_=t*d*.16;solid(hx-.6,hz-.6+in_,w+1.2,d+1.2-in_*2,h+1.3*(t+1),roof)}
      const fz=b?hz+d+.05:hz-.05;put([hx+w/2,1.5,fz],[1.8,3,.2],[.3,.16,.08]);
      for(const s of[.2,.8])put([hx+w*s,2.4,fz],[2.6,1.8,.2],NIGHT>.5?[1,.85,.45]:[.3,.45,.62],NIGHT>.5?4:0);
      put([hx+w-2,h+4,hz+d/2],[1.4,3,1.4],[.45,.2,.15]);
      const fx0=a?hx+w+3:hx-3;put([fx0,.6,hz+d/2],[.25,1.2,d+6],[.95,.95,.92]);k.s.push({x0:fx0-.2,x1:fx0+.2,z0:hz-3,z1:hz+d+3,y0:0,y1:1.2});
      if(r()<.7)tree(hx+r()*w,b?hz-4:hz+d+4,.9);
    }
  }
  if(k.b.length&&r()<.08&&!got.has(k.key)){const b=k.b[k.b.length-1];k.tok=[(b.x0+b.x1)/2,b.h+2,(b.z0+b.z1)/2]}
}
function banner(t){const e=$('banner');e.textContent=t;bannerT=3;e.style.opacity=1}
function travel(w){
  WORLD=w;for(const c of chunks.values())gl.deleteBuffer(c.buf);chunks.clear();blocks.clear();nears.clear();job=null;ringKey='';movers=[];
  P.hook=null;P.boost=0;P.stall=false;P.fromSwing=false;P.mode='wing';P.F=null;P.nose=null;cam.yaw=0;cam.pitch=0;
  if(w=='space'){P.p=[0,1000,0];spaceAt=[0,1000,0];P.v=[0,0,80];banner('Space: fly through a portal')}
  else{P.p=[0,650,0];P.v=[0,0,70];cam.pitch=-.15;stream(25);banner(PORTALS.find(q=>q.w==w).name)}
  sfx('gust',.9);sfx('confirm',.6,1.2,.1);
}
const portalAt=q=>add(spaceAt,q.o);
function spaceStep(I,dt){
  P.mode='wing';steer(-I.x*1.5*dt,-I.y*1.1*dt,0);
  let s=len(P.v);s+=P.turbo?80*dt:(80-s)*Math.min(1,dt);s=Math.min(s,260);
  P.v=norm(add(norm(P.v),lookDir(),Math.min(1,4*dt))).map(v=>v*s);P.p=add(P.p,P.v,dt);
  for(const q of PORTALS)if(len(sub(P.p,portalAt(q)))<38){travel(q.w);return}
  if(len(sub(P.p,spaceAt))>1100){spaceAt=add(P.p,norm(P.v),120)} // portals stay within reach
}
function drawPortals(o){
  const t=performance.now()/1000;
  for(const q of PORTALS){
    const c=portalAt(q),F=norm(sub(c,spaceAt)),R=norm(cross(Y,F)),U=cross(F,R);
    for(const[rad,count,thick,spin]of[[42,24,5,.3],[30,16,2.4,-1],[18,10,1.6,2]])for(let n=0;n<count;n++){
      const a=n*6.283/count+t*spin,d=add(add([0,0,0],R,Math.cos(a)),U,Math.sin(a)),tan=add(add([0,0,0],R,-Math.sin(a)),U,Math.cos(a));
      box(o,add(c,d,rad),[rad*4.8/count,thick,thick],q.c,4,[tan,d,F]);
    }
  }
}
