let settings={},life,flash;
const requestAnimationFrame=self.requestAnimationFrame?.bind(self)|| (fn=>setTimeout(()=>fn(performance.now()),33));
const cancelAnimationFrame=self.cancelAnimationFrame?.bind(self)||clearTimeout;
function rain(glass,signal){
 const reduced={matches:settings.reduced};
 const low=settings.low;
 let w,h,streaks,beads,last=0,frame,flash=0;
 const ctx=glass.getContext('2d');
 function size(){
  const scale=Math.min(1,(low?800:1440)/Math.max(settings.width,settings.height));
  w=glass.width=Math.round(settings.width*scale);
  h=glass.height=Math.round(settings.height*scale);
  let seed=73;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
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
  if(!settings.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
 }
 size();resume();
 self.addEventListener('message',({data})=>{if(data.type==='settings'){Object.assign(settings,data.settings);reduced.matches=settings.reduced;size();resume()}},{signal});
 signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);glass.width=0;streaks=beads=null});
 return ()=>{if(!reduced.matches&&!settings.hidden)flash=.065};
}

self.onmessage=({data})=>{if(data.type==='start'){settings=data.settings;life=new AbortController();flash=rain(data.canvas,life.signal)}else if(data.type==='flash'){flash?.()}else if(data.type==='stop'){life?.abort();self.close()}};
