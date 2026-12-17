import {rain} from './portland.js?v=rain2';
import {ambience} from './audio.js?v=ready1';

const root=document.getElementById('status');
if(root&&!root.classList.contains('leaving')){
 const life=new AbortController(), {signal}=life;
 const $=id=>document.getElementById(id);
 root.addEventListener('depart',()=>life.abort(),{once:true});
 const flash=rain($('rain'),signal);
 ambience(signal,flash);

}
