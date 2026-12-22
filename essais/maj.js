// appli ouverte sur l'ancienne version : se met-elle à jour toute seule au retour ?
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),{execSync}=require('child_process');
const R=require('path').join(__dirname,'..');const old=execSync('git -C "'+R+'" show HEAD:index.html').toString().replace('__BUILD__','a'.repeat(40)),nw=fs.readFileSync(R+'/index.html','utf8').replace('__BUILD__','b'.repeat(40));let cur=old;
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/'){r.setHeader('content-type','text/html');r.end(cur)}else{try{r.end(fs.readFileSync(R+u))}catch(e){r.statusCode=404;r.end()}}}).listen(8155,async()=>{
const b=await chromium.launch(),p=await b.newPage();await p.goto('http://localhost:8155/');await p.evaluate(()=>localStorage.setItem('accord.best','{"lune":{"stars":2,"acc":80}}'));await p.waitForTimeout(2000);cur=nw;
await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(2500);
console.log('version',await p.evaluate(()=>document.querySelector('meta[name=build]').content.slice(0,3)),'bouton début',await p.locator('#restart').count(),'scores',await p.evaluate(()=>localStorage.getItem('accord.best')));await b.close();process.exit()})
