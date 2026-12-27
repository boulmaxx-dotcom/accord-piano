// Boucle A-B au doigt : téléphone couché (750 = iPhone sans les bords de l'encoche) et debout, puis ordinateur (un seul format : son nom en argument)
const h=require('./banc.js'),tmp=require('os').tmpdir();(async()=>{
const ok=(n,v,x='')=>{console.log(v?'ok   ':'ÉCHEC',n,x);if(!v)process.exitCode=1};
for(const [nom,w,ht,tel] of [['couché',750,390,1],['debout',390,844,1],['ordinateur',1440,780,0]].filter(x=>!process.argv[2]||x[0]===process.argv[2])){
 const {b,p}=await h.open(process.env.PORT||8000,{ctx:{viewport:{width:w,height:ht},hasTouch:!!tel,isMobile:!!tel,deviceScaleFactor:tel?2:1}});
 const tap=q=>tel?p.tap(q):p.click(q),st=()=>p.evaluate(()=>{const {S,P}=accordDebug;return {A:S.A,B:S.B,loop:S.loop,pos:P.pos,on:P.playing}}),lbl=()=>p.textContent('#tlLabel');
 // place la tête de lecture au milieu d'une mesure, en touchant la barre du haut comme un joueur
 const va=async m=>{const r=await p.locator('#tl').boundingBox(),f=await p.evaluate(m=>(m-.5)*4/accordDebug.S.lesson.beats,m);await p.mouse.click(r.x+r.width*f,r.y+r.height/2);await p.waitForTimeout(60)};
 await p.evaluate(()=>accordDebug.pick('jingle'));await p.waitForTimeout(200);
 const vus=await p.evaluate(()=>['#loopA','#loopB','#loop','#listen','#tPlus'].filter(q=>{const r=document.querySelector(q).getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.left>=0&&r.right<=innerWidth&&e&&e.closest(q)}));
 ok(nom+' : A, B, boucle, tempo et Écouter entiers à l\'écran',vus.length===5,vus.join(' '));
 await va(3);await tap('#loopA');await p.waitForTimeout(60);ok(nom+' : A posé',(await st()).A===8&&/A : mesure 3/.test(await lbl()),await lbl());
 await va(4);await tap('#loopB');await p.waitForTimeout(60);let s=await st();ok(nom+' : B posé, boucle active',s.B===16&&s.loop&&/boucle 3 à 4/.test(await lbl()),await lbl());
 await p.screenshot({path:`${tmp}/boucle-${nom}.png`});
 // on joue tout ce qui est attendu et on compte les retours de B vers A
 for(const mode of ['ecouter','wait','follow','tempo']){
  if(mode!=='ecouter')await p.evaluate(m=>document.querySelector({wait:'#mWait',follow:'#mFollow',tempo:'#mTempo'}[m]).click(),mode);
  await va(4);await tap(mode==='ecouter'?'#listen':'#play');
  const r=await p.evaluate(async()=>{const {S,P,noteOn}=accordDebug,N=S.lesson.notes;let n=0,max=0,min=99,last=P.pos;const t0=Date.now();
   while(Date.now()-t0<15000&&n<2){await new Promise(r=>setTimeout(r,20));if(P.count)continue;if(P.pos<last-4)n++;last=P.pos;if(n){max=Math.max(max,P.pos);min=Math.min(min,P.pos)}
    if(!P.demo&&(P.hold!==null||S.mode==='tempo'))N.forEach((x,i)=>{if(!P.res[i].ok&&Math.abs(x.b-P.pos)<.09)noteOn(x.m,performance.now()/1000,'usb')})}
   return {n,min,max}});
  ok(`${nom}, ${mode} : revient deux fois de B à A`,r.n===2&&r.min>=7.99&&r.max<16.01,JSON.stringify(r));
  await tap('#pause');await p.waitForTimeout(60)}
 await tap('#loop');await p.waitForTimeout(60);ok(nom+' : boucle coupée',!(await st()).loop&&!/boucle/.test(await lbl()));
 await tap('#loop');await p.waitForTimeout(60);s=await st();ok(nom+' : mêmes points au rallumage',s.loop&&s.A===8&&s.B===16);
 await va(6);await tap('#loopA');s=await st();ok(nom+' : A après B recommence une boucle',s.A===20&&s.B===null&&!s.loop);
 await b.close()}
})()
