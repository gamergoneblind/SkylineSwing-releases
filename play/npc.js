// neon street dancers: cap, headphones, hoodie, baggy pants, sneakers. Built once, drawn per walker.
const npc=(()=>{
const DARK=[-.05,-.045,.02],STOPS=[[0,[1,.4,-.06]],[.5,[1,-.06,.25]],[.95,[.9,-.06,.75]],[1.3,[.4,-.06,1]],[1.75,[-.06,.6,1]]];
const hue=y=>{let i=1;while(i<STOPS.length-1&&y>STOPS[i][0])i++;const[a,p]=STOPS[i-1],[b,q]=STOPS[i],k=clamp((y-a)/(b-a),0,1);return p.map((v,n)=>v+(q[n]-v)*k)};
function frame(phase,lite){
  const o=[],line=(a,b,col,w=.028)=>{const d=sub(b,a),f=norm(d),r=norm(cross(Math.abs(f[1])>.9?X:Y,f));box(o,add(a,d,.5),[w,w,len(d)],col||hue((a[1]+b[1])/2),4,[r,cross(f,r),f])};
  const path=(pts,col)=>{for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],col)};
  const ring=(c,r,axis,col,n=10,from=0,to=6.283)=>{if(lite)n=Math.max(3,n>>1);const pts=[];for(let i=0;i<=n;i++){const t=from+(to-from)*i/n,u=Math.cos(t)*r,v=Math.sin(t)*r;pts.push(axis==0?[c[0],c[1]+v,c[2]+u]:axis==1?[c[0]+u,c[1],c[2]+v]:[c[0]+u,c[1]+v,c[2]])}path(pts,col)};
  const sw=Math.sin(phase)*.22;
  // head, cap with brim, headphones
  box(o,[0,1.43,0],[.34,.34,.32],DARK,4);ring([0,1.43,.17],.2,2,null,12);ring([0,1.55,0],.22,1,null,12);
  ring([0,1.55,0],.22,0,null,8,0,3.142);ring([0,1.55,0],.22,2,null,8,0,3.142);
  path([[-.18,1.56,.14],[-.14,1.55,.38],[.14,1.55,.38],[.18,1.56,.14]],[1,-.06,.6]);
  for(const s of[-1,1]){ring([s*.23,1.42,0],.09,0,[-.06,.75,1]);ring([s*.23,1.42,0],.045,0,[.6,.8,1],6)}
  // hoodie
  box(o,[0,.99,0],[.38,.46,.2],DARK,4);
  for(const z of[-.12,.12])path([[-.22,1.22,z],[.22,1.22,z],[.2,.74,z],[-.2,.74,z],[-.22,1.22,z]]);
  for(const s of[-1,1]){
    const a=sw*-s,elbow=[s*.38,.98,a*.5],hand=[s*.48,.8,a];path([[s*.22,1.2,0],elbow,hand]);path([[s*.2,1.02,0],[s*.33,.9,a*.5],[s*.44,.76,a]]);ring(hand,.045,2,null,6);
    // baggy legs and sneakers
    const l=sw*s,lift=Math.max(0,Math.cos(phase)*s)*.1,knee=[s*.2,.45+lift*.5,l*.6],foot=[s*.19,.12+lift,l];
    line([s*.1,.74,0],knee,DARK,.17);line(knee,foot,DARK,.14);
    path([[s*.21,.74,0],[s*.32,.45+lift*.5,l*.6],[s*.25,.17+lift,l],[s*.12,.17+lift,l],[s*.09,.45+lift*.5,l*.6],[s*.02,.66,0]]);
    for(const x of[-.09,.09])path([[foot[0]+x,.03+lift,l-.1],[foot[0]+x,.03+lift,l+.19],[foot[0]+x,.1+lift,l+.17],[foot[0]+x,.17+lift,l-.08],[foot[0]+x,.03+lift,l-.1]],[1,.45,-.06]);
    line([foot[0]-.09,.03+lift,l+.19],[foot[0]+.09,.03+lift,l+.19],[1,.8,.5]);
  }
  return o;
}
const all=[],ranges=[];
for(let i=0;i<16;i++){const f=frame((i&7)*Math.PI/4,i>7);ranges.push([all.length/10,f.length/10]);all.push(...f)}
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(all),gl.STATIC_DRAW);
const M=new Float32Array(16),t4=new Float32Array(16);
return{draw(vp){
  if(WORLD=='space')return;draw(buf,0);const tl=gl.getUniformLocation(prog,'tn');gl.uniform3f(tl,...(WORLD=='canyon'?[.5,1.3,.5]:WORLD=='suburb'?[1.3,1.2,.5]:[1,1,1]));const now=performance.now()/1000;
  for(const q of peds){
    const x=q.a?q.lane:q.t,z=q.a?q.t:q.lane;
    if(Math.abs(x-P.p[0])+Math.abs(z-P.p[2])>150||!visible(x,1,z,2))continue;
    const d=q.s>0?1:-1,fx_=q.a?0:d,fz=q.a?d:0;
    M.set([fz,0,-fx_,0,0,1,0,0,fx_,0,fz,0,x,0,z,1]);
    for(let c=0;c<16;c+=4)for(let r=0;r<4;r++)t4[c+r]=vp[r]*M[c]+vp[4+r]*M[c+1]+vp[8+r]*M[c+2]+vp[12+r]*M[c+3];
    gl.uniformMatrix4fv(uM,false,t4);
    const[first,count]=ranges[(Math.floor(now*Math.abs(q.s)*7+q.lane)&7)+(Math.hypot(x-P.p[0],z-P.p[2])>35?8:0)];gl.drawArrays(gl.TRIANGLES,first,count);
  }
  gl.uniformMatrix4fv(uM,false,vp);gl.uniform3f(tl,1,1,1);
}};
})();
