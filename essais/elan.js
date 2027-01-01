// Élan du défilement : geste doux, moyen, grand coup, arrêt au doigt, reprise, molette. Un seul format : son nom en argument
const banc=require('./banc.js');(async()=>{
const ok=(n,v,x='')=>{console.log(v?'ok   ':'ÉCHEC',n,x);if(!v)process.exitCode=1};
for(const [nom,w,ht,tel] of [['couché',844,390,1],['debout',390,844,1],['ordinateur',1440,780,0]].filter(x=>!process.argv[2]||x[0]===process.argv[2])){
 const {b,p}=await banc.open(process.env.PORT||8000,{ctx:{viewport:{width:w,height:ht},hasTouch:!!tel,isMobile:!!tel}});p.on('pageerror',e=>ok('erreur de page',false,e.message));
 // un morceau de l'appli, rallongé à 600 temps : c'est sur un long morceau que l'élan compte
 await p.evaluate(()=>accordDebug.pick('jingle'));await p.waitForTimeout(300);await p.evaluate(()=>{accordDebug.S.lesson.beats=600});
 const st=()=>p.evaluate(()=>({pos:accordDebug.P.pos,on:accordDebug.P.playing,focus:document.documentElement.classList.contains('focus')}));
 const r=await p.locator('#cv').boundingBox(),cdp=await p.context().newCDPSession(p);
 // vrai toucher sur téléphone, souris sur ordinateur ; px : trajet vers l'avant (+) ou l'arrière (-), ms : durée, pause : doigt immobile avant de lâcher
 const geste=async(px,ms,pause=0,lache=true)=>{const V=true,n=Math.max(3,Math.round(ms/12)),s=1,x0=r.x+r.width/2-(V?0:s*px/2),y0=V?r.y+20-(px<0?px:0):r.y+60;
  const at=f=>({x:x0+(V?0:s*px*f),y:y0+(V?px*f:0)});
  const t0=Date.now()/1000,ev=(t,q,dt)=>{const timestamp=t0+dt/1000;return tel?cdp.send('Input.dispatchTouchEvent',{type:{d:'touchStart',m:'touchMove',u:'touchEnd'}[t],touchPoints:t==='u'?[]:[q],timestamp}):cdp.send('Input.dispatchMouseEvent',{type:{d:'mousePressed',m:'mouseMoved',u:'mouseReleased'}[t],...q,button:'left',buttons:t==='u'?0:1,clickCount:1,timestamp})};
  await ev('d',at(0),0);for(let i=1;i<=n;i++)await ev('m',at(i/n),ms*i/n); // heures imposées : la vitesse du geste ne dépend pas de la charge de la machine
  if(lache)await ev('u',at(1),ms+pause)};
 const va=b=>p.evaluate(b=>accordDebug.seek(b),b),fin=()=>p.waitForTimeout(2600);
 const essai=async(px,ms,de,pause)=>{await va(de);await geste(px,ms,pause);await fin();return (await st()).pos-de};
 const lent=await essai(140,350,100),moyen=await essai(130,75,100),arret=await essai(140,350,100,200);
 ok(nom+' : doigt arrêté avant de lâcher, pas d\'élan',arret>0&&arret<4,arret.toFixed(1)+' temps');
 ok(nom+' : geste doux, petit élan',lent>arret&&lent<8,lent.toFixed(1));
 ok(nom+' : geste vif, plus loin sans tout traverser',moyen>lent*2&&moyen<400,moyen.toFixed(1));
 await va(0);await geste(140,28);await fin();ok(nom+' : un grand coup va au bout',(await st()).pos===600,(await st()).pos.toFixed(1));
 await geste(-140,28);await fin();ok(nom+' : un grand coup revient au début',(await st()).pos===0,(await st()).pos.toFixed(1));
 await geste(140,28);await p.waitForTimeout(150);await geste(0,30,0,false);await p.waitForTimeout(60);const a=await st();await p.waitForTimeout(300);const c=await st();
 ok(nom+' : le doigt posé arrête tout',a.pos>20&&a.pos<600&&a.pos===c.pos,a.pos.toFixed(1)+' '+c.pos.toFixed(1));
 if(tel)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:5,y:5,button:'left'});
 // en jouant : l'élan se termine, puis le jeu reprend ; le bouton pause coupe l'élan
 await va(100);await p.click('#play');await p.waitForTimeout(150);await geste(130,75);await p.waitForTimeout(200);const d=await st();await fin();const e=await st();
 ok(nom+' : en jouant, l\'élan puis la reprise',!d.on&&d.focus&&e.on&&e.pos>d.pos,d.pos.toFixed(1)+' puis '+e.pos.toFixed(1));
 await geste(130,75);await p.waitForTimeout(150);await p.click('#pause');const f=await st();await fin();const g=await st();
 ok(nom+' : pause coupe l\'élan',!g.on&&g.pos===f.pos);
 if(!tel){await p.mouse.move(r.x+r.width/2,r.y+60);
  // v : px de la première image ; l'appareil ralentit ensuite de lui-même, comme sur un Mac
  const roule=async v=>{await va(0);await p.evaluate(async v=>{for(let i=0;i<80;i++){document.querySelector('#cv').dispatchEvent(new WheelEvent('wheel',{deltaY:-v*Math.exp(-i/20),bubbles:true,cancelable:true}));await new Promise(requestAnimationFrame)}},v);return (await st()).pos};
  const px=await p.evaluate(()=>1/(()=>{const D=accordDebug;D.seek(0);document.querySelector('#cv').dispatchEvent(new WheelEvent('wheel',{deltaY:-10,bubbles:true}));return D.P.pos/10})());
  const x=await roule(15),y=await roule(50),z=await roule(150),brut=15*20.5/px;
  ok('pavé tactile, doux : les notes suivent les doigts',Math.abs(x/brut-1)<.1,x.toFixed(1)+' pour '+brut.toFixed(1));ok('pavé tactile : plus fort, plus loin ; grand coup, tout le morceau',y>x*3.5&&y<300&&z===600,y.toFixed(1)+' '+z.toFixed(1))}
 await b.close()}
})()
