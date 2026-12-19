const {launch,SC}=require('./common.js');
(async()=>{
 const out=[];
 for(const theme of ['dark','light'])for(const [w,h,tag] of [[420,900,'m'],[1100,800,'d']]){
  const {b,p,errs}=await launch({w,h,theme,today:'2027-01-03T12:00:00'});
  for(const t of ['res','cal','con','sum','mais']){
   await p.click('[data-t='+t+']');await p.waitForTimeout(900);
   if(t=='mais')await p.evaluate(()=>document.querySelectorAll('details.acc').forEach(d=>d.open=true));
   await p.waitForTimeout(500);
   await p.screenshot({path:`${SC}sw_${theme}_${tag}_${t}.png`,fullPage:true});
  }
  out.push(theme+' '+tag+': '+(errs.join(' | ')||'ok'));await b.close();
 }
 console.log(out.join('\n'));
})();
