const h=require('./banc.js');(async()=>{const [,,id,mode,speed]=process.argv;const {b,p}=await h.open(process.env.PORT||8000);
await p.click(mode);await p.click('#srcMic');await p.waitForTimeout(300);await p.click(`#lessons button[data-id="${id}"] b`);await p.waitForTimeout(700);await p.click('#play');await p.waitForTimeout(500);
if(mode==='#mTempo')await p.waitForFunction(()=>!accordDebug.P.count,null,{polling:10});
const r=await p.evaluate(async sp=>{const {S,P}=accordDebug,N=S.lesson.notes,bps=S.lesson.bpm/60*sp,b0=S.mode==='tempo'?P.pos:N[0].b,g=[];N.forEach(n=>{if(n.b<b0-.05)return;const l=g[g.length-1];if(l&&n.b-l.b<=.08)l.m.push(n.m);else g.push({b:n.b,m:[n.m],d:n.d})});
 const t0=performance.now(),G=g.filter(x=>(x.b-b0)/bps<14),lag=[];for(const x of G){const w=t0+(x.b-b0)/bps*1000-performance.now();if(w>0)await new Promise(r=>setTimeout(r,w));micPlay(x.m,.2,Math.max(.1,x.d/bps*.85));lag.push(x.b-P.pos)}
 const stop=performance.now();await new Promise(r=>setTimeout(r,900));const p1=P.pos;await new Promise(r=>setTimeout(r,900));
 const last=G[G.length-1].b;const nx=N.findIndex((n,i)=>!P.res[i].ok&&!P.res[i].miss);
 return {joués:G.length,ok:N.filter((n,i)=>n.b<=last+.08&&P.res[i].ok).length+'/'+N.filter(n=>n.b<=last+.08&&n.b>=b0-.05).length,manqués:P.res.filter(r=>r.miss).length,erreurs:P.errs.length,retardMaxTemps:+Math.max(...lag).toFixed(2),arrêté:p1===P.pos,posSurProchaine:nx<0?'fin':+(N[nx].b-P.pos).toFixed(3),v:+P.v.toFixed(2),off:[...P.res].filter(r=>r.off!==null).map(r=>Math.round(r.off*1000)).slice(0,12)}},+speed);
console.log(id,mode,speed,JSON.stringify(r));await b.close()})()
