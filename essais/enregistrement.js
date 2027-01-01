// Rejoue un enregistrement dans la vraie détection de l'appli, image par image, plus vite que le temps réel et à l'identique à chaque fois.
// node essais/enregistrement.js <fichier audio> [morceau] [mode] [volume] [bruit]   sortie : une ligne par groupe de notes accepté, avec l'heure dans l'enregistrement
// Il faut ffmpeg. Le dépôt est public : ne jamais y ajouter l'enregistrement de quelqu'un.
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
exports.run=async(o)=>{const {port=8000,file,id='p29JUpsOSTE',gain=1,noise=0,mode='#mFollow',hand='B',start=0,fps=60,seeks=[]}=o; // seeks : [{t,b}], replacer le morceau au temps b à l'heure t (voir octave.js)
 const pcm=o.pcm||execFileSync('ffmpeg',['-v','error','-i',file,'-ac','1','-ar','48000','-f','s16le','-'],{maxBuffer:1<<28});
 const b=o.browser||await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390}});
 p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CONSOLE',m.text().slice(0,200)));
 await p.addInitScript(()=>{
  const AC=window.AudioContext;window.AudioContext=function(o){return new AC({...o,sampleRate:48000})};window.AudioContext.prototype=AC.prototype;
  let T=null,cb=null;const pn=performance.now.bind(performance),ra=window.requestAnimationFrame.bind(window);
  performance.now=()=>T===null?pn():T;
  window.requestAnimationFrame=f=>{if(T===null)return ra(f);cb=f;return 1};
  navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext({sampleRate:48000});return c.createMediaStreamDestination().stream};
  Object.defineProperty(BaseAudioContext.prototype,'state',{get:()=>'running'});AudioContext.prototype.resume=async()=>{};
  let X=new Float32Array(1);const at=()=>Math.round((T-window.__t0)/1000*48000);
  const gt=AnalyserNode.prototype.getFloatTimeDomainData;
  AnalyserNode.prototype.getFloatTimeDomainData=function(a){if(T===null)return gt.call(this,a);const n=this.fftSize,e=at();for(let i=0;i<a.length;i++)a[i]=X[e-n+i]||0};
  const gf=AnalyserNode.prototype.getFloatFrequencyData,plan={};
  AnalyserNode.prototype.getFloatFrequencyData=function(out){if(T===null)return gf.call(this,out);const n=this.fftSize,e=at();
   const pl=plan[n]||(plan[n]=(()=>{const w=new Float64Array(n),r=new Uint32Array(n),c=new Float64Array(n/2),s=new Float64Array(n/2),l=Math.log2(n);for(let i=0;i<n;i++){w[i]=.42-.5*Math.cos(2*Math.PI*i/n)+.08*Math.cos(4*Math.PI*i/n);let v=0;for(let k=0;k<l;k++)if(i>>k&1)v|=1<<(l-1-k);r[i]=v}for(let i=0;i<n/2;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=-Math.sin(2*Math.PI*i/n)}return {w,r,c,s}})());
   const re=new Float64Array(n),im=new Float64Array(n);for(let i=0;i<n;i++)re[pl.r[i]]=(X[e-n+i]||0)*pl.w[i];
   for(let z=2;z<=n;z<<=1){const h=z>>1,st=n/z;for(let i=0;i<n;i+=z)for(let j=0;j<h;j++){const c=pl.c[j*st],s=pl.s[j*st],a=i+j,q=a+h,x=re[q]*c-im[q]*s,y=re[q]*s+im[q]*c;re[q]=re[a]-x;im[q]=im[a]-y;re[a]+=x;im[a]+=y}}
   for(let i=0;i<out.length;i++)out[i]=20*Math.log10(Math.hypot(re[i],im[i])/n+1e-12)};
  window.__load=(b64,g,noise)=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);const v=new Int16Array(u.buffer);X=new Float32Array(v.length);let r=7;const rnd=()=>(r=r*16807%2147483647)/1073741823.5-1;let l=0;for(let i=0;i<v.length;i++){l=l*.97+rnd()*.25;X[i]=v[i]/32768*g+noise*l}};
  window.__go=()=>{T=pn();window.__t0=T;return new Promise(r=>ra(()=>setTimeout(r,60)))};
  window.__step=ms=>{T+=ms;const f=cb;cb=null;f&&f(T)};
 });
 await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(700);
 await p.evaluate(q=>{document.querySelector(q).click();if(accordDebug.S.src!=='mic')document.querySelector('#srcMic').click()},mode);await p.waitForTimeout(250);
 const full=/:/.test(id)||id.length<8?id:'lib:'+id;
 for(let k=0;k<40&&await p.evaluate(i=>accordDebug.S.lesson.id!==i,full);k++){await p.evaluate(i=>document.querySelector(`#lessons button[data-id="${i}"] b`)?.click(),full);await p.waitForTimeout(150)}
 if(hand!=='B')await p.evaluate(h=>document.querySelector('#h'+h).click(),hand);
 await p.evaluate(([x,g,n])=>__load(x,g,n),[pcm.toString('base64'),gain,noise]);
 const r=await p.evaluate(async([start,fps,len,seeks])=>{const {S,P}=accordDebug,N=S.lesson.notes;accordDebug.seek(start);
  await __go();document.querySelector('#play').click();for(let i=0;i<20&&!P.playing;i++)await new Promise(r=>setTimeout(r,50));
  const G=[];N.forEach((n,i)=>{const h=S.hands;if(h!=='B'&&n.h!==h)return;const l=G[G.length-1];l&&n.b-l.b<=.08?l.i.push(i):G.push({b:n.b,i:[i]})});
  const out=[],pos=[],checks=[];let sk=0;
  for(let k=0;k<len*fps;k++){__step(1000/fps);const t=k/fps;
   if(sk<seeks.length&&t>=seeks[sk].t){checks.push({res:P.res.map(r=>r.ok?r.unv?'u':'o':r.miss?'m':'.').join(''),errs:P.errs.map(e=>e.m)});P.errs=[];accordDebug.seek(seeks[sk++].b,true)}
   for(const g of G)if(!g.done&&g.i.every(i=>P.res[i].ok||P.res[i].miss)){g.done=1;out.push({t:+t.toFixed(2),b:g.b,m:g.i.map(i=>N[i].m),unv:g.i.filter(i=>P.res[i].unv).map(i=>N[i].m)})}
   if(!(k%6))pos.push(+P.pos.toFixed(2));if(!P.playing)break}
  return {checks,src:S.src,out,pos,errs:P.errs.map(e=>({b:e.b,m:e.m,want:e.want})),log:accordDebug.log.slice(),hits:(accordDebug.hits||[]).slice()}},[start,fps,pcm.length/2/48000,seeks]);
 await p.close();if(!o.browser)await b.close();return r};
if(require.main===module)(async()=>{const [,,file,id,mode='#mFollow',gain=1,noise=0]=process.argv,r=await exports.run({file,id,mode,gain:+gain,noise:+noise,port:process.env.PORT||8000});
 for(const g of r.out)console.log(g.t.toFixed(2)+' s','temps',g.b.toFixed(2),'touches',g.m.join(' '),g.unv.length?'(non vérifiées : '+g.unv.join(' ')+')':'');
 console.log(r.out.length,'groupes,',r.errs.length,'fausses notes signalées');for(const h of process.env.DETAIL?r.hits:[])console.log(JSON.stringify(h))})();
