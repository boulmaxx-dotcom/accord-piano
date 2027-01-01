// Mauvaise octave, une seule main : rien ne doit passer. Piano USB, puis faux micro en accéléré (échantillons du dépôt, ffmpeg nécessaire).
// « limite » : quelques cas que le micro ne peut pas trancher, quand une main double l'autre à l'octave (1 à 2 groupes par ligne).
// node essais/octave.js [morceau...]   Au micro, chaque groupe de notes est joué seul, dans cinq versions.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path'),rec=require('./enregistrement.js');
const port=process.env.PORT||8000,ids=process.argv.length>2?process.argv.slice(2):['lune','gsol','lib:p29JUpsOSTE','lib:3TWyWhq9hVs'],SR=48000,GAP=1.3;
const nm={};for(let o=0;o<8;o++)for(const [m,s] of [[21,'A0'],[24,'C1'],[27,'Ds1'],[30,'Fs1']])nm[m+12*o]=s.slice(0,-1)+(+s.slice(-1)+o);
const cache={},near=m=>Object.keys(nm).map(Number).filter(k=>k<=108).sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0];
const sample=k=>cache[k]??=(()=>{const b=execFileSync('ffmpeg',['-v','error','-i',path.join(__dirname,'../samples/piano',nm[k]+'.mp3'),'-t','2.5','-ac','1','-ar','48000','-f','s16le','-'],{maxBuffer:1<<28});return new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))})();
const render=ev=>{const X=new Float32Array(SR*(ev.at(-1).t+GAP+.3)|0);let r=7;for(let i=0;i<X.length;i++){r=r*16807%2147483647;X[i]=(r/1073741823.5-1)*.0008}
 for(const {t,ms} of ev)for(const m of ms){const k=near(m),s=sample(k),q=2**((m-k)/12),o=Math.round(t*SR);for(let i=0;i<.95*SR;i++){const p=i*q,j=p|0;if(j+1>=s.length)break;X[o+i]+=.2/32768*(s[j]+(s[j+1]-s[j])*(p-j))*(i>.7*SR?Math.exp(-(i/SR-.7)*25):1)}}
 return Buffer.from(Int16Array.from(X,v=>Math.max(-1,Math.min(1,v))*32767).buffer)};
const open=async(b,id)=>{const p=await b.newPage();await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(700);for(let k=0;k<40&&await p.evaluate(i=>accordDebug.S.lesson.id!==i,id);k++){await p.evaluate(i=>document.querySelector(`#lessons button[data-id="${i}"] b`)?.click(),id);await p.waitForTimeout(150)}return p};
const groups=q=>q.evaluate(()=>{const G=[];accordDebug.S.lesson.notes.forEach((n,i)=>{const l=G[G.length-1];l&&n.b-l.b<=.08?l.n.push({m:n.m,h:n.h,i}):G.push({b:n.b,n:[{m:n.m,h:n.h,i}]})});return G});
Object.assign(exports,{render,open,groups});
const both=g=>new Set(g.n.map(n=>n.h)).size===2;
if(require.main===module)(async()=>{const b=await chromium.launch();let fail=0;const say=(ok,...x)=>{if(!ok)fail++;console.log(ok===2?'limite':ok?'bon   ':'ÉCHEC ',...x)};
 const p=await open(b,'gsol');
 for(const mode of ['#mWait','#mFollow']){const r=await p.evaluate(async mode=>{const {S,P,noteOn}=accordDebug,N=S.lesson.notes,wait=ms=>new Promise(r=>setTimeout(r,ms)),hit=m=>noteOn(m,performance.now()/1000,'usb');
   document.querySelector(mode).click();accordDebug.seek(0);document.querySelector('#play').click();for(let i=0;i<200&&P.hold===null;i++)await wait(25);
   const g=N.map((n,i)=>i).filter(i=>N[i].b<.08),done=()=>g.filter(i=>P.res[i].ok).length;await wait(250);
   for(const i of g){hit(N[i].m+12);hit(N[i].m-12)}const oct=done(),errs=P.errs.length;
   for(const i of g)hit(N[i].m);const ok=done()===g.length;
   // la main droite seule, groupe après groupe
   accordDebug.seek(0);await wait(300);const bs=[...new Set(N.filter(n=>n.h==='R').map(n=>n.b))].slice(0,6);for(const x of bs){for(const n of N)if(n.h==='R'&&n.b===x)hit(n.m);await wait(250)}
   const left=N.filter((n,i)=>n.h==='L'&&P.res[i].ok).length;document.querySelector('#pause').click();return {oct,errs,ok,left}},mode);
  say(!r.oct&&r.errs,'USB',mode,'autre octave acceptée',r.oct);say(r.ok,'USB',mode,'bonnes touches acceptées');say(!r.left,'USB',mode,'une seule main : notes de l\'autre passées',r.left)}
 await p.close();
 await Promise.all(ids.map(async id=>{const q=await open(b,id);
  let G=await groups(q);await q.close();
  // des groupes assez éloignés de leurs voisins pour être joués seuls, notes dans l'étendue des échantillons
  G=G.filter((g,i)=>G[i+1]&&G[i+1].b-g.b>.2&&g.n.every(n=>n.m>=36&&n.m<=88));const two=G.filter(both);G=[...G.filter(g=>!both(g)).slice(0,12),...two.slice(0,12)].sort((x,y)=>x.b-y.b);
  const V={juste:g=>g.n.map(n=>n.m),'trop haut':g=>g.n.map(n=>n.m+12),'trop bas':g=>g.n.map(n=>n.m-12),'gauche seule':g=>both(g)&&g.n.filter(n=>n.h==='L').map(n=>n.m),'droite seule':g=>both(g)&&g.n.filter(n=>n.h==='R').map(n=>n.m)};
  await Promise.all(['#mWait','#mFollow'].map(async mode=>{const plan=[];for(const v in V)for(const g of G){const ms=V[v](g);if(ms)plan.push({v,g,ms:[...new Set(ms)]})}
   plan.forEach((x,i)=>x.t=1+i*GAP);const r=await rec.run({browser:b,port,pcm:render(plan),id,mode,seeks:[...plan.map(x=>({t:x.t-.15,b:x.g.b})),{t:plan.at(-1).t+GAP-.15,b:0}]});
   for(const v in V){const l=plan.map((x,i)=>({...x,c:r.checks[i+1]})).filter(x=>x.v===v);if(!l.length)continue;
    const pass=l.filter(x=>x.g.n.every(n=>x.c.res[n.i]!=='.')),named=l.filter(x=>x.c.errs.some(m=>x.ms.includes(m))).length,wrong=v==='juste'?l.filter(x=>!pass.includes(x)):pass;
    say(v==='juste'?wrong.length<=l.length*.1:!wrong.length||(wrong.length<=2&&2),id,mode,v.padEnd(12),`passés ${pass.length}/${l.length}`,`signalés ${named}`,wrong.slice(0,6).map(x=>x.g.n.map(n=>n.m+n.h).join('+')).join('  '))}}))}));
 await b.close();console.log(fail?fail+' échec(s)':'tout est bon');process.exitCode=fail?1:0})();
