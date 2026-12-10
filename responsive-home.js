(() => {
 'use strict';
 const root=document.documentElement;
 const landscape=matchMedia('(orientation: landscape)');
 // A touchscreen does not make a laptop a phone.
 const isMobile=()=>navigator.userAgentData?.mobile===true||/Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const mode=()=>isMobile()?(landscape.matches?'landscape':'portrait'):'desktop';
 function sync(){const next=mode();if(root.dataset.touchLayout===next)return;root.dataset.touchLayout=next;root.dataset.orbitDepth=next==='portrait'?'spatial':'flat';window.dispatchEvent(new Event('1age-layout-change'));}
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function dimensions(w,h,flat,portrait){
  if(flat&&!portrait){const gap=8,s=Math.sin(Math.PI/6),available=Math.max(44,h-42),p=Math.max(14,Math.min(w*.085,h*.19,100,(available*s-gap)/(1+s))),orbitH=Math.max(44,h-p-42),orbitW=Math.max(orbitH,Math.min(w*.66-p,orbitH*1.55));return {planet:p,orbitW,orbitH,earth:Math.max(24,orbitH-p-2*gap)};}
  if(flat){const p=clamp(w*.13,44,76),d=Math.max(80,Math.min(w-p-24,h-p-55));return {planet:p,orbitW:d,orbitH:d,earth:Math.min(d-p-18,w*.58)};}
  const p=clamp(Math.min(w*.075,h*.17),44,98);
  const earth=Math.max(84,Math.min(h*.73,w*(portrait?.62:.48),620));
  const orbitW=Math.max(earth+Math.min(p,32),Math.min(w-p*1.35-18,w*(portrait?.82:.74),earth*2.25));
  const orbitH=Math.min(h-p-30,earth*.57);
  return {planet:p,orbitW,orbitH,earth};
 }
 function fit(scene){const w=scene.clientWidth,h=scene.clientHeight;if(w<1||h<1)return;const d=dimensions(w,h,root.dataset.orbitDepth==='flat',root.dataset.touchLayout==='portrait');scene.style.setProperty('--earth',d.earth+'px');scene.style.setProperty('--orbit-diameter',d.orbitW+'px');scene.style.setProperty('--orbit-height',d.orbitH+'px');root.style.setProperty('--ui-planet-size',d.planet+'px');const wide=root.dataset.touchLayout!=='portrait';const globe=scene.querySelector('.world-globe'),orbit=scene.querySelector('.project-orbit');for(const [el,w,h] of [[globe,d.earth,d.earth],[orbit,d.orbitW,d.orbitH]]){if(!el)continue;for(const [key,value] of [['width',w],['height',h]]){if(wide)el.style.setProperty(key,value+'px','important');else el.style.removeProperty(key);}}}
 window.OneAGEHomeLayout=Object.freeze({mode,dimensions,fit,depth:()=>root.dataset.orbitDepth==='spatial'});
 landscape.addEventListener('change',sync);window.addEventListener('resize',sync,{passive:true});window.addEventListener('pageshow',sync);sync();
})();
