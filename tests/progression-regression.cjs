// Regression tests: extract actual pure game functions without running UI or touching saves.
const fs=require('node:fs');const assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const names=["bagCount","bagLimit","canCarry","foodLimit","spareLimit","night","twilight","validSave","saveKeyFor","thriftPrice"];
const code=names.map(n=>{let i=source.indexOf('function '+n+'(');assert(i>=0,n);let a=source.indexOf('{',i),depth=1,j=a+1;while(depth&&j<source.length){if(source[j]==='{')depth++;if(source[j]==='}')depth--;j++}return source.slice(i,j)}).join('\n');
let checks=0;
const run=new Function('check',code+"\nlet bag=6,bottles=[],clock=0;function isJunk(i){return i.junk===true}for(let seed=1;seed<=100;seed++){bag=6+6*(seed%5);bottles=[];for(let i=0;i<bag;i++){check(canCarry({junk:false}),'glass capacity');bottles.push({junk:false})}check(!canCarry({junk:false}),'glass full');for(let i=0;i<Math.floor(bag/2);i++){check(canCarry({junk:true}),'junk capacity');bottles.push({junk:true})}check(!canCarry({junk:true}),'junk full');check(foodLimit()>=4,'food');check(spareLimit()>=3,'spares');for(clock=0;clock<1440;clock+=30){check(!(night()&&twilight()),'night twilight exclusive')}check(validSave(JSON.stringify({cash:25,bottles,day:1})),'valid save');check(!validSave('bad'),'invalid save');check(new Set([saveKeyFor(1),saveKeyFor(2),saveKeyFor('dev')]).size===3,'slot isolation');check(thriftPrice(seed,false)>=.25,'price floor')}");
run((ok,label)=>{checks++;assert(ok,label)});console.log(JSON.stringify({checks,scenarios:100}));
