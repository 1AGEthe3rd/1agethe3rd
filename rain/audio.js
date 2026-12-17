// Continuous filtered noise synthesized locally. No recorded samples.
export function ambience(button,signal,lightning){
 let ctx,out,rumble,enabled=false,storm,delay;
 try{enabled=localStorage.getItem('studio.rain')==='on'}catch{}
 function update(){
  button.setAttribute('aria-pressed',String(enabled));
  button.querySelector('span').textContent=enabled?'Sound on':'Sound off';
 }
 function fade(node,target,seconds){
  node.gain.cancelScheduledValues(ctx.currentTime);
  node.gain.setTargetAtTime(target,ctx.currentTime,seconds);
 }
 function start(){
  if(!enabled||document.hidden||signal.aborted)return;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
    function noise(freq,volume,seconds){
     const data=ctx.createBuffer(1,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate);
     const pcm=data.getChannelData(0);
     for(let i=0;i<pcm.length;i++)pcm[i]=Math.random()*2-1;
     const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
     src.buffer=data;src.loop=true;filter.type='lowpass';filter.frequency.value=freq;
     gain.gain.value=volume;src.connect(filter).connect(gain).connect(out);src.start();
     return gain;
    }
    noise(1650,.23,3.7);noise(5800,.046,2.3);rumble=noise(105,0,4.9);
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{enabled=false;update()});
   fade(out,.85,.32);
  }catch{enabled=false;update()}
 }
 function stormCycle(){
  storm=setTimeout(()=>{
   if(!document.hidden){
    lightning();
    delay=setTimeout(()=>{
     if(!enabled||!rumble||document.hidden)return;
     fade(rumble,.88,.23);
     rumble.gain.setTargetAtTime(0,ctx.currentTime+.58,.86);
    },1250);
   }
   stormCycle();
  },14000+Math.random()*19000);
 }
 button.addEventListener('click',()=>{
  enabled=!enabled;update();
  try{localStorage.setItem('studio.rain',enabled?'on':'off')}catch{}
  if(enabled)start();else if(out)fade(out,0,.085);
 },{signal});
 function unlock(e){if(!button.contains(e.target)&&enabled&&ctx?.state!=='running')start()}
 window.addEventListener('pointerdown',unlock,{signal});
 window.addEventListener('keydown',unlock,{signal});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)ctx?.suspend().catch(()=>{});else if(ctx&&enabled)start();
 },{signal});
 signal.addEventListener('abort',()=>{
  clearTimeout(storm);clearTimeout(delay);
  if(ctx){fade(out,0,.07);setTimeout(()=>ctx.close().catch(()=>{}),390)}
 });
 update();stormCycle();
}
