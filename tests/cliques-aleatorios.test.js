const {launch,SC}=require('./common.js');
const scen={
 real:{today:'2026-12-15T20:40:00'},
 vazio:{today:'2027-03-10T10:00:00',data:{contas:[],lanc:[],pagos:[],orc:[],metas:[],vals:[]}},
 jan:{today:'2027-01-03T12:00:00'},
 tarde:{today:'2029-06-20T12:00:00'},
};
(async()=>{
 for(const [nm,o] of Object.entries(scen)){
  const {b,p,errs}=await launch({w:420,h:900,theme:'dark',...o});
  p.on('dialog',d=>d.accept('50'));
  let clicks=0;const skip=/del|rst|reset|clear|zera|limp|apag|rem|imp$|ximp/;
  for(const t of ['res','cal','con','sum','mais']){
   await p.evaluate(s=>{if(document.querySelector('.sheet'))shClose();document.querySelector(s).click()},'[data-t='+t+']');await p.waitForTimeout(400);
   if(t=='mais')await p.evaluate(()=>document.querySelectorAll('details.acc').forEach(d=>d.open=true));
   const n=await p.evaluate(()=>{window.__els=[...document.querySelectorAll('[data-a],[data-x]')].filter(e=>e.offsetParent);return window.__els.length});
   for(let i=0;i<n;i++){
    const r=await p.evaluate((i)=>{const e=window.__els[i];const k=e.dataset.a||e.dataset.x||'';if(/del|rst|reset|clear|zera|limp|apag|rem|imp$/.test(k))return 'skip';
      try{e.click()}catch(x){return 'ERR '+x.message}
      if(document.querySelector('.sheet')&&window.shClose)shClose();return 'ok'},i);
    if(r=='ok')clicks++;else if(r!='skip')console.log(nm,t,'->',r);
    await p.waitForTimeout(40);await p.evaluate(()=>{if(document.querySelector('.sheet'))shClose()});
    // re-fetch elements if tab changed
    const tabNow=await p.evaluate(()=>document.body.dataset.tab);
    if(tabNow!==t){await p.evaluate(s=>{if(document.querySelector('.sheet'))shClose();document.querySelector(s).click()},'[data-t='+t+']');await p.waitForTimeout(150);await p.evaluate(()=>{window.__els=[...document.querySelectorAll('[data-a],[data-x]')].filter(e=>e.offsetParent)})}
   }
  }
  console.log(nm,'cliques',clicks,errs.length?errs.slice(0,6).join(' || ').slice(0,900):'sem erros');
  await b.close();
 }
})();
