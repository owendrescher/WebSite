const fs=require('fs'),vm=require('vm'),assert=require('assert');
const M=require('../music.js');
const source=fs.readFileSync(require('path').join(__dirname,'../app.js'),'utf8');
const fn=source.slice(source.indexOf('function convertSelectionTuplet('),source.indexOf("$('triplet-range').onclick="));
let notes,context;
function setup(){
  notes=[{id:'a',start:0,duration:.25,type:'16th'},{id:'b',start:.25,duration:.25,type:'16th'},{id:'c',start:.5,duration:.5,type:'eighth'},{id:'chord',start:.5,duration:.5,type:'eighth'},{id:'grace',start:1,duration:.125,grace:true},{id:'other',start:2,duration:1}].map(n=>({staff:'1',voice:'1',step:'C',...n}));
  context=vm.createContext({M,rangeIds:['a','b','c','chord','grace'],selectedEntries:()=>notes.map(note=>({note,mi:0})),checkpoint(){},commit(){},status(){}});
  vm.runInContext(fn,context);
}
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,`${a} != ${b}`);
setup();vm.runInContext('convertSelectionTuplet()',context);
near(notes[0].duration,1/6);near(notes[1].start,1/6);near(notes[2].start,1/3);near(notes[2].duration,1/3);
assert.equal(notes[2].type,'eighth');near(notes[3].start,notes[2].start);
assert.equal(M.tupletGroups({notes:notes.slice(0,4)}).length,1);
near(notes[4].start,1);near(notes[5].start,2);
vm.runInContext('convertSelectionTuplet()',context);
near(notes[0].duration,.25);near(notes[2].duration,.5);near(notes[2].start,.5);
for(let actual=2;actual<=12;actual++){
  setup();notes[2].duration=.75;notes[2].dots=1;
  vm.runInContext(`convertSelectionTuplet(${actual},true)`,context);
  const normal=actual===2?3:2**Math.floor(Math.log2(actual-1));
  near(notes[2].duration,.75*normal/actual);assert.equal(notes[2].dots,1);assert.equal(notes[2].type,'eighth');
  assert.equal(notes[0].tuplet.actual,actual);near(notes[4].start,1);near(notes[5].start,2);
  vm.runInContext('convertSelectionTuplet()',context);near(notes[2].duration,.75);
}
console.log('Mixed lengths, chords, dots, grace-note isolation, tuplets 2–12, and undo conversion passed.');
