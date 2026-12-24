// Integration smoke test, run after installing playwright-core and setting CHROME_PATH.
// Nothing is submitted. All downloads are temporary files in the isolated context.
const {chromium}=require('playwright-core');
const path=require('node:path'),fs=require('node:fs'),url=require('node:url'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
async function smoke(file){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-background-networking','--no-first-run']});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:1390,height:910},acceptDownloads:true});
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',req=>{if(!/^(file:|blob:|data:)/.test(req.url()))errors.push('Unexpected request '+req.url())});
  const go=async k=>{await p.click('nav a[href="#'+k+'"]');await p.waitForSelector('#'+k+':visible')};
  const data=async selector=>{
    const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
    return fs.readFileSync(await d.path(),'utf8').replace(/^\ufeff/,'')
  };
  const input=async(sel,n)=>p.locator(sel).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},String(n));
  await p.goto(url.pathToFileURL(file).href);
  assert.deepEqual(errors,[]);
  assert.equal(await p.locator('#chapters button').count(),11);
  await p.click('#play');await p.waitForTimeout(350);await p.click('#play');assert(Number(await p.inputValue('#scrub'))>.1);
  for(let i=0;i<11;i++){
   await p.locator('#chapters button').nth(i).click();assert.equal(await p.locator('#chapters button').nth(i).getAttribute('aria-current'),'true')
  }
  await input('#scrub',95);assert.equal(await p.textContent('#play'),'重播');
  await go('gap');assert.equal(await p.textContent('#v4'),'?');
  await p.click('[data-val="0.8"]');assert.match(await p.textContent('#whatText'),/平行/);
  await p.click('[data-val="1.45"]');assert.match(await p.textContent('#whatText'),/不会改变/);
  await p.click('[data-val="2.1"]');assert.match(await p.textContent('#whatMetrics'),/\+0\.650/);
  await input('#assume',0);assert.equal(await p.textContent('#v4'),'0.00');
  await input('#assume',4);assert.equal(await p.textContent('#v4'),'4.00');
  await p.click('#patentOnly');assert.equal(await p.textContent('#v4'),'?');
  await go('effects');
  assert.match(await p.textContent('#estimates'),/0\.566, \+0\.634/);
  await p.click('[data-axis=B]');assert.match(await p.textContent('#caseText'),/功率从/);
  await p.fill('#notes','Test 记录 01');
  const md=await data('#export');assert(md.includes('Test 记录 01')&&md.includes('模拟练习')&&md.includes('1.200')&&md.includes('B3-R4'));
  await p.fill('#notes','');p.on('dialog',d=>d.accept());
  await go('plan');
  const demo=await data('#download');
  assert.equal(demo.split('\n').length,13);
  await p.selectOption('#blocks','2');await p.fill('#seed','0');await p.click('#make');
  assert.equal(await p.locator('#runs input').count(),8);
  await go('effects');assert(await p.locator('#gapNotice').isVisible());assert(await p.locator('#export').isDisabled());
  await go('plan');
  const first=p.locator('#runs input').first();
  await first.fill('-1');assert(await p.locator('#download').isDisabled());
  for(let i=0;i<8;i++)await p.locator('#runs input').nth(i).fill('1');
  const filled=await data('#download');assert.equal(filled.split('\n').length,9);
  await go('effects');assert.match(await p.textContent('#uncertainty'),/接近零/);
  await go('plan');
  const upload=async s=>p.setInputFiles('#file',{name:'test.csv',mimeType:'text/csv',buffer:Buffer.from(s)});
  await upload(demo.replace('B1-R1','B3-R1'));await p.waitForSelector('#msg.problem');
  assert.equal(await p.locator('#runs input').count(),8);
  await upload(demo);await p.waitForSelector('[data-i="11"]');
  assert.match(await p.textContent('#plan .source'),/模拟改写/);
  assert.equal(await first.inputValue(),'1.83');
  await upload(filled);await p.waitForSelector('[data-i="11"]',{state:'detached'});
  assert.equal(await first.inputValue(),'1');
  await p.click('#demo');
  await go('effects');await p.click('[data-axis=A]');
  assert.match(await p.textContent('#caseText'),/方向相反/);
  await p.click('#sources');assert(await p.locator('#refs').isVisible());await p.keyboard.press('Escape');
  for(let width of [320,390,760,960,1190,1580]){
   await p.setViewportSize({width,height:900});
   for(const k of ['film','gap','plan','effects']){
    await go(k);
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(overflow<=0,k+' overflow at '+width+' by '+overflow+' px');
    const bad=await p.evaluate(()=>Array.from(document.querySelectorAll('section:not([hidden]) .panel,section:not([hidden]) button,section:not([hidden]) .trial label')).filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>el.className));
    assert(!bad.length,k+' controls clip at '+width+' '+JSON.stringify(bad))
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS:',path.basename(file),'film, scenarios, scheduling, CSV round trips, graphs, report, six widths, offline');
 }finally{await browser.close()}
}
smoke(path.resolve(process.argv[2]||path.join(root,'index.html'))).catch(e=>{console.error(e);process.exitCode=1});
