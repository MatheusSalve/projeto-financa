const {launch,SC}=require('./common.js');
(async()=>{
 const {b,p,errs}=await launch({w:420,h:900,today:'2027-01-03T12:00:00',wait:0});
 await p.waitForTimeout(450);await p.screenshot({path:SC+'fx_mid1.png'});
 await p.waitForTimeout(2600);
 // rolar até o fim: os contadores de baixo devem contar só agora
 await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await p.waitForTimeout(350);
 console.log('após rolar:',await p.evaluate(()=>FX.recs.filter(r=>r.go).length+' tocados de '+FX.recs.length));
 await p.screenshot({path:SC+'fx_scroll_mid.png'});
 await p.waitForTimeout(1800);
 console.log('fim da rolagem:',await p.evaluate(()=>FX.recs.filter(r=>!r.done).length+' ainda não concluídos'));
 await p.evaluate(()=>window.scrollTo(0,0));
 // troca de tema
 const t0=Date.now();await p.click('#thm');
 for(const ms of [200,550,900,1250,1600,2100,2800]){await p.waitForTimeout(Math.max(0,ms-(Date.now()-t0)));await p.screenshot({path:SC+'th_'+ms+'.png'});}
 await p.waitForTimeout(1200);
 console.log('tema após clique:',await p.evaluate(()=>document.documentElement.getAttribute('data-theme')),'| canvas restante:',await p.evaluate(()=>!!document.getElementById('coinfx')),'| clip:',await p.evaluate(()=>document.documentElement.style.getPropertyValue('--clip')||'(limpo)'));
 await p.click('#thm');await p.waitForTimeout(3500);
 console.log('volta:',await p.evaluate(()=>document.documentElement.getAttribute('data-theme')));
 console.log('erros:',errs.join(' | ')||'nenhum');await b.close()
})();
