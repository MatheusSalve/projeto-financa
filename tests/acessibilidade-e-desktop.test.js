const {launch,SC}=require('./common.js');
(async()=>{
 // 1) sistema em modo claro, sem preferência salva -> deve abrir escuro
 let r=await launch({w:420,h:900,cs:'light',today:'2027-01-03T12:00:00'});
 console.log('SO claro => tema do app:',await r.p.evaluate(()=>document.documentElement.getAttribute('data-theme')),'| fundo:',await r.p.evaluate(()=>getComputedStyle(document.body).backgroundColor));
 await r.b.close();
 // 2) movimento reduzido: sem moedas e sem contadores, mas tudo visível e tema troca na hora
 r=await launch({w:420,h:900,rm:true,today:'2027-01-03T12:00:00',wait:300});
 console.log('reduzido: fxwait?',await r.p.evaluate(()=>document.documentElement.classList.contains('fxwait')),'| spans:',await r.p.evaluate(()=>document.querySelectorAll('.nm').length),'| kpi:',await r.p.evaluate(()=>document.querySelector('#kpi').innerText.replace(/\n+/g,' ').slice(0,60)));
 await r.p.click('#thm');await r.p.waitForTimeout(250);
 console.log('reduzido: tema após clique:',await r.p.evaluate(()=>document.documentElement.getAttribute('data-theme')),'| canvas:',await r.p.evaluate(()=>!!document.getElementById('coinfx')));
 console.log('erros:',r.errs.join('|')||'nenhum');await r.b.close();
 // 3) desktop: transição
 r=await launch({w:1100,h:800,today:'2027-01-03T12:00:00'});
 await r.p.click('#thm');await r.p.waitForTimeout(900);await r.p.screenshot({path:SC+'th_desk.png'});await r.p.waitForTimeout(2400);
 console.log('desktop tema:',await r.p.evaluate(()=>document.documentElement.getAttribute('data-theme')),'| erros:',r.errs.join('|')||'nenhum');await r.b.close();
})();
