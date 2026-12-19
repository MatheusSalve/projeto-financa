const {launch,SC}=require('./common.js');
(async()=>{
 let {b,p,errs}=await launch({w:420,h:900,theme:'dark',today:'2026-12-15T20:40:00'});
 await p.click('[data-t=cal]');await p.waitForTimeout(700);
 await p.screenshot({path:SC+'cal2.png'});
 // undo lançamento
 await p.click('[data-t=sum]');await p.waitForTimeout(600);
 const n0=await p.evaluate(()=>S.lanc.length);
 await p.evaluate(()=>document.querySelector('#ll [data-a=del]').click());await p.waitForTimeout(400);
 const n1=await p.evaluate(()=>S.lanc.length);
 await p.screenshot({path:SC+'undo.png'});
 await p.click('#toast .tu');await p.waitForTimeout(500);
 console.log('lanc',n0,n1,await p.evaluate(()=>S.lanc.length));
 // undo conta
 await p.click('[data-t=con]');await p.waitForTimeout(500);
 await p.click('[data-x=cgo]').catch(()=>{});
 await p.evaluate(()=>{sel=1;});
 const c0=await p.evaluate(()=>S.contas.length);
 await p.evaluate(()=>document.querySelector('#confix [data-x=cdel],#confix [data-a=cdel]').click());await p.waitForTimeout(400);
 const c1=await p.evaluate(()=>S.contas.length);await p.click('#toast .tu');await p.waitForTimeout(500);
 console.log('contas',c0,c1,await p.evaluate(()=>S.contas.length),'pagos',await p.evaluate(()=>S.pagos.length));
 // relatório
 await p.evaluate(()=>{window.__r=rptHtml()});
 const html=await p.evaluate(()=>window.__r);
 const pg=await b.newPage({viewport:{width:900,height:900}});await pg.setContent(html);await pg.screenshot({path:SC+'rpt.png',fullPage:true});
 await p.click('[data-t=sum]');await p.waitForTimeout(500);await p.click('[data-x=rpt]');await p.waitForTimeout(400);
 console.log('dl',await p.evaluate(()=>JSON.stringify(window.__dl)),errs.join('|')||'sem erros');await b.close();
 ({b,p,errs}=await launch({w:420,h:900,theme:'dark',today:'2026-12-15T20:40:00',data:{contas:[],lanc:[],pagos:[],orc:[],metas:[],vals:[]}}));
 await p.waitForTimeout(500);await p.screenshot({path:SC+'empty2.png'});
 await p.click('[data-x=onc]');await p.waitForTimeout(600);
 console.log('onc ->',await p.evaluate(()=>[document.body.dataset.tab,document.querySelector('#cfc').classList.contains('sheet')].join()),errs.join('|')||'sem erros');await b.close();
})();
