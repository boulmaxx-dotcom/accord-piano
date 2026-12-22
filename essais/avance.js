// avance injustifiée : piano dans une pièce qui résonne, pédale, notes jouées lentement puis arrêt
const h=require('./banc.js');(async()=>{const [,,id,sp,mul,pct]=process.argv;const {b,p}=await h.open(process.env.PORT||8000);
await p.evaluate(()=>{const o=AudioContext.prototype.createMediaStreamDestination;AudioContext.prototype.createMediaStreamDestination=function(){const d=o.call(this),n=this.createConvolver(),L=48000*1.3|0,ir=this.createBuffer(1,L,this.sampleRate),x=ir.getChannelData(0);let s=7;for(let i=0;i<L;i++){s=s*16807%2147483647;x[i]=(s/1073741823.5-1)*Math.exp(-i/13000)*.012}x[0]=1;n.normalize=false;n.buffer=ir;n.connect(d);n.stream=d.stream;return n}});
await p.click('#mFollow');await p.waitForTimeout(300);await p.click(`#lessons button[data-id="${id}"] b`);await p.waitForTimeout(700);await p.click('#play');await p.waitForTimeout(500);
const r=await p.evaluate(async([sp,mul])=>{const {S,P}=accordDebug,N=S.lesson.notes,bps=S.lesson.bpm/60*sp,b0=N[0].b,g=[];N.forEach(n=>{const l=g[g.length-1];if(l&&n.b-l.b<=.08)l.m.push(n.m);else g.push({b:n.b,m:[n.m],d:n.d})});
 const G=g.filter(x=>(x.b-b0)/bps<13),t0=performance.now();let over=0,lead=0,vmax=0;const nx=()=>{const i=N.findIndex((n,i)=>!P.res[i].ok&&!P.res[i].miss);return i<0?1e9:N[i].b};
 const iv=setInterval(()=>vmax=Math.max(vmax,P.v),50);
 for(const x of G){const w=t0+(x.b-b0)/bps*1000-performance.now();if(w>0)await new Promise(r=>setTimeout(r,w));const d=nx()-x.b;if(d>.09){over++;lead=Math.max(lead,d)}micPlay(x.m,.2,Math.max(.15,x.d/bps*mul))}
 await new Promise(r=>setTimeout(r,3000));clearInterval(iv);const last=G[G.length-1].b;
 return {joués:G.length,avances:over,avanceMax:+lead.toFixed(2),aprèsArrêt:+(Math.max(0,P.pos-last)).toFixed(2),prochainAttendu:+((g[G.length]||{b:0}).b-last).toFixed(2),reste:N.filter((n,i)=>n.b<=last+.08&&!P.res[i].ok).length,vmax:+vmax.toFixed(2),erreurs:P.errs.length}},[+sp,+mul]);
console.log(id,sp,'tenue x'+mul,JSON.stringify(r));await b.close()})()
