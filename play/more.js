// character voice: MUTED in v3.5.3 at sir's request. The downloaded free
// voice clips (see CREDITS.txt) are kept in sfx/ but never played: line()
// is a no-op, so no voice sound and no wind ducking. All other recorded
// sound effects are unchanged. To unmute, restore the line() body.
(()=>{
let lastVoice=-99999;
function line(names,vol=1.15,duckMs=2600,minGap=1200){return; /* voice muted */}
const grunt=(big=0)=>line(['voice_grunt1','voice_grunt2'],big?1.25:1.05,0,300),
  effort=()=>line(['voice_effort1','voice_effort2'],1.1,0,500),
  oof=()=>line(['voice_oof1','voice_oof2'],1.3,900,600),
  whoo=()=>line(['voice_whoo'],1.2,1200,1200),
  yeah=()=>line(['voice_yeah'],1.2,1200,2500),
  bored=()=>line(['voice_bored1','voice_bored2'],1.1,3200),          // yawn / tired breathing, idle 15s
  flyHappy=()=>line(['voice_fly1','voice_fly2'],1.2,2200),          // laugh / happy yell, occasional while flying
  boostScream=()=>line(['voice_boost1','voice_boost2'],1.35,2000);  // yell, long boost
const jump0=jump,attach0=attach,fire0=fire,swing0=swing,coin0=coin,record0=record;
jump=c=>{if(P.mode=='ground'||P.mode=='wall')grunt(c>.5?1:0);jump0(c)};
attach=(n,b)=>{if(P.mode!='wall')grunt();attach0(n,b)};
fire=()=>{const m=P.mode;fire0();if(P.mode=='grapple'||P.boost>0)effort()};
swing=()=>{const m=P.mode;swing0();if(P.mode=='swing'&&m!='swing')whoo()};
coin=c=>{coin0(c);if(c>=.85)yeah()};
record=()=>{record0();yeah()};
let still=0,turbo=false,last=performance.now(),at=[0,0,0],wasMode='',fallPeak=0,flyTime=0,nextFly=25+Math.random()*20,turboTime=0,screamed=false;
const base=scene;
scene=function(){
  const o=base(),now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  still=started&&(P.mode=='ground'||P.mode=='wall')&&len(sub(P.p,at))<.03&&!P.jumpHeld?still+dt:0;at=[...P.p];
  if(still>15){still=0;bored()}
  // boost scream: only after accelerating on boost/turbo for a long stretch, once per boost run
  if(P.turbo){turboTime+=dt;if(turboTime>=3.5&&!screamed){screamed=true;boostScream()}}
  else{turboTime=0;screamed=false}
  turbo=P.turbo;
  // happy flying line every now and again (25-45s of fast flying), never constant, not on ground/idle
  if(started&&(P.mode=='wing'||P.mode=='swing')&&len(P.v)>28){flyTime+=dt;
    if(flyTime>=nextFly){flyTime=0;nextFly=25+Math.random()*20;flyHappy()}}
  // hard landing: track fastest fall, grunt/oof when hitting the ground
  if(P.mode=='air'||P.mode=='wing')fallPeak=Math.max(fallPeak,-P.v[1]);
  if(P.mode=='ground'&&wasMode!='ground'&&wasMode){if(fallPeak>26)oof();else if(fallPeak>15)grunt(1);fallPeak=0}
  wasMode=P.mode;
  if(NIGHT>.2){
    const i=Math.floor(P.p[0]/S),j=Math.floor(P.p[2]/S);
    for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){
      const x=(i+a)*S,z=(j+b)*S;if(!visible(x+55,8,z+55,90))continue;
      box(o,[x+17,8.5,z+55],[1.3,.4,.7],[1,.82,.45],4);box(o,[x+55,8.5,z+17],[.7,.4,1.3],[1,.82,.45],4);
      box(o,[x+19,6,z+19],[.5,.5,.5],Math.floor(now/6000+i+a)%2?[1,.12,.08]:[.1,1,.35],4);
    }
    for(const c of cars){
      const x=c.axis?c.lane:c.t,z=c.axis?c.t:c.lane;if(Math.abs(x-P.p[0])+Math.abs(z-P.p[2])>220)continue;
      const F=c.axis?[0,0,c.dir]:[c.dir,0,0],B=[cross(Y,F),Y,F];
      for(const s of[-.7,.7]){const m=add([x,.8,z],B[0],s);box(o,add(m,F,2.4),[.35,.25,.1],[1,.95,.75],4,B);box(o,add(m,F,-2.4),[.35,.2,.1],[1,.05,.03],4,B)}
    }
  }
  return o;
};
})();
