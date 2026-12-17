// Deterministic engine-free arcade checks. Run with node tests/arcade.test.mjs.
import assert from 'node:assert/strict';
import {arcade} from '../rain/arcade.js';
const frames=new Map(),saved=new Map();
let id=0,now=100;
globalThis.window=new EventTarget();
globalThis.document=new EventTarget();
globalThis.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};
globalThis.cancelAnimationFrame=i=>frames.delete(i);
globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
globalThis.HTMLButtonElement=class extends EventTarget{
 setAttribute(){} focus(){}
};
const ctx=new Proxy({},{get:()=>()=>{}});
const nodes=new Map();
const buttons=[2,0,1].map(game=>Object.assign(new HTMLButtonElement(),{dataset:{game}}));
const root={classList:{add(){},remove(){}},querySelectorAll:()=>buttons,querySelector(s){
 if(!nodes.has(s))nodes.set(s,Object.assign(new HTMLButtonElement(),{getContext:()=>ctx}));
 return nodes.get(s);
}};
const life=new AbortController();
const active=arcade(root,life.signal,()=>false);
function advance(ms){
 for(let i=0;i<ms;i+=16){
  now+=16;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(now));
 }
}
function press(index){buttons[index].dispatchEvent(new Event('click'))}
function score(){return Number(nodes.get('#score').textContent)}
function lost(){return nodes.get('#hint').textContent.includes('restart')}
Math.random=()=>.5;
press(0);advance(2400);assert(score()>=10);
let values=[.5,.1];Math.random=()=>values.shift()??.5;
advance(2300);assert(lost());Math.random=()=>.5;press(0);advance(2400);
document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
const current=score();advance(5000);assert.equal(score(),current);
document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));
press(1);advance(5000);assert(lost());assert(score()>0);
window.dispatchEvent(Object.assign(new Event('keydown'),{code:'Space'}));assert.equal(score(),0);
press(2);advance(2900);assert(lost());assert(score()>0);
press(0);assert.equal(score(),0);assert(Number(nodes.get('#best').textContent)>0);
assert(active());assert.equal(frames.size,1);
life.abort();assert.equal(frames.size,0);assert(!active());assert.equal(saved.size,3);
console.log('PASS arcade collisions, restart, scoring, saved bests, visibility pause and teardown');
