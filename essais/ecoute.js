const h=require('./banc.js');(async()=>{for(const port of [process.env.PORT||8000]){const {b,p}=await h.open(port);
for(const id of ['jingle','lib:6jSLH9CDPPQ']){await p.click(`#lessons button[data-id="${id}"] b`);await p.waitForTimeout(600);
const meas=async l=>{const r=[];for(let i=0;i<10;i++){await p.waitForTimeout(200);r.push(await p.evaluate(()=>outRms()))}console.log(port,id,l,'max',Math.max(...r),'pos',await p.evaluate(()=>accordDebug.P.pos.toFixed(2)),await p.evaluate(()=>JSON.stringify(accordDebug.audio?.())))};
await p.click('#listen');await meas('ecoute1');
for(let k=0;k<3;k++){await p.click('#pause');await p.waitForTimeout(k*700+150);await meas('pause');await p.click('#listen');await meas('reprise')}
await p.keyboard.press('Space');await meas('pause par Espace');await p.click('#listen');await meas('reprise');await p.click('#pause')}
await b.close()}})()
