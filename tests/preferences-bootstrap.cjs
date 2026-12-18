// Run: node tests/preferences-bootstrap.cjs
const patched=require("node:fs").readFileSync(require("node:path").join(__dirname,"../assets/js/app.js"),"utf8");
const vm=require("node:vm"),assert=require("node:assert/strict");
function boot(script,initial={},denied=false){
 const values=new Map(Object.entries(initial).map(([k,v])=>["preset-studio-"+k,JSON.stringify(v)]));
 const elements=new Map(),listeners=new Map();
 const styles={};
 const node=()=>({dataset:{},style:{setProperty:(k,v)=>styles[k]=v},classList:{toggle(){},remove(){},add(){}},setAttribute(){},addEventListener(){},querySelector(){return node()},querySelectorAll(){return []}});
 function get(key){if(!elements.has(key))elements.set(key,node());return elements.get(key);}
 const document={documentElement:node(),querySelector:get,querySelectorAll:()=>[],addEventListener(){}};
 const location={hash:"#/playground",href:"https://example.invalid/#/playground"};
 vm.runInNewContext(script,{document,location,URL,URLSearchParams,setTimeout,clearTimeout,window:{PresetLibrary:[],addEventListener(k,v){listeners.set(k,v)}},localStorage:{getItem:k=>{if(denied)throw Error("denied");return values.get(k)??null;},setItem(k,v){if(denied)throw Error("denied");values.set(k,v);}}});
 return {document,styles,get,values};
}
const fixed=boot(patched,{saved:{},theme:"not-a-theme",accent:"constructor",bloom:-8,radius:1000});
assert.equal(fixed.document.documentElement.dataset.theme,"dark");
assert.equal(fixed.styles["--accent"],"#b39bff");
assert.equal(fixed.get("#saved-count").textContent,0);
assert.match(fixed.get("#view-container").innerHTML,/0%/);
assert.match(fixed.get("#view-container").innerHTML,/36px/);
const good=boot(patched,{saved:["valid",99,"valid",""],theme:"light",accent:"cyan",bloom:41,radius:13});
assert.equal(good.get("#saved-count").textContent,1);
assert.equal(good.document.documentElement.dataset.theme,"light");
assert.equal(good.styles["--accent"],"#247e92");
assert.match(good.get("#view-container").innerHTML,/41%/);
assert.match(good.get("#view-container").innerHTML,/13px/);
assert.doesNotThrow(()=>boot(patched,{},true));
console.log("Production bootstrap: malformed saved data regression, bounds, valid preferences, blocked storage passed");
