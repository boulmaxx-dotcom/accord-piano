// Répartition des mains : lignes coupées entre les deux mains (playlist), et comparaison aux morceaux où la vraie répartition est connue.
// node essais/mains.js [autre index.html à comparer]
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const load=f=>{const s=fs.readFileSync(f,'utf8');
 const part=(a,z)=>s.slice(s.indexOf(a),s.indexOf(z));
 return new Function(part('const fe=[','const store=')+part('function parseMidi','/* Séparation')+part('/* Séparation','function applySustainSound')+';return {parseMidi,splitHandsDP,LESSONS}')()};
for(const f of [path.join(R,'index.html'),...process.argv.slice(2)]){const A=load(f);console.log('\n'+f);let tot=0,nt=0,ms=0;
 for(const m of fs.readdirSync(R+'/midi').filter(x=>x.endsWith('.mid'))){const b=fs.readFileSync(R+'/midi/'+m),it=A.parseMidi(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)).tracks.flat();
  const t0=Date.now();A.splitHandsDP(it);ms=Math.max(ms,Date.now()-t0);it.sort((a,b)=>a.b-b.b);
  // aller-retour : une note, puis une voisine (5 demi-tons au plus) à l'autre main, puis retour à la première, le tout en moins d'un temps
  let z=0;for(let i=0;i<it.length;i++){const a=it[i];const nx=(p,h)=>it.slice(p+1,p+9).findIndex(n=>n.b-it[p].b>.08&&n.b-it[p].b<.5&&n.h===h&&Math.abs(n.m-it[p].m)<=5);
   const o=a.h==='L'?'R':'L',j=nx(i,o);if(j>=0&&nx(i+1+j,a.h)>=0)z++}
  tot+=z;nt+=it.length;console.log(String(z).padStart(4),'allers-retours /',it.length,m.slice(0,40))}
 console.log('total',tot,'/',nt,'; calcul le plus long',ms,'ms');
 for(const l of A.LESSONS.filter(l=>l.hasL&&l.hasR)){const c=l.notes.map(n=>({...n}));c.forEach(n=>n.t=n.h);A.splitHandsDP(c);console.log((100*c.filter(n=>n.h===n.t).length/c.length).toFixed(0).padStart(4)+' % comme la partition :',l.t)}}
