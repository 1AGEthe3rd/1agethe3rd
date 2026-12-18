import {rain} from './portland.js?v=rain2';
import {ambience} from './audio.js?v=rain3';

const root=document.getElementById('status');
if(root&&!root.classList.contains('leaving')){
 const life=new AbortController(), {signal}=life;
 const $=id=>document.getElementById(id);
 root.addEventListener('depart',()=>life.abort(),{once:true});
 const canvas=$('rain');
 function startRain(){
  if(!canvas.transferControlToOffscreen||!window.Worker)return rain(canvas,signal);
  let worker;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const settings=()=>({width:innerWidth,height:innerHeight,hidden:document.hidden,reduced:reduced.matches,low:(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4});
  let fallback=null,transferred=false;
  function recover(){
   worker?.terminate();worker=null;
   if(signal.aborted||fallback)return;
   const replacement=transferred?canvas.cloneNode(false):canvas;
   if(transferred)canvas.replaceWith(replacement);
   fallback=rain(replacement,signal);
  }
  try{
   worker=new Worker(new URL('./rain-worker.js?v=1',import.meta.url));
   worker.addEventListener('error',recover,{once:true});
   const offscreen=canvas.transferControlToOffscreen();transferred=true;
   worker.postMessage({type:'start',canvas:offscreen,settings:settings()},[offscreen]);
   const sync=()=>worker?.postMessage({type:'settings',settings:settings()});
   window.addEventListener('resize',sync,{signal});
   document.addEventListener('visibilitychange',sync,{signal});
   reduced.addEventListener('change',sync,{signal});
   signal.addEventListener('abort',()=>worker?.terminate(),{once:true});
  }catch{recover()}
  return ()=>{if(fallback)fallback();else worker?.postMessage({type:'flash'})};
 }
 const flash=startRain();
 ambience(signal,flash);

}
