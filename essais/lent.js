// Jeu lent, avec des arrêts, comme quelqu'un qui apprend : le défilement doit attendre chaque note.
// node essais/lent.js <morceau> <cas> <début en temps> [main B|R|L]   cas : sec, pedale, melodie ou basse (une seule note de chaque accord), silence
const h=require('./banc.js');(async()=>{const [,,id,cas,start,main='B']=process.argv;const {b,p}=await h.open(process.env.PORT||8000);
await p.evaluate(c=>{ // pièce qui résonne ; avec la pédale, longue résonance de toutes les cordes
 const o=AudioContext.prototype.createMediaStreamDestination;AudioContext.prototype.createMediaStreamDestination=function(){const d=o.call(this),n=this.createConvolver(),sr=this.sampleRate,ped=c==='pedale',L=sr*(ped?4:1.3)|0,ir=this.createBuffer(1,L,sr),x=ir.getChannelData(0);let s=7;for(let i=0;i<L;i++){s=s*16807%2147483647;x[i]=(s/1073741823.5-1)*Math.exp(-i/sr/(ped?1.1:.28))*(ped?.009:.012)}x[0]=1;n.normalize=false;n.buffer=ir;n.connect(d);n.stream=d.stream;
  window.leak=this.createGain();leak.connect(d);window.fakeCtx=this;return n};
 // l'appli s'entend elle-même : sa sortie revient dans le micro du téléphone
 window.linkLeak=()=>{const c=window.__tap.context,o=c.createMediaStreamDestination.call?c:0;const ms=new MediaStreamAudioDestinationNode(c);ms.context.__fake=0;AudioNode.prototype.connect.call(window.__tap,ms);const src=fakeCtx.createMediaStreamSource(ms.stream);leak.gain.value=.5;src.connect(leak)};
},cas);
await p.click('#mFollow');await p.waitForTimeout(300);await p.click(`#lessons button[data-id="${id}"] b`);await p.waitForTimeout(900);if(main!=='B')await p.click('#h'+main);
await p.evaluate(s=>accordDebug.seek(s),+start);await p.click('#play');await p.waitForTimeout(300);if(main!=='B')await p.evaluate(()=>linkLeak());
const r=await p.evaluate(async([cas,main])=>{const {S,P}=accordDebug,N=S.lesson.notes,A=i=>main==='B'||N[i].h===main,wait=ms=>new Promise(r=>setTimeout(r,ms));let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const nh=()=>(accordDebug.hits||[]).length;let h0=0;const next=()=>{const i=N.findIndex((n,i)=>A(i)&&!P.res[i].ok&&!P.res[i].miss&&n.b>=P.pos-.08);return i<0?null:N.map((n,j)=>j).filter(j=>A(j)&&N[j].b>=N[i].b-1e-6&&N[j].b-N[i].b<=.08)};
 let again=0,over=0,stuck=0,k=0,log=[];const t0=performance.now();
 while(performance.now()-t0<34000){const g=next();if(!g)break;k++;const b=N[g[0]].b,top=Math.max(...g.map(i=>N[i].m)),low=Math.min(...g.map(i=>N[i].m));
  const ms=cas==='silence'?[]:cas==='melodie'?[top]:cas==='basse'?[low]:g.map(i=>N[i].m);
  // on repère les notes déjà passées avant d'avoir joué ce groupe
  h0=nh();if(ms.length)micPlay(ms,.12+.14*rnd(),cas==='pedale'?3.5:.5+.5*rnd());
  await wait(700+900*rnd());
  if(ms.length===g.length&&g.some(i=>!P.res[i].ok)){again++;micPlay(ms,.2,cas==='pedale'?3.5:.7);await wait(1100)} // on rejoue une fois, comme on le ferait
  const g2=next(),b2=g2?N[g2[0]].b:1e9,groups=[...new Set(N.filter((n,i)=>A(i)&&n.b>b+.08&&n.b<b2-1e-6).map(n=>n.b.toFixed(1)))];
  if(ms.length&&b2<=b+1e-6){stuck++;log.push('bloqué '+ms);g.forEach(i=>P.res[i].ok=true);P.hold=null}
  if(groups.length){over+=groups.length;log.push('joué '+ms+'@'+b.toFixed(1)+' puis avancé de '+groups.length+' : '+(accordDebug.hits||[]).slice(h0).map(h=>[h.b.toFixed(1),h.e+'<'+h.q,h.clear?'C':'',h.again?'A':'','ons'+h.ons,'up'+h.up,h.rms+'/'+h.strike,'yin'+h.yin,'same'+h.same].join(' ')).join(' | '))}
  if(ms.length&&ms.length<g.length&&b2>b+.08&&!groups.length)log.push('passé sans '+g.map(i=>N[i].m).filter(m=>!ms.includes(m))+' @'+b.toFixed(1)),over++;
  if(!ms.length&&b2>b+.05){over++;log.push('avancé sans jouer @'+b.toFixed(1))}
 }return {groupes:k,avances:over,rejouées:again,bloqués:stuck,erreurs:P.errs.length,détail:log.slice(0,7)}},[cas,main]);
console.log(id,cas,'main',main,'@'+start,JSON.stringify(r));await b.close()})()
