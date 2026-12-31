// extras layered on top of the game: birds, helicopters, wind trails, landing dust, fly-by whoosh
(()=>{
const base=scene,flocks=new Map(),trail=[],dust=[],helis=[{x:220,z:330,h:300,p:0},{x:-440,z:-220,h:390,p:3}];
let last=performance.now(),whoosh=0,was='air',fall=0;
scene=function(){
  const o=base(),now=performance.now(),dt=Math.min(.05,(now-last)/1000),t=now/1000,p=P.p,speed=len(P.v);last=now;
  // birds lift off rooftops as you come close
  const i=Math.floor(p[0]/S),j=Math.floor(p[2]/S);
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){
    const k=getBlock(i+a,j+b),r=k.b[0],key=SEED+':'+k.key;if(!r||hash(k.i,k.j,90)>.45)continue;
    let f=flocks.get(key);if(!f){if(flocks.size>60)flocks.clear();flocks.set(key,f={x:(r.x0+r.x1)/2,y:r.h+.4,z:(r.z0+r.z1)/2,go:0})}
    if(!f.go&&Math.hypot(f.x-p[0],f.y-p[1],f.z-p[2])<35){f.go=t;tone(2600,3400,.12,.05);hiss(2500,900,.5,.15)}
    const age=f.go?t-f.go:0;if(age>9){if(Math.hypot(f.x-p[0],f.z-p[2])>120)f.go=0;continue}
    for(let n=0;n<7;n++){
      const g=n*2.4,c=[f.x+Math.cos(g)*(2+age*(5+n%3)),f.y+age*(3+n%4*.6),f.z+Math.sin(g)*(2+age*(5+n%3))],flap=age?Math.sin(t*16+n)*.18:0;
      box(o,c,[.18,.18,.4],[.2,.2,.24]);for(const s of[-1,1])box(o,[c[0]+s*.25,c[1]+flap,c[2]],[.35,.05,.2],[.55,.55,.6]);
    }
  }
  // helicopters circling over the skyline, with blinking lights
  for(const h of helis){
    if(Math.hypot(h.x-p[0],h.z-p[2])>800){h.x=p[0]+400;h.z=p[2]+300}
    const a=t*.12+h.p,F=[-Math.sin(a),0,Math.cos(a)],B=[cross(Y,F),Y,F],c=[h.x+Math.cos(a)*130,h.h,h.z+Math.sin(a)*130],s=t*22;
    box(o,c,[2.4,2,5],[.12,.2,.35],0,B);box(o,add(c,F,-5),[.5,.5,6],[.12,.2,.35],0,B);
    box(o,add(c,Y,1.4),[11,.12,.5],[.08,.08,.08],0,[[Math.cos(s),0,Math.sin(s)],Y,[-Math.sin(s),0,Math.cos(s)]]);
    if(t%1<.5)box(o,add(c,Y,-1.2),[.5,.5,.5],[1,.15,.1],4);
  }
  // wingtip wind trails at high speed
  // red near a stall, green in the middle, bright pink at top speed
  const mix=(a,b,k)=>a.map((v,n)=>v+(b[n]-v)*clamp(k,0,1)),RED=[.8,-.06,-.06],GREEN=[0,.85,.1],PINK=[1,0,.36];
  const tint=speed<70?mix(RED,GREEN,(speed-35)/20):mix(GREEN,PINK,(speed-95)/25);
  if(P.mode=='wing'){const d=norm(P.v),side=norm(cross(P.F||d,P.U||Y));trail.push([add(p,side,1.3),add(p,side,-1.3)]);if(trail.length>14)trail.shift()}else trail.shift();
  for(let n=1;n<trail.length;n++)for(let s=0;s<2;s++){
    const a=trail[n-1][s],d=sub(trail[n][s],a),l=len(d);if(l<.01||l>25||len(sub(a,p))>8)continue;
    const w=norm(d),q=norm(cross(Math.abs(w[1])>.9?X:Y,w)),thick=.08*n/trail.length;
    box(o,add(a,d,.5),[thick,thick,l],tint,4,[q,cross(w,q),w]);
  }
  // dust burst on hard landings
  if(P.mode=='ground'&&was!='ground'&&fall>28){hiss(600,80,.5,.5,'lowpass');for(let n=0;n<18;n++)dust.push({p:[p[0],p[1]-.7,p[2]],v:[Math.cos(n)*(5+n%4),1+n%3,Math.sin(n)*(5+n%4)],t:.8})}
  was=P.mode;fall=-P.v[1];
  for(let n=dust.length-1;n>=0;n--){const q=dust[n];q.t-=dt;if(q.t<=0){dust.splice(n,1);continue}q.p=add(q.p,q.v,dt);const s=.5*q.t;box(o,q.p,[s,s,s],[.7,.66,.58])}
  // whoosh when you shave past a wall
  whoosh-=dt;
  if(speed>35&&whoosh<=0&&near(p[0],p[2]).some(b=>p[1]<b.h&&Math.hypot(Math.max(b.x0-p[0],0,p[0]-b.x1),Math.max(b.z0-p[2],0,p[2]-b.z1))<6)){whoosh=.7;hiss(300,2400,.35,.4)}
  return o;
};
})();
