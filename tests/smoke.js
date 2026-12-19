// Automatic check (audit, Dec 19): opens the TV page and a phone page in a hidden browser with a fake
// connection, plays a few moves in every game, and fails if any page error shows up.
// Runs on GitHub for every pull request (.github/workflows/check.yml). It can't test real tilt or real phones.
// Run by hand: python3 -m http.server 8765  (in the repo folder), then: node tests/smoke.js
const { chromium } = require('playwright');
let failed = false;
const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failed = true; };
const fakeTV = `window.Peer = class { constructor(id){ this.h={}; window.__peer=this; setTimeout(()=>this.h.open&&this.h.open(),10);} on(e,f){this.h[e]=f;} destroy(){} };
window.__phone = (name,id) => { const c={h:{},sent:[],on(e,f){this.h[e]=f;},send(m){this.sent.push(m);}}; __peer.h.connection(c); c.h.open&&c.h.open(); c.h.data({type:'hello',name,id}); return c; };`;
const fakePhone = `window.Peer = class { constructor(id){ this.h={}; window.__peer=this; setTimeout(()=>this.h.open&&this.h.open(),10);} on(e,f){this.h[e]=f;} destroy(){}
  connect(){ const c={h:{},on(e,f){this.h[e]=f;},send(m){(window.__out=window.__out||[]).push(m);}}; window.__conn=c; setTimeout(()=>c.h.open(),10); return c; } };`;
(async () => {
  {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/unpkg|jsdelivr/, r => r.fulfill({ body: r.request().url().includes('qrcode') ? 'window.qrcode=()=>({addData(){},make(){},createImgTag(){return ""}})' : '' , contentType:'text/javascript'}));
  await p.addInitScript(fakeTV);
  await p.goto('http://localhost:8765/tv.html'); await p.waitForTimeout(500);
  for (const g of ['pong','lanedash','hole']) {
    const out = await p.evaluate(async (g) => {
      const a = __phone('Sam','a1'), c = __phone('Sam','b2');
      a.h.data({type:'tilt',ok:true}); c.h.data({type:'tilt',ok:true});
      a.h.data({type:'settings',game:g}); a.h.data({type:'settings',winScore:3,seconds:30,mode:'versus'});
      a.h.data({type:'start'});
      await new Promise(r=>setTimeout(r,1500));
      a.h.data({type:'steer',v:1}); a.h.data({type:'fire'}); a.h.data({type:'paddle',pos:0.2}); a.h.data({type:'hop',dir:'up'});
      await new Promise(r=>setTimeout(r,500));
      const names = c.sent.filter(m=>m.type==='status').pop();
      const r = { settings: document.getElementById('settings').textContent, second: names && names.name, gotNew: a.sent.some(m=>m.type==='newgame') };
      dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
      a.h.close(); c.h.close();
      return r;
    }, g);
    check(out.gotNew && out.second === 'Sam 2' && out.settings.length > 5, `TV: ${g} starts, same name becomes Sam 2`);
  }
  check(!errs.length, 'TV: no page errors ' + errs.join('; '));
  await b.close();
  }
  {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390,height:844}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/unpkg|jsdelivr/, r => r.fulfill({ body: '', contentType:'text/javascript'}));
  await p.addInitScript(fakePhone);
  await p.goto('http://localhost:8765/controller.html?room=ABCD');
  await p.fill('#name','Kid'); await p.click('#go'); await p.waitForTimeout(300);
  const msg = (m) => p.evaluate((m)=>__conn.h.data(m), m);
  const base = {type:'status',slot:0,name:'Kid',color:'#0ff',colorName:'Cyan',wall:'bottom',started:false,isLeader:true,playerCount:1};
  await msg(base);
  for (const g of ['pong','lanedash','hole']) {
    await p.click(`#gameOpts button[data-v=${g}]`);
    await msg({type:'settings',game:g,winScore:7,speed:'normal',seconds:60,difficulty:'normal',mode:'versus',holeSeconds:120,shots:3,playerSpeed:'normal',critterSpeed:'normal'});
    const vis = await p.evaluate(()=>[...document.querySelectorAll('.gameLobby')].map(e=>e.style.display).join(','));
    const btns = await p.$$eval(`.gameLobby:not([style*=none]) .opts button, .gameLobby:not([style*=none]) .pick`, b=>b.length);
    await p.click('.gameLobby:not([style*="none"]) .opts[data-key] button >> nth=0');
    await msg({...base, started:true}); await msg({type:'newgame'});
    const pad = await p.evaluate(g=>document.getElementById('pad-'+g).style.display, g);
        await p.mouse.click(195,422);
    await msg({type:'pos',deg:90});
    await msg(base);
    check(pad === 'flex' && btns > 0, `Phone: ${g} lobby and play screen show`);
  }
  const sent = await p.evaluate(()=>__out.map(m=>m.type));
  check(sent.includes('paddle') && sent.includes('fire'), 'Phone: paddle and fire messages sent');
  check(!errs.length, 'Phone: no page errors ' + errs.join('; '));
  await b.close();
  }
  process.exit(failed ? 1 : 0);
})();
