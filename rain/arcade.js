const W=640,H=320, green='#1bfd9c',white='#e8fff8',danger='#ff927c';
const random=(a,b)=>a+Math.random()*(b-a);

export function arcade(root,signal){
 const $=s=>root.querySelector(s), canvas=$('#game'), c=canvas.getContext('2d');

 const x=94,key='studio.arcade.1';
 let y,vy,time,score,best=0,spawn,things,frame,last,travel,over,playing=false;
 try{best=Number(localStorage.getItem(key))||0}catch{}
 const stars=Array.from({length:58},()=>[random(0,W),random(0,H),random(.2,1)]);
 function line(points,color=green,fill=false,width=2){
  c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
  if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}

 function save(){
  if(!playing)return;
  try{localStorage.setItem(key,best)}catch{}
 }
 function reset(){
  y=262;time=travel=vy=last=0;spawn=.3;things=[];over=false;
  $('#hint').textContent='Tap or press Space to jump.';
  points(0);
 }
 function points(n){
  score=playing?Math.floor(n):0;
  best=Math.max(best,score);
  if(Number($('#score').textContent)!==score)$('#score').textContent=score;
  $('#best').textContent=best;
 }
 function fail(){
  if(!playing){reset();return}
  over=true;save();
  $('#hint').textContent='Tap or press Space to restart.';
 }
 function jump(){
  if(over){reset();frame=requestAnimationFrame(loop)}
  if(!playing){playing=true;travel=0}
  if(y>=262)vy=-650;
 }
 canvas.addEventListener('pointerdown',jump,{signal});
 window.addEventListener('keydown',e=>{
  if(e.target?.tagName==='BUTTON'||!['Space','ArrowUp','KeyW'].includes(e.code))return;
  e.preventDefault();
  if(!e.repeat)jump();
 },{signal,capture:true});
 function step(dt){
  time+=dt;spawn-=dt;
  const difficulty=Math.min(1,time/80);
   const speed=246+difficulty*230;
   travel+=dt*speed;vy+=dt*1650;y=Math.min(262,y+vy*dt);
   if(y===262)vy=0;
   if(spawn<=0){
    things.push({x:660,y:262,w:random(20,40),h:random(26,63)});
    spawn=random(1.22,1.85)-difficulty*.34;
   }
   for(const a of things){
    a.x-=dt*speed;
    if(!playing&&y===262&&a.x>x&&a.x-x<speed*.30)vy=-650;
    if(x+13>a.x&&x-13<a.x+a.w&&y>262-a.h+2)return fail();
   }
   points(travel/12);

   things=things.filter(a=>a.x+a.w>=0);
 }
 function draw(){
  c.clearRect(0,0,W,H);
  for(const [sx,sy,r] of stars){

   box(sx,(sy+time*r*210)%H,1+r,14*r,'#93e9d357');
  }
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
  if(over){
   box(0,0,W,H,'#000c');c.textAlign='center';c.fillStyle=white;c.font='bold 32px system-ui';
   c.fillText('Game over',320,145);c.fillStyle=green;c.font='22px system-ui';c.fillText('Play again  ↻',320,188);
  }
 }
 function loop(now){
  if(document.hidden||over)return;
  let dt=last?Math.min((now-last)/1000,.08):0;last=now;
  while(dt>0&&!over){const part=Math.min(dt,1/90);step(part);dt-=part}
  draw();if(!over)frame=requestAnimationFrame(loop);
 }

 document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frame);last=0;save();
  if(!document.hidden&&!over)frame=requestAnimationFrame(loop);
 },{signal});
 signal.addEventListener('abort',()=>{
  cancelAnimationFrame(frame);save();canvas.width=0;playing=false;
 });
 reset();draw();frame=requestAnimationFrame(loop);
 return ()=>playing;
}
