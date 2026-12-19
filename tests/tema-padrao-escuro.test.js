const {launch}=require('./common.js');
(async()=>{
 // banco com tema salvo = light e localStorage = light: deve abrir escuro mesmo assim
 const r=await launch({w:420,h:900,today:'2027-01-03T12:00:00',data:{prefs:[{id:'tema',v:'light'}]},wait:2500});
 await r.p.evaluate(()=>{try{localStorage.setItem('cf27tema','light')}catch(e){}});
 console.log('abre em:',await r.p.evaluate(()=>document.documentElement.getAttribute('data-theme')));
 await r.p.click('#thm');await r.p.waitForTimeout(3200);
 console.log('após apertar:',await r.p.evaluate(()=>document.documentElement.getAttribute('data-theme')));
 await r.p.click('#thm');await r.p.waitForTimeout(3200);
 console.log('apertando de novo:',await r.p.evaluate(()=>document.documentElement.getAttribute('data-theme')),'| erros:',r.errs.join('|')||'nenhum');
 await r.b.close()
})();
