// Continuous filtered noise synthesized locally. No recorded samples.
export function ambience(signal,lightning){
 let ctx,out,rumble,storm,delay;
 function fade(node,target,seconds){
  node.gain.cancelScheduledValues(ctx.currentTime);
  node.gain.setTargetAtTime(target,ctx.currentTime,seconds);
 }
 function start(){
  if(document.hidden||signal.aborted)return;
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
    noise(2100,.30,3.7);noise(5800,.075,2.3);rumble=noise(105,0,4.9);
    // Quiet harmonic bed beneath the rain; no external audio assets.
    for(const frequency of [55,82.5,110]){
     const tone=ctx.createOscillator(),level=ctx.createGain();
     tone.type='sine';tone.frequency.value=frequency;level.gain.value=.012;
     tone.connect(level).connect(out);tone.start();
    }
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   fade(out,.55,.32);
  }catch{ctx?.close().catch(()=>{});ctx=null}
 }
 function stormCycle(){
  storm=setTimeout(()=>{
   if(!document.hidden){
    lightning();
    delay=setTimeout(()=>{
     if(!rumble||document.hidden)return;
     fade(rumble,.88,.23);
     rumble.gain.setTargetAtTime(0,ctx.currentTime+.58,.86);
    },1250);
   }
   stormCycle();
  },14000+Math.random()*19000);
 }
 function unlock(){if(ctx?.state!=='running')start()}
 window.addEventListener('touchend',unlock,{signal});
 window.addEventListener('click',unlock,{signal});
 window.addEventListener('pointerdown',unlock,{signal});
 window.addEventListener('keydown',unlock,{signal});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)ctx?.suspend().catch(()=>{});else if(ctx)start();
 },{signal});
 signal.addEventListener('abort',()=>{
  clearTimeout(storm);clearTimeout(delay);
  if(ctx&&out){const closing=ctx;fade(out,0,.07);setTimeout(()=>closing.close().catch(()=>{}),390)}
 });
 start();stormCycle();
}
