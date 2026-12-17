import {rain} from './portland.js?v=runner1';
import {ambience} from './audio.js?v=runner1';
import {arcade} from './arcade.js?v=runner1';

const root=document.getElementById('status');
if(root&&!root.classList.contains('leaving')){
 const life=new AbortController(), {signal}=life;
 const $=id=>document.getElementById(id);
 root.addEventListener('depart',()=>life.abort(),{once:true});
 const active=arcade(root,signal);
 root.addEventListener('initialized',e=>{
  if(active())e.preventDefault();
 },{signal});
 // No arcade keys may reach a running studio behind the overlay.
 for(const type of ['keydown','keyup']){
  window.addEventListener(type,e=>{
   if(!root.classList.contains('ready'))return;
   if(e.target===document.body&&e.key==='Enter')$('enter').click();
   e.stopImmediatePropagation();
  },{capture:true,signal});
 }
 $('session').hidden=false;
 const flash=rain($('rain'),signal);
 ambience($('sound'),signal,flash);
 $('sound').hidden=false;
}
