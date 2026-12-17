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
const buttons=[];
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
function score(){return Number(nodes.get('#score').textContent)}
function lost(){return nodes.get('#hint').textContent.includes('restart')}
Math.random=()=>.5;
assert(!active());advance(6000);assert(!lost());assert.equal(frames.size,1);nodes.get("#game").dispatchEvent(new Event("pointerdown"));advance(100);
document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
const current=score();advance(5000);assert.equal(score(),current);
document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));
advance(5000);assert(lost());assert(score()>0);
window.dispatchEvent(Object.assign(new Event('keydown'),{code:'Space'}));assert.equal(score(),0);
advance(2900);assert(lost());assert(score()>0);
window.dispatchEvent(Object.assign(new Event("keydown"),{code:"Space"}));assert.equal(score(),0);assert(Number(nodes.get('#best').textContent)>0);
assert(active());assert.equal(frames.size,1);
life.abort();assert.equal(frames.size,0);assert(!active());assert.equal(saved.size,1);
console.log('PASS arcade collisions, restart, scoring, saved bests, visibility pause and teardown');
