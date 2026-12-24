// appli iPhone / iPad : la page et ios/Accord/pont.js, avec un faux piano, sans Mac ni simulateur
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));let ko=0;const dit=(n,ok)=>{console.log(ok?'ok ':'KO ',n);if(!ok)ko++};
await p.addInitScript(()=>{window.branche=JSON.parse(sessionStorage.getItem('branche')||'[]');window.webkit={messageHandlers:{accordMidi:{postMessage:async()=>window.branche}}}});
await p.addInitScript({path:path.join(__dirname,'../ios/Accord/pont.js')});
await p.goto('http://localhost:'+(process.env.PORT||8000));await p.waitForTimeout(500);
const src=()=>p.evaluate(()=>accordDebug.S.src),st=()=>p.textContent('#status'),notes=()=>p.evaluate(()=>accordDebug.log.map(n=>n.src+n.m).join());
dit('rien de branché : le piano USB n\'est pas choisi',await src()!=='usb');
await p.evaluate(()=>accordApp.ports([{id:'7',name:'Roland'}]));dit('branché : choisi sans bouton',await src()==='usb');
await p.evaluate(()=>accordApp.midi('7',[0x90,60,100,0x90,64,80,0x90,60,0,0x80,64,0,0xB0,64,127]));dit('seules les notes jouées comptent',await notes()==='usb60,usb64');
await p.evaluate(()=>accordApp.ports([]));dit('débranché : message',(await st()).startsWith('Piano débranché'));
await p.evaluate(()=>{accordApp.ports([{id:'9',name:'Roland'}]);accordApp.midi('9',[0x91,62,90])});dit('rebranché : rejoue',await notes()==='usb60,usb64,usb62');
await p.evaluate(()=>{sessionStorage.setItem('branche','[{"id":"9","name":"Roland"}]')});await p.reload();await p.waitForTimeout(500);dit('piano déjà branché au lancement',await src()==='usb');
dit('aucune erreur '+errs.join(),!errs.length);await b.close();process.exit(ko?1:0)})()
