/* Web swinging physics adapted from swingverse (src/game/motion/strand.js and motor.js).

MIT License

Copyright (c) 2026 Thompson Labs LLC

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const strand=(()=>{
const sm=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},G=23.5,LOOSE=3,OVER_MIN=8,OVER=.5;
let s=null;
const push=(a,k)=>{P.v=add(P.v,a,k)};
const below=(x,y,z)=>{let top=0;for(const b of near(x,z))if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.h<y&&b.h>top)top=b.h;return top};
function attach(anchor,h){s={age:0,len:len(sub(anchor,P.p)),course:h,back:false,loose:0,tension:0,peak:0}}
// the line's pull: only ever along the rope, so speed round the arc is kept
function pull(axis,dist,side,dt,cap){
  const radius=Math.sqrt(Math.max(0,s.len*s.len-side*dt*dt)),radial=dot(P.v,axis),load=clamp((dist-radius)/dt-radial,0,dt*cap);
  return{load,radial};
}
function step(I,m,dt){
  const anchor=P.hook.p,steerAmt=Math.min(1,len(m)),course=s.course;
  const heading=steerAmt>.05?norm(m):course;
  s.age+=dt;
  // bank the arc towards the stick
  const flat=Math.hypot(P.v[0],P.v[2]),fd=P.v[0]*heading[0]+P.v[2]*heading[2];
  const returning=P.v[0]*course[0]+P.v[2]*course[2]<0&&dot(heading,course)>0;
  if(steerAmt>.04&&!returning&&flat>2){
    const ang=Math.atan2(heading[0]*P.v[2]-heading[2]*P.v[0],fd),cap=1.05+.75*s.tension+1.4*sm(-fd/flat,0,.6);
    const yaw=clamp(ang*6,-cap,cap)*steerAmt*dt,c=Math.cos(yaw),q=Math.sin(yaw),v=P.v;
    P.v=[v[0]*c+v[2]*q,v[1],v[2]*c-v[0]*q];
    if(flat<28){const drive=Math.min(28-flat,dt*14*steerAmt);P.v[0]+=drive*P.v[0]/flat;P.v[2]+=drive*P.v[2]/flat}
  }
  P.v[1]-=G*dt;
  let axis=sub(anchor,P.p);const dist=len(axis),ahead=dot(axis,course);
  if(dist<4)return drop();
  if(axis[1]<.95){ // over the top: slack until it swings back under
    s.loose+=dt;axis=norm(axis);
    const radial=dot(P.v,axis),side=Math.max(0,dot(P.v,P.v)-radial*radial);
    if(s.loose>LOOSE||-axis[1]*dist>Math.max(OVER_MIN,OVER*s.len)&&P.v[1]>0&&radial<0)return drop();
    push(axis,pull(axis,dist,side,dt,Math.min(150,84+side/dist)).load);return;
  }
  s.loose=0;
  if(!s.back&&s.age>.35&&dot(P.v,course)<0)s.back=true;
  const help=s.back?0:1-sm(-ahead/dist,.38,.7);
  axis=norm(axis);
  const fast=sm(len(P.v),51,80),clear=Math.max(0,P.p[1]-.9-below(P.p[0],P.p[1],P.p[2]));
  const time=clear/Math.max(1,-P.v[1]),urgency=fast*(1-sm(time,.08,.34));
  const taut=sm(s.age+.055*urgency,.066-.056*fast,.18-.092*fast);
  // pump along the swing plane
  const plane=()=>{let t=add(course,sub(heading,course),steerAmt);t=add(t,axis,-dot(t,axis));return t};
  let tan=plane();tan=tan.map(v=>v/Math.max(.48,len(tan)));if(tan[1]<0)tan[1]*=.3;
  const across=Math.hypot(P.v[0],P.v[2]),power=3.4+15*(1-sm(across,13,34));
  if(s.back){const a=dot(P.v,tan);push(tan,Math.sign(a)*2.4*sm(Math.abs(a),1,6)*taut*dt)}
  else push(tan,power*help*taut*dt);
  // daylight under the boots at the bottom of the arc
  const lead=.52,surface=Math.max(below(P.p[0]+lead*P.v[0],P.p[1]+10,P.p[2]+lead*P.v[2]),below(P.p[0],P.p[1]+1,P.p[2]));
  const low=clamp((surface+4.6-(P.p[1]-.9)-P.v[1]*lead)/5,0,1);
  let hazard=0;
  for(let i=2;i<=4&&hazard<1;i++){const t=.23*i,y=P.p[1]-.9+t*(P.v[1]-7*t),roof=below(P.p[0]+t*P.v[0],y+13,P.p[2]+t*P.v[2]);if(roof>0)hazard=Math.max(hazard,1-sm(y-roof,1,5))}
  const lift=sm(axis[1],.08,.58);
  {
    const speed=len(P.v),radial=dot(P.v,axis),side=Math.sqrt(Math.max(0,speed*speed-radial*radial));
    const down=sm(side,.42*speed,.7*speed)*(1-low)*(1-hazard)*(1-fast);
    if(radial>0&&speed>6&&down>0&&P.v[1]<.25*speed&&ahead>0){ // soft catch: round onto the arc
      push(axis,-radial*(1-Math.exp(-dt*9))*down*taut);const k=speed/Math.max(1,len(P.v));P.v=P.v.map(v=>v*k);
    }
    const heavy=P.v[1]<0?.6+.25*(P.flow||0):-.16*sm(P.v[1],0,9);
    P.v[1]-=G*heavy*help*taut*dt*(1-low);
  }
  const drive=1.8,takeUp=Math.max(drive+(31-drive)*low,38*hazard),reel=takeUp*lift*sm(ahead,-12,5)*taut;
  s.len=Math.max(3,dist-.75,Math.min(s.len,dist)-reel*dt);
  const r2=dot(P.v,axis),side2=Math.max(0,dot(P.v,P.v)-r2*r2);
  const base=Math.min(150,84+side2/dist),reserve=P.v[1]<0?Math.min(1400,P.v[1]*P.v[1]/Math.max(4,clear-7)):0;
  const cap=base+fast*(Math.max(260+side2/dist,reserve)-base);
  const load=pull(axis,dist,side2,dt,cap).load*taut,work=-load*(2*r2+load);
  push(axis,load);
  if(fast&&work>0&&P.v[1]<0){const t=norm(plane()),a=dot(P.v,t);push(t,Math.min(Math.sqrt(a*a+work*fast*.93)-Math.abs(a),dt*(340+450*urgency)))}
  if(steerAmt>.05){ // cancel an off-centre anchor's sideways pull
    const off=heading[0]*P.v[2]-heading[2]*P.v[0],lim=Math.max(0,dot(P.v,heading))*.05+.35;
    if(Math.abs(off)>lim){
      let t=[-heading[2],0,heading[0]];t=add(t,axis,-dot(t,axis));
      const delta=(clamp(off,-lim,lim)-off)/Math.max(.06,dot(t,t));
      const held=sm(dot(P.v,heading)/Math.max(1,Math.hypot(P.v[0],P.v[2])),.72,.96),turn=(38+112*held+fast*230)*dt;
      push(t,clamp(delta,-turn,turn)*steerAmt);
    }
  }
  s.tension+=(clamp((load/dt+reel)*.022,0,1)-s.tension)*(1-Math.exp(-dt*14));
  s.peak=Math.max(s.tension,s.peak-dt*1.4);
}
function drop(){P.mode='air';P.hook=null}
// timed release: early on the upswing throws you forward, late throws you up
function release(){
  const speed=len(P.v),across=Math.hypot(P.v[0],P.v[2]),angle=Math.atan2(P.v[1],across);
  const loaded=sm(s.age,.102,.285)*sm(Math.max(s.tension,s.peak),.08,.54)*sm(speed,13,31)*sm(across,8,19);
  const weight=loaded*sm(angle,-.22,.195),quality=loaded*sm(angle,.02,.2)*(1-.45*sm(angle,.8,1.2));
  const rush=sm(speed,57,97),limit=.99-.246*rush,late=sm(angle,.16,.42);
  const tip=weight*clamp((limit-angle)*.8,0,.04+.29*late+.028*rush),kick=quality*(2+.1*Math.min(speed,60))*(1-.6*late)*(1-rush);
  if(speed>1&&across>.1){
    const out=speed+kick,travel=out*Math.cos(angle+tip)/across;
    P.v=[P.v[0]*travel,out*Math.sin(angle+tip),P.v[2]*travel];
  }
  if(s.age>.3||loaded>0){const gain=(quality-.42)*.46;P.flow=gain>0?Math.min(1,(P.flow||0)+gain):Math.max(0,(P.flow||0)+gain)}
  P.v[1]=Math.min(P.v[1],20);P.fromSwing=true;
  drop();
}
return{attach,step,release};
})();
