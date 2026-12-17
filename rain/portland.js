// A static riverfront under a single low-resolution layer of moving rain.
export function portland(sky,glass,signal){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const low=(navigator.hardwareConcurrency||8)<=4 || (navigator.deviceMemory||8)<=4;
 let w,h,streaks,beads,last=0,frame,flash=0;
 const ctx=glass.getContext('2d'), g=sky.getContext('2d');
 function size(){
  const scale=Math.min(1,(low?800:1440)/Math.max(innerWidth,innerHeight));
  w=sky.width=glass.width=Math.round(innerWidth*scale);
  h=sky.height=glass.height=Math.round(innerHeight*scale);
  const line=h*.855,u=Math.min(w*.35,h*.43);
  const fog=g.createLinearGradient(0,0,0,h);
  ['#010405','#030c0d','#09211f','#16423b','#020809'].forEach((c,i)=>fog.addColorStop([0,.35,.68,.854,1][i],c));
  g.fillStyle=fog;g.fillRect(0,0,w,h);
  let seed=73;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let l=0;l<2;l++)for(let x=0;x<w;){
   const bw=9+rand()*u*.11, y=line-u*(.04+rand()**2*(l?.29:.48));
   g.fillStyle=l?'#030e10':'#0c2525';g.fillRect(x,y,bw,line-y);
   for(let j=x+3;j<x+bw-3;j+=5)for(let k=y+4;k<line;k+=6)if(rand()<.21){
    g.fillStyle=rand()>.25?'#a3ffde59':'#ffd89391';g.fillRect(j,k,2,1.4);
   }
   x+=bw+1;
  }
  function stroke(x,y,a,b,c,width=1){
   g.beginPath();g.strokeStyle=c;g.lineWidth=width;g.moveTo(x,y);g.lineTo(a,b);g.stroke();
  }
  const deck=line-u*.14, top=deck-u*.56;
  const towers=[w*.14,w*.86];
  const steel='#02090b';
  for(let x=0;x<w;x+=3){
   const t=(x-towers[0])/(towers[1]-towers[0]);
   const y=top+u*(.07+.43*(t<0||t>1?Math.min(1,Math.min(Math.abs(t),Math.abs(t-1))*4):4*t*(1-t)));
   if(x%9===0)stroke(x,y,x,deck,steel);
   g.fillStyle=steel;g.fillRect(x,y,4,2.4);
   if(x%12===0){g.fillStyle='#87f2ce';g.fillRect(x,y,1.5,1.5);}
  }
  for(const x of towers){
   for(const side of [-1,1]){
    const a=x+side*u*.042;
    stroke(a,line,a,top,steel,u*.038);
    stroke(a,top+u*.26,x,top+u*.16,steel,u*.026);
    stroke(a,top+u*.49,x,top+u*.4,steel,u*.022);
    stroke(a,top,a,top-u*.04,steel,2);
    g.fillStyle='#ffab83';g.fillRect(a-1,top-u*.04,2,2);
   }
   stroke(x-u*.05,top+u*.13,x+u*.05,top+u*.13,steel,u*.03);
  }
  stroke(0,deck,w,deck,steel,u*.035);
  for(let x=0;x<w;x+=11){
   const gold=rand()<.22;
   g.fillStyle=gold?'#ffd19b':'#58fdc0';g.fillRect(x,deck-3,2,1);
   for(let k=0;k<22;k++){
    const d=rand();g.fillStyle=gold?'#ffbc652a':'#27ffad22';
    g.fillRect(x+(rand()-.5)*(6+28*d),line+d*(h-line),2+rand()*10,1);
   }
  }
  streaks=Array.from({length:Math.min(low?125:370,Math.ceil(w*h/2000))},(_,i)=>({x:rand()*w,y:rand()*h,z:i%3}));
  beads=Array.from({length:Math.ceil(w/44)},()=>({x:rand()*w,y:rand()*h,r:rand()*1.8+.75,v:rand()*27+4}));
  paint(0);
 }
 function paint(dt){
  ctx.clearRect(0,0,w,h);
  if(flash>0){ctx.fillStyle='rgba(165,218,232,'+flash+')';ctx.fillRect(0,0,w,h);flash=Math.max(0,flash-dt*.18)}
  for(let i=0;i<3;i++){
   ctx.strokeStyle=['#b8e6ee29','#b3e9e837','#acffe74a'][i];ctx.lineWidth=.6+i*.24;ctx.beginPath();
   for(const s of streaks)if(s.z===i){
    s.y+=dt*(260+i*185);s.x-=dt*(36+i*23);
    if(s.y>h+26||s.x<0){s.y=-22;s.x=Math.random()*(w+h*.14)}
    ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-1.2-i,s.y+8+i*8);
   }
   ctx.stroke();
  }
  for(const b of beads){
   b.y+=dt*b.v*(.55+.5*Math.sin(b.y*.041+b.x));
   if(b.y>h+50){b.x=Math.random()*w;b.y=-5}
   const x=b.x+Math.sin(b.y*.035)*1.2;
   ctx.fillStyle='#baffea22';ctx.fillRect(x,b.y-b.r*14,.85,b.r*14);
   ctx.beginPath();ctx.ellipse(x,b.y,b.r,b.r*1.6,0,.25,3.1);ctx.strokeStyle='#c8ffec73';ctx.stroke();
  }
 }
 function tick(now){
  if(now-last>=(low?50:32)){paint(Math.min(.07,(now-last)/1000));last=now}
  frame=requestAnimationFrame(tick);
 }
 function resume(){
  cancelAnimationFrame(frame);
  if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
 }
 size();resume();
 window.addEventListener('resize',size,{signal});
 document.addEventListener('visibilitychange',resume,{signal});
 reduced.addEventListener('change',resume,{signal});
 signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);glass.width=sky.width=0;streaks=beads=null});
 return ()=>{if(!reduced.matches&&!document.hidden)flash=.065};
}
