// Ordinateur : glissement à deux doigts (molette), une seule main à l'écoute, clavier visible sans défiler
const h=require('./banc.js');(async()=>{const {b,p}=await h.open(process.env.PORT||8000,{ctx:{viewport:{width:1440,height:780}}});
const ok=(n,v,x='')=>{console.log(v?'ok   ':'ÉCHEC',n,x);if(!v)process.exitCode=1},st=()=>p.evaluate(()=>({pos:accordDebug.P.pos,on:accordDebug.P.playing,demo:accordDebug.P.demo,y:scrollY}));
await p.click('#lessons button[data-id="jingle"] b');await p.waitForTimeout(300);
const r=await p.locator('#cv').boundingBox();ok('clavier visible sans défiler',r.y+r.height<=780,Math.round(r.y+r.height));
await p.mouse.move(r.x+r.width/2,r.y+100);
await p.mouse.wheel(0,-300);await p.waitForTimeout(100);const a=await st();ok('doigts vers le bas : avance',a.pos>1&&a.y===0,a.pos.toFixed(2));
await p.mouse.wheel(0,150);await p.waitForTimeout(100);const c=await st();ok('doigts vers le haut : recule',c.pos<a.pos&&c.pos>0,c.pos.toFixed(2));
await p.waitForTimeout(400);ok('à l\'arrêt, reste à l\'arrêt',!(await st()).on);
await p.click('#listen');await p.waitForTimeout(400);await p.mouse.move(r.x+r.width/2,r.y+100);await p.mouse.wheel(0,-300);await p.waitForTimeout(80);
const d=await st();ok('pendant l\'écoute : pause',!d.on&&d.demo);await p.waitForTimeout(500);const e=await st();ok('puis reprise plus loin',e.on&&e.demo&&e.pos>d.pos,e.pos.toFixed(2));
await p.mouse.wheel(0,-100);await p.waitForTimeout(50);ok('réglages cachés en jouant',await p.evaluate(()=>getComputedStyle(document.querySelector('.bar')).display==='none'&&document.querySelector('#cv').getBoundingClientRect().height>770));await p.click('#pause');await p.waitForTimeout(500);ok('le bouton pause annule la reprise et rend les réglages',!(await st()).on&&await p.locator('.bar').isVisible());
for(const m of ['L','R']){await p.click('#restart');await p.click('#h'+m);await p.click('#listen');await p.waitForTimeout(3000);
 const n=await p.evaluate(()=>{const c={L:0,R:0};accordDebug.S.lesson.notes.forEach((n,i)=>{if(accordDebug.P.res[i].auto)c[n.h]++});return c});await p.keyboard.press('Escape');await p.waitForTimeout(100);
 ok('écouter main '+m+' seule',n[m]>0&&n[m==='L'?'R':'L']===0,JSON.stringify(n))}
await p.click('#lessons button[data-id="cinq"] b');await p.waitForTimeout(200);await p.click('#hL');ok('morceau sans main gauche : prévenu',await p.evaluate(()=>accordDebug.S.hands!=='L'&&/pas de main gauche/.test(document.querySelector('#status').textContent)));
await p.evaluate(()=>accordDebug.pick('lib:0NqHhXBtEhY'));await p.waitForTimeout(1500);ok('Spider-Man : mains relevées dans la vidéo',await p.evaluate(()=>accordDebug.S.lesson.notes.filter(n=>n.b>34.5&&n.b<45&&n.m<60).every(n=>n.h==='R')));
ok('Spider-Man : version relevée dans la vidéo',await p.evaluate(()=>accordDebug.S.lesson.notes.length===2022));
await b.close()})()
