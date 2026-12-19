const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.join(__dirname,'..','index.html');
const OUT=path.join(__dirname,'out')+path.sep;require('fs').mkdirSync(OUT,{recursive:true});
exports.SC=OUT;
exports.launch=async function(o={}){
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:o.w||420,height:o.h||900},deviceScaleFactor:1,reducedMotion:o.rm?'reduce':'no-preference',colorScheme:o.cs||'dark'});
 const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 const today=o.today||'2026-12-15T12:00:00';
 await p.addInitScript((today)=>{const R=Date,off=new R(today).getTime()-R.now();window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}},today);
 await p.addInitScript((o)=>{
  if(o.theme){try{localStorage.setItem('cf27tema',o.theme)}catch(e){}}
  const contas=[["c1","Aluguel",1800,14],["c2","Parcela moto",700,4],["c3","Alura",120,4],["c4","Cartão Matheus",1420,23],["c5","Internet",140,8]];
  const L=[["Entregas","ganho",180,"Corridas noite","2026-12-14"],["Cozinha","ganho",150,"Freela restaurante","2026-12-14"],["Entregas","ganho",210,"","2026-12-13"],["Comida","gasto",70,"Almoço","2026-12-14"],["Combustível","gasto",45,"","2026-12-13"],["Reserva","reserva",40,"","2026-12-14"],["Entregas","ganho",260,"","2027-01-02"],["Comida","gasto",85,"","2027-01-02"]];
  const data={contas:contas.map(c=>({id:c[0],nome:c[1],valor:c[2],n:0,ini:"2027-01",dia:c[3]})),
   lanc:L.map((x,i)=>({id:"l"+i,tipo:x[1],data:x[4],valor:x[2],categoria:x[0],desc:x[3]})),folgas:[],vals:[],prefs:[],pagos:[{id:"c2_1",conta:"c2",mes:1}],cfg:[],orc:[{id:"o_comida",categoria:"Comida",limite:600}],metas:[{id:"m1",nome:"Moto",alvo:20000,guardado:1500,prazo:"2028-12"}],prefs:[]};
  if(o.data)Object.assign(data,o.data);
  window.__d=data;window.__em={};
  window.cfPlat={use:async(n)=>{if(n==='downloads')return{save:async(x)=>{(window.__dl=window.__dl||[]).push(x.filename)}};return{collection:(k)=>({onSnapshot:(f)=>{const emit=()=>f({docs:(data[k]||[]).map(o=>({id:o.id,data:()=>o}))});setTimeout(emit,10);window.__em[k]=emit},doc:(id)=>({set:async(o)=>{const a=data[k];const i=a.findIndex(x=>x.id==id);if(i<0)a.push(o);else a[i]=o;window.__em[k]()},delete:async()=>{data[k]=data[k].filter(x=>x.id!=id);window.__em[k]()}})})}}};
 },{theme:o.theme,data:o.data});
 await p.goto(FILE);if(o.theme==='light')await p.evaluate(()=>applyTheme('light'));await p.waitForTimeout(o.wait===undefined?1600:o.wait);
 return {b,p,errs};
};
