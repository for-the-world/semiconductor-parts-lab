// Use a Chromium build with H.264 playback and set CHROME_PATH to its executable.
const { chromium }=require('playwright-core');
const assert=require('node:assert/strict'),url=require('node:url'),path=require('node:path');
const home=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,
   args:['--no-first-run','--disable-background-networking']});
 try{
  const p=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>{if(!r.url().endsWith('.mp4'))errors.push(r.failure().errorText)});
  p.setDefaultTimeout(6000);
  await p.goto(home);
  const viewport=async width=>{
   await p.setViewportSize({width,height:860});
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert(overflow<=1,p.url().split('/').at(-1)+' overflows '+width+' by '+overflow);
  };
  for(const width of [1440,1120,900,768,414,375,320,390])await viewport(width);
  assert.equal(await p.locator('video').getAttribute('src'),null);
  await p.click('#assemble');
  assert.equal(await p.innerText('#assemble'),'分解组件');
  await p.click('.primary');
  for(const [n,sec] of [60,76,95,108].entries()){
   await p.waitForFunction(s=>{const v=document.querySelector('video');return Math.abs(v.duration-s)<.1 && v.currentTime>0&&!v.paused},sec);
   assert.equal(await p.locator('.playlist [aria-current=true]').getAttribute('data-film'),String(n));
   await p.locator('video').evaluate(v=>{v.currentTime=v.duration-.15});
  }
  await p.waitForFunction(()=>document.getElementById('status').textContent.includes('播放完毕'));
  await p.click('.playlist button:nth-child(3)');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('video').hasAttribute('src'));
  const links=await p.locator('.route a').evaluateAll(els=>Array.from(new Set(els.map(e=>e.href))));
  for(const href of links){
   await p.goto(href);
   await p.waitForSelector('#'+href.split('#')[1]+':visible');
   await viewport(390);
  }
  await p.click('.lab-return a');
  await p.waitForSelector('#projects');
  for(const [i,el] of (await p.locator('.links a[href^="#case-"]').all()).entries()){
   await el.click();
   await p.waitForSelector('#case-'+(i+1)+'[open]');
  }
  await p.goto(home+'?film=4');
  await p.waitForFunction(()=>document.querySelector('video').duration===108);
  await p.click('#close');
  assert.deepEqual(errors,[]);
  console.log('PASS: 8 layouts, 4 films with autoplay advance, close, replay, navigation and '+links.length+' interactive routes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
