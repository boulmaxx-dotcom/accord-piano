// Jouer toute une suite avec une seule main : le morceau doit s'arrêter au premier groupe à deux mains. Puis à deux mains : il doit avancer.
// node essais/une-main.js [morceau...]   faux micro en accéléré, ffmpeg nécessaire
const {chromium}=require('playwright'),rec=require('./enregistrement.js'),{render,open,groups}=require('./octave.js');
const port=process.env.PORT||8000,ids=process.argv.length>2?process.argv.slice(2):['lune','lib:p29JUpsOSTE','lib:3TWyWhq9hVs'];
(async()=>{const b=await chromium.launch();await Promise.all(ids.map(async id=>{const p=await open(b,id),G=(await groups(p)).slice(0,24);await p.close();
 const first=G.find(g=>new Set(g.n.map(n=>n.h)).size===2);
 await Promise.all(['#mWait','#mFollow'].map(async mode=>{for(const h of ['LR','L','R']){
  let t=1;const plan=[];for(const g of G){const ms=g.n.filter(n=>h.includes(n.h)).map(n=>n.m);if(!ms.length)continue;plan.push({t,ms});t+=.9}
  const r=await rec.run({browser:b,port,pcm:render(plan),id,mode}),n=r.out.filter(g=>g.b<=G.at(-1).b).length,stop=G.indexOf(first);
  console.log(h==='LR'?n>=G.length-1?'bon   ':'à voir':n<=stop?'bon   ':n<=stop+4?'limite':'ÉCHEC ',id,mode,{LR:'deux mains',L:'gauche seule',R:'droite seule'}[h],`${n}/${G.length} groupes passés`,h==='LR'?'':`(arrêt attendu après ${stop})`)}}))}));await b.close()})();
