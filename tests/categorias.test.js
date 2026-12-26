const {launch,SC}=require('./common.js');
const L=[
{categoria:"mercado",data:"2026-12-11",desc:"",id:"a1",tipo:"gasto",valor:68},
{categoria:"Trabalho",data:"2026-12-11",desc:"Italin",id:"a2",tipo:"ganho",valor:117},
{categoria:"Gasolina",data:"2026-12-12",desc:"Pix",id:"a3",tipo:"gasto",valor:15},
{categoria:"Trabalho",data:"2026-12-12",desc:"Italian",id:"a4",tipo:"ganho",valor:187},
{categoria:"Trabalho",data:"2026-12-15",desc:"99",id:"a5",tipo:"ganho",valor:85},
{categoria:"Trabalho",data:"2026-12-16",desc:"99/italin",id:"a6",tipo:"ganho",valor:124.3},
{categoria:"Internet",data:"2026-12-17",desc:"Plano claro",id:"a7",tipo:"gasto",valor:50},
{categoria:"Lanche",data:"2026-12-17",desc:"",id:"a8",tipo:"gasto",valor:22},
{categoria:"Pet shop",data:"2026-12-17",desc:"",id:"a9",tipo:"gasto",valor:40}];
(async()=>{
 const {b,p,errs}=await launch({w:420,h:900,theme:'dark',today:'2026-12-17T08:00:00',data:{lanc:L,contas:[],pagos:[],orc:[],metas:[],vals:[]}});
 await p.waitForTimeout(3500);
 console.log('cats após auto-fix:',await p.evaluate(()=>S.lanc.map(e=>e.categoria+'/'+e.desc).join(' | ')));
 await p.screenshot({path:SC+'toast.png'});
 await p.click('#toast .tu').catch(()=>console.log('sem toast'));await p.waitForTimeout(500);
 console.log('após desfazer:',await p.evaluate(()=>S.lanc.map(e=>e.categoria+'/'+e.desc).join(' | ')));
 await p.evaluate(()=>catApply(false));await p.waitForTimeout(500);
 // formulário
 await p.evaluate(()=>{lanTipo("gasto")});await p.waitForTimeout(400);
 await p.screenshot({path:SC+'form_gasto.png'});
 await p.click('#flc .cc[data-v="Alimentação"]');await p.waitForTimeout(200);
 console.log('ct',await p.inputValue('#ct'));
 await p.click('#flc .seg label:first-child span');await p.waitForTimeout(300);
 console.log('ct ganho',await p.inputValue('#ct'),'| chips desc:',await p.evaluate(()=>[...document.querySelectorAll('#dsc .cc')].map(x=>x.textContent).join(',')));
 await p.screenshot({path:SC+'form_ganho.png'});
 await p.evaluate(()=>shClose());
 await p.click('[data-a=fab]:visible');await p.waitForTimeout(400);await p.screenshot({path:SC+'qk2.png'});
 await p.evaluate(()=>shClose());
 await p.click('[data-t=mais]');await p.waitForTimeout(600);
 await p.evaluate(()=>{const d=document.querySelector('#d-cat');d.open=true;d.scrollIntoView()});await p.waitForTimeout(300);
 await p.screenshot({path:SC+'catm.png'});
 await p.click('#catm [data-x=cren][data-v="Pet shop"]');await p.waitForTimeout(300);
 await p.screenshot({path:SC+'cgc.png'});await p.fill('#cgv','Pet');await p.selectOption('#cgk','Compras');await p.click('#cgc button[type=submit]');await p.waitForTimeout(500);
 console.log('renomeado:',await p.evaluate(()=>S.lanc.filter(e=>/pet/i.test(e.desc)).map(e=>e.categoria+'/'+e.desc).join()));
 await p.click('[data-t=sum]');await p.waitForTimeout(700);await p.screenshot({path:SC+'sum_cat.png',fullPage:true});
 console.log(errs.join('|')||'sem erros');await b.close();
})();
