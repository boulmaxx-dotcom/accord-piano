const h=require('./banc.js');(async()=>{const {b,p}=await h.open(process.env.PORT||8000);
for(const mode of ['#mWait','#mFollow','#mTempo']){await p.click(mode);await p.click('#srcKeys');await p.click('#lessons button[data-id="cinq"] b');await p.waitForTimeout(200);await p.click('#play');
await p.evaluate(async()=>{const {S,P,noteOn}=accordDebug,N=S.lesson.notes;let w=0;const t0=Date.now();while(P.playing&&Date.now()-t0<20000){await new Promise(r=>setTimeout(r,25));if(S.mode==='tempo'){N.forEach((n,i)=>{if(!P.count&&!P.res[i].ok&&P.pos>=n.b)noteOn(n.m,performance.now()/1000,'usb')})}
 else if(P.hold!==null){const i=N.findIndex((n,i)=>!P.res[i].ok);if(i===3&&!w){w=1;noteOn(66,performance.now()/1000,'usb');await new Promise(r=>setTimeout(r,200))}noteOn(N[i].m,performance.now()/1000,'usb')}}});
await p.waitForTimeout(200);console.log(mode,(await p.textContent('#report')).replace(/\s+/g,' '));await p.evaluate(()=>document.querySelector('#ovX').click())}
// métronome sur grille : clics comptés sur 10 s d'écoute
await p.click('#mWait');await p.click('#lessons button[data-id="lib:3TWyWhq9hVs"] b');await p.waitForTimeout(800);
await p.evaluate(()=>{const o=AudioContext.prototype.createOscillator;window.ck=[];AudioContext.prototype.createOscillator=function(){const x=o.call(this);setTimeout(()=>ck.push([+(performance.now()/1000).toFixed(2),x.frequency.value]),0);return x}});
await p.click('#metro');await p.click('#listen');await p.waitForTimeout(9000);await p.screenshot({path:require('os').tmpdir()+'/accord.png'});console.log('métronome',await p.evaluate(()=>JSON.stringify(ck.map((c,i)=>[i?+(c[0]-ck[i-1][0]).toFixed(2):0,c[1]>1500?'FORT':'·']))));console.log(await p.textContent('#tlLabel'));await b.close()})()
