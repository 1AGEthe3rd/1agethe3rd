const W=640,H=320, green='#1bfd9c',white='#e8fff8',danger='#ff927c';
const games=[
 {name:'Space Runner',help:'Drag or use arrows to dodge asteroids.'},
 {name:'Runner',help:'Tap or press Space to jump over barriers.'},
 {name:'Rain Catcher',help:'Drag or use ← → to catch green drops. Avoid red.'}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const random=(a,b)=>a+Math.random()*(b-a);

export function arcade(root,signal,ready){
 const $=s=>root.querySelector(s), canvas=$('#game'), c=canvas.getContext('2d');
 const keys=new Set(),choices=[...root.querySelectorAll('#choices button')];
 let mode=-1,over=false,x,y,vy,time,score,best,spawn,things,target,frame,last,travel;
 const records=games.map((_,i)=>{try{return Number(localStorage.getItem('studio.arcade.'+i))||0}catch{return 0}});
 const stars=Array.from({length:58},()=>[random(0,W),random(0,H),random(.2,1)]);
 function line(points,color=green,fill=false,width=2){
  c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
  if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function save(){
  if(mode>=0&&best>records[mode]){
   records[mode]=best;
   try{localStorage.setItem('studio.arcade.'+mode,best)}catch{}
  }
 }
 function points(n){
  score=Math.floor(n);best=Math.max(best,score);
  $('#score').textContent=score;$('#best').textContent=best;
 }
 function stop(){
  save();cancelAnimationFrame(frame);keys.clear();target=null;things=[];mode=-1;
 }
 function play(id){
  stop();mode=id;over=false;time=travel=vy=0;spawn=.3;last=0;
  best=records[id];points(0);
  x=id===2?320:94;y=[160,262,270][id];
  root.classList.add('playing');$('#session').hidden=false;
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(Number(b.dataset.game)===id)));
  canvas.setAttribute('aria-label','1AGE '+games[id].name+'. '+games[id].help);
  $('#hint').textContent=games[id].help;
  canvas.focus({preventScroll:true});draw();frame=requestAnimationFrame(loop);
 }
 function close(){
  stop();$('#session').hidden=true;root.classList.remove('playing');
  choices.forEach(b=>b.setAttribute('aria-pressed','false'));
  if(ready())$('#enter').focus({preventScroll:true});else choices[0].focus({preventScroll:true});
 }
 function fail(){
  over=true;save();keys.clear();target=null;
  $('#hint').textContent='Tap the game or press Space to restart.';
 }
 function jump(){if(y>=262)vy=-650}
 function aim(e){
  const r=canvas.getBoundingClientRect();
  target=[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];
 }
 canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();canvas.focus({preventScroll:true});
  if(over){play(mode);return}
  canvas.setPointerCapture(e.pointerId);
  if(mode===1)jump();else aim(e);
 },{signal});
 canvas.addEventListener('pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId)&&!over)aim(e)},{signal});
 function key(e){
  if(mode<0&&e.type==='keydown'&&e.code==='Space'&&!e.repeat&&e.target===document.body&&!ready()){
   e.preventDefault();e.stopImmediatePropagation();play(2);return;
  }
  if(mode<0||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS','Space','Escape'].includes(e.code))return;
  if(e.target instanceof HTMLButtonElement&&e.code==='Space')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='keyup'){keys.delete(e.code);return}
  if(e.repeat)return;
  if(e.code==='Escape'){close();return}
  if(over){if(e.code==='Space')play(mode);return}
  keys.add(e.code);target=null;
  if(mode===1&&['Space','ArrowUp','KeyW'].includes(e.code))jump();
 }
 const down=(a,b)=>Number(keys.has(a)||keys.has(b));
 function step(dt){
  time+=dt;spawn-=dt;
  const difficulty=Math.min(1,time/80);
  const dx=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
  const dy=down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
  if(mode!==1){
   const limit=dt*(mode===0?345:480);
   x+=target?clamp(target[0]-x,-limit,limit):dx*limit;
   x=mode===0?clamp(x,23,W-24):clamp(x,42,W-42);
   if(mode===0)y=clamp(y+(target?clamp(target[1]-y,-limit,limit):dy*limit),18,H-18);
  }
  if(mode===0){
   if(spawn<=0){
    things.push({x:680,y:random(19,301),r:random(15,35),spin:random(0,6),speed:random(.8,1.2)});
    spawn=random(.41,.71)-difficulty*.23;
   }
   for(const a of things){
    a.x-=dt*(178+difficulty*245)*a.speed;a.spin+=dt*.8;
    if(Math.hypot(x-a.x,y-a.y)<a.r+10)return fail();
   }
   points(time*10);
  }else if(mode===1){
   const speed=246+difficulty*230;
   travel+=dt*speed;vy+=dt*1650;y=Math.min(262,y+vy*dt);
   if(y===262)vy=0;
   if(spawn<=0){
    things.push({x:660,y:262,w:random(20,40),h:random(26,63)});
    spawn=random(1.22,1.85)-difficulty*.34;
   }
   for(const a of things){
    a.x-=dt*speed;
    if(x+13>a.x&&x-13<a.x+a.w&&y>262-a.h+2)return fail();
   }
   points(travel/12);
  }else{
   if(spawn<=0){
    things.push({x:time<.5?320:random(25,W-25),y:-13,bad:time>.5&&Math.random()<.29});
    spawn=.54-difficulty*.29;
   }
   for(const a of things){
    a.y+=dt*(148+difficulty*195);
    if(a.y>y-6&&a.y<y+12&&Math.abs(x-a.x)<42){
     if(a.bad)return fail();
     points(score+10);a.y=400;
    }
   }
  }
  things=things.filter(a=>a.x>-60&&a.y<370);
 }
 function draw(){
  c.clearRect(0,0,W,H);
  for(const [sx,sy,r] of stars){
   const rain=mode===2;
   box(rain?sx:((sx-time*r*40)%W+W)%W,rain?(sy+time*r*210)%H:sy,1+r,rain?14*r:1+r,'#93e9d357');
  }
  if(mode===0){
   for(const a of things){
    c.save();c.translate(a.x,a.y);c.rotate(a.spin);
    const hull=Array.from({length:10},(_,i)=>[Math.cos(i*.698)*a.r*(i%3?.93:1.12),Math.sin(i*.698)*a.r]);
    line(hull,'#1c2d32',true);line(hull,'#adcbc9');
    line([[-.5*a.r,0],[0,-.48*a.r],[.35*a.r,-.18*a.r]],'#658080');c.restore();
   }
   line([[x-13,y-5],[x-34-5*Math.sin(time*22),y],[x-13,y+5]],green,true);
   line([[x+24,y],[x-17,y-16],[x-10,y],[x-17,y+16]],white,true);
   line([[x+12,y],[x-11,y-4],[x-11,y+4]],'#04794e',true);
  }else if(mode===1){
   box(0,262,W,2,green);
   for(let i=0;i<14;i++)box(i*52-travel%52,273,24,2,'#1bfd9c80');
   for(const a of things){
    box(a.x,262-a.h,a.w,a.h,'#2d1916');box(a.x,262-a.h,a.w,4,danger);
    line([[a.x,262],[a.x+a.w/2,264-a.h],[a.x+a.w,262]],danger);
   }
   const stride=y===262?Math.sin(travel/17)*11:10;
   for(const side of [-1,1]){
    line([[x,y-21],[x+stride*side,y-4],[x+stride*side+7,y-4]],white,false,6);
    line([[x+2,y-37],[x-stride*side*1.4,y-24]],green,false,5);
   }
   box(x-10,y-42,22,23,green);box(x-8,y-62,27,21,white);
   box(x+2,y-56,18,8,'#041f1a');box(x+10,y-54,6,3,green);
   box(x-19,y-40,7,15,white);box(x,y-38,4,13,'#06251a');
  }else{
   for(const a of things){
    c.fillStyle=a.bad?danger:green;
    c.beginPath();c.moveTo(a.x,a.y-17);c.bezierCurveTo(a.x+29,a.y+18,a.x-29,a.y+18,a.x,a.y-17);c.fill();
    if(a.bad)box(a.x-5,a.y,10,3,'#200905');
   }
   line([[x-41,y],[x-28,y+23],[x+28,y+23],[x+41,y]],green,false,5);
   box(x-42,y-2,84,3,white);box(x-20,y+10,40,4,green);
  }
  if(over){
   box(0,0,W,H,'#000c');c.textAlign='center';c.fillStyle=white;c.font='bold 32px system-ui';
   c.fillText('Game over',320,145);c.fillStyle=green;c.font='22px system-ui';c.fillText('Play again  ↻',320,188);
  }
 }
 function loop(now){
  if(mode<0||document.hidden||over)return;
  let dt=last?Math.min((now-last)/1000,.08):0;last=now;
  while(dt>0&&!over){const part=Math.min(dt,1/90);step(part);dt-=part}
  draw();if(!over)frame=requestAnimationFrame(loop);
 }
 choices.forEach((b,i)=>b.addEventListener('click',()=>play(Number(b.dataset.game)),{signal}));
 $('#close').addEventListener('click',close,{signal});
 for(const type of ['keydown','keyup'])window.addEventListener(type,key,{capture:true,signal});
 window.addEventListener('blur',()=>keys.clear(),{signal});
 document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frame);keys.clear();last=0;save();
  if(!document.hidden&&mode>=0&&!over)frame=requestAnimationFrame(loop);
 },{signal});
 window.addEventListener('pagehide',save,{signal});
 signal.addEventListener('abort',()=>{stop();canvas.width=0});
 return ()=>mode>=0;
}
