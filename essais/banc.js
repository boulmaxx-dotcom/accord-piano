// harness : mesure la sortie audio + faux micro jouant de vrais échantillons de piano
const {chromium}=require('playwright');
exports.open=async(port,o={})=>{const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});
const p=await b.newPage(o.ctx||{viewport:{width:1280,height:800}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>['error','warning'].includes(m.type())&&console.log('CONSOLE',m.text().slice(0,200)));
await p.addInitScript(()=>{
 const oc=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){
  if(d instanceof AudioDestinationNode&&!this.context.__fake){const an=this.context.__tap||(this.context.__tap=(()=>{const x=this.context.createAnalyser();x.fftSize=8192;window.__tap=x;return x})());oc.call(this,an)}
  return oc.call(this,d,...a)};
 window.outRms=()=>{if(!window.__tap)return -1;const f=new Float32Array(8192);__tap.getFloatTimeDomainData(f);let s=0;for(const v of f)s+=v*v;return +Math.sqrt(s/8192).toFixed(4)};
 let fc,fd,bufs={};
 navigator.mediaDevices.getUserMedia=async()=>{fc=new AudioContext();fc.__fake=1;await fc.resume();fd=fc.createMediaStreamDestination();
  const n=fc.createBuffer(1,48000*2,48000),x=n.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*.0008;const s=fc.createBufferSource();s.buffer=n;s.loop=true;s.connect(fd);s.start();return fd.stream};
 const N=[[21,'A0'],[24,'C1'],[27,'Ds1'],[30,'Fs1']];const nm={};for(let o=0;o<8;o++)N.forEach(([m,n])=>nm[m+12*o]=n[0]+(n[1]=='s'?'s':'')+(+n.slice(-1)+o));
 window.micPlay=async(ms,gain=.1,dur=.5)=>{for(const m of ms){const k=Object.keys(nm).map(Number).filter(k=>k<=108).sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0];
  bufs[k]=bufs[k]||await fc.decodeAudioData(await(await fetch('samples/piano/'+nm[k]+'.mp3')).arrayBuffer());}
  const t=fc.currentTime+.02;for(const m of ms){const k=Object.keys(nm).map(Number).filter(k=>k<=108).sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0];
  const s=fc.createBufferSource(),g=fc.createGain();s.buffer=bufs[k];s.playbackRate.value=2**((m-k)/12);g.gain.setValueAtTime(gain,t);g.gain.setValueAtTime(gain,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.2);s.connect(g).connect(fd);s.start(t);s.stop(t+dur+.25)}};
});
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);return {b,p}};
