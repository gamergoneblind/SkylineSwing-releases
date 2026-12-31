// Select opens a list of generated challenges, read aloud as you move through it
const menu=(()=>{
let open=false,held=false,sel=0,list=[],run=null,prev={},note='',noteT=0;
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function speak(text){
  if(window.AndroidTTS)AndroidTTS.speak(text);
  else if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text))}
}
const pick=a=>a[R(0,a.length-1)];
// [id, goal range, step, wording, unit, best single value instead of a running total]
const GOALS=[['ring',8,22,1,n=>`fly through ${n} rings`,'rings'],['pts',40,140,100,n=>`score ${n} close-flying points`,'points'],
  ['mph',44,57,5,n=>`hit ${n} miles per hour`,'mph',1],['high',8,26,100,n=>`climb to ${n} meters`,'m high',1],
  ['glide',15,50,100,n=>`glide ${n} meters`,'m glided'],['swung',8,20,1,n=>`start ${n} web swings`,'swings'],
  ['flip',4,11,1,n=>`do ${n} rolls or loops`,'stunts'],['low',6,20,100,n=>`fly ${n} meters below 40 meters high`,'m low'],
  ['climb',15,45,10,n=>`climb ${n} meters up walls`,'m climbed'],['grab',6,18,1,n=>`fire the grappling hook ${n} times`,'grapples'],
  ['pass',8,30,1,n=>`buzz past ${n} pedestrians at speed`,'walkers'],['token',2,6,1,n=>`collect ${n} rooftop tokens`,'tokens'],
  ['upside',10,40,1,n=>`fly upside down for ${n} seconds`,'s inverted']];
const RULES=[['ground','without touching the ground',s=>s.mode=='ground'],['wall','without touching a wall',s=>s.mode=='wall'],
  ['boost','without using boost',s=>P.turbo],['hook','without the grappling hook',s=>s.grab>0],
  ['roof','while staying under 250 meters',s=>s.height>250],['stall','without ever stalling',s=>P.stall]];
const FIRST=['Midnight','Reckless','Neon','Savage','Iron','Ghost','Turbo','Vertigo','Rogue','Electric','Golden','Crimson','Phantom','Wild'];
const LAST=['Gauntlet','Run','Trial','Circuit','Rampage','Dare','Rush','Odyssey','Frenzy','Protocol','Sprint','Showdown','Ascent','Heist'];
function make(){
  const goals=[],want=Math.random()<.35?3:2;
  while(goals.length<want){const g=pick(GOALS);if(!goals.some(q=>q.id==g[0]))goals.push({id:g[0],goal:R(g[1],g[2])*g[3],label:g[4],unit:g[5],peak:g[6]})}
  const has=id=>goals.some(g=>g.id==id),ok=RULES.filter(([id])=>!(id=='wall'&&has('climb'))&&!(id=='hook'&&has('grab'))&&!(id=='roof'&&has('high'))&&!(id=='ground'&&has('climb')));
  const rule=Math.random()<.75?pick(ok):null;
  const text=goals.map(g=>g.label(g.goal)).join(', and ')+(rule?', '+rule[1]:'');
  return{name:`${pick(FIRST)} ${pick(LAST)}`,text:text[0].toUpperCase()+text.slice(1),goals,rule,time:600};
}
const generate=()=>{list=[];while(list.length<5){const c=make();if(!list.some(q=>q.name==c.name))list.push(c)}};
const el=document.createElement('div');el.id='menu';document.body.appendChild(el);
const items=()=>[...list.map(c=>({label:c.name,text:c.text,go:()=>start(c)})),
  {label:'New list',text:'Generate new challenges',go:()=>{generate();sel=0;show(true)}},
  {label:'New map',text:'Build a different city',go:()=>{newMap();close()}},
  ...(run?[{label:'Stop challenge',text:`Quit ${run.c.name}`,go:()=>{run=null;close()}}]:[]),
  {label:'Close',text:'Return to the game',go:()=>close()}];
function show(say){
  const all=items();sel=(sel+all.length)%all.length;
  el.innerHTML='<h2>Challenges</h2>'+all.map((a,i)=>`<div class="${i==sel?'sel':''}" data-i="${i}"><b>${a.label}</b><small>${a.text}</small></div>`).join('');
  el.querySelector('.sel').scrollIntoView({block:'nearest'});
  if(say){tone(700,900,.06,.06,'triangle');speak(all[sel].label+'. '+all[sel].text)}
}
function openMenu(){audio();if(!list.length)generate();open=true;sel=0;paused=true;P.wasJump=P.jumpHeld=false;P.armed=false;el.style.display='block';show(true)}
function close(){open=false;held=true;paused=false;el.style.display='none';if(window.AndroidTTS)AndroidTTS.speak('');else if(window.speechSynthesis)speechSynthesis.cancel()}
function start(c){run={c,left:c.time,val:c.goals.map(()=>0),mode:P.mode,at:[...P.p],down:false,boost:0,seen:new Set(),tok:got.size,was:false};close();speak(c.text+'. Go!');tone(500,1000,.3,.14,'triangle')}
el.onpointerdown=e=>{const d=e.target.closest('[data-i]');if(d){sel=+d.dataset.i;items()[sel].go()}};
// progress is measured from what the player is doing each frame
let ringWas=0,runWas=0,last=performance.now();
const base=scene;
scene=function(){
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  const ring=ringT>ringWas?1:0;ringWas=ringT;
  const pts=Math.max(0,score_()-runWas);runWas=score_();
  if(run&&!open){
    let flip=0;const uy=P.mode=='wing'&&P.U?P.U[1]:1;if(uy<-.8)run.down=true;else if(run.down&&uy>.8){run.down=false;flip=1}
    const moved=Math.min(40,len(sub(P.p,run.at))),dy=P.p[1]-run.at[1];run.at=[...P.p];
    const wing=P.mode=='wing',height=P.p[1]-.9,speed=len(P.v),hooked=P.mode=='grapple'||P.boost>0;
    let pass=0;if(speed>25&&height<6)for(const q of peds){const x=q.a?q.lane:q.t,z=q.a?q.t:q.lane;if(Math.abs(x-P.p[0])<6&&Math.abs(z-P.p[2])<6&&!run.seen.has(q)){run.seen.add(q);pass++}}
    const s={mode:P.mode,height,grab:hooked&&!run.hooked?1:0,ring,pts,flip,pass,mph:wing?speed*2.237:0,high:height,glide:wing?moved:0,
      swung:P.mode=='swing'&&run.mode!='swing'?1:0,low:wing&&height<40?moved:0,climb:P.mode=='wall'&&dy>0?dy:0,token:Math.max(0,got.size-run.tok),upside:wing&&uy<-.5?dt:0};
    run.hooked=hooked;run.mode=P.mode;run.tok=got.size;run.left-=dt;
    const broke=!!(run.c.rule&&run.c.rule[2](s));
    if(broke){if(run.val.some(v=>v>0)&&!run.was){note='Rule broken: progress reset';noteT=2;tone(200,100,.3,.15,'square');speak('Rule broken. Progress reset.')}run.val=run.val.map(()=>0)}
    else run.c.goals.forEach((g,n)=>run.val[n]=g.peak?Math.max(run.val[n],s[g.id]):run.val[n]+s[g.id]);
    run.was=broke;
    const done=run.c.goals.every((g,n)=>run.val[n]>=g.goal);
    if(done||run.left<=0){
      note=done?`${run.c.name} complete!`:`${run.c.name} over`;noteT=4;speak(note);
      if(done)[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.3,.14,'triangle'),i*100));else tone(220,110,.5,.12,'square');
      run=null;generate();
    }
  }
  noteT-=dt;
  text['goal']=noteT>0?note:run?run.c.goals.map((g,n)=>`${Math.min(g.goal,run.val[n])|0}/${g.goal} ${g.unit}`).join('  •  '):'';
  return base();
};
return{
  open:openMenu,
  // returns true while the menu owns the controller
  input(B){
    const now={up:B(12),down:B(13),a:B(0),b:B(1),sel:B(8)},hit=k=>now[k]&&!prev[k];
    if(open){
      if(hit('up')){sel--;show(true)}else if(hit('down')){sel++;show(true)}
      else if(hit('a'))items()[sel].go();else if(hit('b')||hit('sel'))close();
    }else if(hit('sel'))openMenu();
    if(held&&!Object.values(now).some(v=>v))held=false;
    prev=now;return open||held;
  }
};
})();
