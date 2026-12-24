const h=require('./banc.js');(async()=>{const [,,mode,bad,...ids]=process.argv;const {b,p}=await h.open(process.env.PORT||8000);
await p.click(mode);await p.click('#srcMic');await p.waitForTimeout(400);
for(const id of ids)for(const gain of [.1]){await p.click(`#lessons button[data-id="${id}"] b`);await p.waitForTimeout(600);await p.click('#play');
let ok=0,tot=0,spur=0,named=0,badn=0,acc=[],lat=[];const played=new Set();
for(let k=0;k<9;k++){await p.waitForFunction(()=>accordDebug.P.hold!==null||!accordDebug.P.playing,null,{timeout:9000}).catch(()=>{});
 const g=await p.evaluate(()=>{const {P,S}=accordDebug;if(!P.playing)return null;const N=S.lesson.notes,i=N.findIndex((n,i)=>!P.res[i].ok);const x=N.map((n,i)=>i).filter(i=>!P.res[i].ok&&Math.abs(N[i].b-N[i].b*0-N[N.findIndex((n,j)=>!P.res[j].ok)].b)<=.08);return {x,m:x.map(i=>N[i].m),okd:P.res.map((r,i)=>r.ok?i:-1).filter(i=>i>=0)}});
 if(!g)break;spur+=g.okd.filter(i=>!played.has(i)).length;g.okd.forEach(i=>played.add(i));tot++;
 if(+bad&&k%3==1){badn++;const w=Math.max(...g.m)+[1,2,-1,3][k%4];await p.evaluate(([m,g])=>micPlay(m,g,.35),[[w],gain]);await p.waitForTimeout(700);const e=await p.evaluate(()=>accordDebug.P.err&&accordDebug.P.err.m);if(e===w)named++;else acc.push(`joué ${w} dit ${e}`)}
 const nb=await p.evaluate(()=>accordDebug.P.errs.length);
 await p.evaluate(([m,g])=>micPlay(m,g,.4),[g.m,gain]);const t=Date.now();let d=false;while(Date.now()-t<650){d=await p.evaluate(x=>x.every(i=>accordDebug.P.res[i].ok),g.x);if(d)break;await p.waitForTimeout(15)}if(d){ok++;lat.push(Date.now()-t)}
 await p.waitForTimeout(Math.max(0,650-(Date.now()-t)));g.x.forEach(i=>played.add(i));
 const er=await p.evaluate(n=>accordDebug.P.errs.slice(n).map(e=>e.m),nb);if(er.length)acc.push(g.m.join('+')+' accusé '+er);
 if(!d){acc.push('bloqué '+g.m.join('+'));await p.evaluate(x=>{x.forEach(i=>accordDebug.P.res[i].ok=true);accordDebug.P.hold=null},g.x)}}
lat.sort((a,b)=>a-b);console.log(id,'gain',gain,'ok',ok+'/'+tot,'sautées',spur,'nommées',named+'/'+badn,'latence',lat[lat.length>>1],acc.join(' ; '));
if(await p.evaluate(()=>accordDebug.P.playing))await p.click('#pause')}
await b.close()})()
