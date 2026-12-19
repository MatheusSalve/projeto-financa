const {launch,SC}=require('./common.js');
(async()=>{
 const R=async(name,today,data,extra)=>{
  const {b,p,errs}=await launch({w:420,h:900,theme:'dark',today,data});
  await p.click('[data-t=con]');await p.waitForTimeout(900);
  const txt=await p.evaluate(()=>{const e=document.getElementById('conhero');return e.style.display=='none'?'(oculto)':e.innerText.replace(/\n+/g,' | ')});
  console.log(name,'=>',txt);
  await p.locator('#conhero').screenshot({path:SC+'hero_'+name+'.png'}).catch(()=>{});
  if(extra)await extra(p);
  console.log(name,'erros:',errs.join(' | ')||'nenhum');await b.close()};
 await R('normal','2027-01-03T12:00:00');
 await R('hoje','2027-01-04T12:00:00');
 await R('atrasada','2027-01-06T12:00:00');
 await R('coberta','2027-01-03T12:00:00',{lanc:[{id:'x1',tipo:'ganho',data:'2027-01-02',valor:900,categoria:'Trabalho',desc:'99'}]});
 await R('parcial','2027-01-03T12:00:00',{lanc:[{id:'x1',tipo:'ganho',data:'2027-01-02',valor:200,categoria:'Trabalho',desc:'99'}]});
 await R('ano','2027-01-03T12:00:00',undefined,async p=>{await p.click('[data-x=cva]');await p.waitForTimeout(500);console.log('ano visível?',await p.evaluate(()=>document.getElementById('conhero').style.display!='none'));await p.click('[data-x=cvm]');await p.waitForTimeout(400);console.log('mês volta?',await p.evaluate(()=>document.getElementById('conhero').style.display!='none'))});
 await R('semcontas','2027-01-03T12:00:00',{contas:[],pagos:[]});
 await R('paguei','2027-01-03T12:00:00',undefined,async p=>{await p.click('#conhero [data-a=paga2]');await p.waitForTimeout(700);console.log('depois de pagar:',await p.evaluate(()=>document.getElementById('conhero').innerText.split('\n').slice(0,3).join(' | ')))});
})();
