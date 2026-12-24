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
  assert.equal(await p.locator('#chapters button').count(),12);
  await p.click('#play');await p.waitForTimeout(350);await p.click('#play');assert(Number(await p.inputValue('#scrub'))>.1);
  for(let i=0;i<12;i++){
   await p.locator('#chapters button').nth(i).click();assert.equal(await p.locator('#chapters button').nth(i).getAttribute('aria-current'),'true')
  }
  await input('#scrub',108);assert.equal(await p.textContent('#play'),'重播');
  await go('trace');
  assert.match(await p.textContent('#serial'),/L01/);
  assert.match(await p.textContent('#scanFlag'),/44/);
  await p.click('#before');assert.match(await p.textContent('#newDot'),/0 \/ 44/);
  await p.click('#after');assert.match(await p.textContent('#newDot'),/44 \/ 44/);
  for(const k of ['tool','crew','tray','lot']){
   await p.click('#group [data-key='+k+']');
   assert.equal(await p.locator('.sample').count(),12);
   assert.equal(await p.locator('.sample.bad').count(),6);
   await p.click('[data-id=M01]');assert.match(await p.textContent('#scanFlag'),/符合/)
  }
  await go('test');
  for(const k of ['tool','crew','tray']){
   await p.click('#compare [data-key='+k+']');assert.equal(await p.locator('.cell').count(),8)
  }
  await p.click('[data-cell="1-0"]');assert.match(await p.textContent('#inspect'),/X04.*37.*X15.*39/);
  await p.click('[data-period="3"]');assert.match(await p.textContent('#padInfo'),/P12.*9\.0/);
  const put=async (v)=>{await p.fill('[data-y="11"]',v);await p.press('[data-y="11"]','Enter')};
  const load=async body=>p.setInputFiles('#file',{name:'case.json',mimeType:'application/json',buffer:Buffer.from(body)});
  p.on('dialog',d=>d.accept());
  await go('change');assert.equal(await p.locator('.gate.done').count(),3);
  await p.click('#confirm');assert.match(await p.textContent('#msg'),/需要/);
  for(let i=0;i<2;i++){await p.click('#fill');await p.click('#confirm')}
  assert.equal(await p.locator('.gate.done').count(),5);
  await p.click('#inject');assert.equal(await p.locator('.gate.done').count(),1);
  assert.match(await p.textContent('#verdict'),/V12.*28/);
  assert.match(await p.textContent('#totals'),/10\.7/);
  await go('report');
  await p.fill('#notes','QA 测试');
  const table=await data('#csv');assert.equal(table.split('\r\n').length,53);
  assert.match(table.split('\r\n').at(-1),/V12.*28,20,超限/);
  const md=await data('#md');assert(md.includes('QA 测试')&&md.includes('超限')&&md.includes('V12 8→28'));
  assert.match(await data('#clientTxt'),/V12.*28/);
  await p.click('[data-draft=first]');assert.match(await data('#clientTxt'),/两小时/);
  await go('change');const snapshot=await data('#snapshot');
  assert.equal(JSON.parse(snapshot).notes,'QA 测试');
  await p.click('#normal');assert.equal(await p.locator('.gate.done').count(),1);
  await p.click('#prefill');
  await put('20');assert.match(await p.textContent('#totals'),/0 \/ 12/);
  await put('21');assert.match(await p.textContent('#totals'),/1 \/ 12/);
  await put('-7');assert(await p.isDisabled('#snapshot'));
  await put('');assert(!await p.isDisabled('#snapshot'));assert.match(await p.textContent('#verdict'),/11 \/ 12/);
  await p.click('#restart');assert.equal(await p.locator('.gate.done').count(),0);
  await load(snapshot);await p.waitForFunction(()=>document.querySelector('#msg').textContent.includes('已载入'));
  assert.equal(await p.inputValue('[data-y="11"]'),'28');
  await load('{"counts":[4]}');await p.waitForSelector('#msg.problem');
  assert.equal(await p.inputValue('[data-y="11"]'),'28');
  await go('report');assert.equal(await p.inputValue('#notes'),'QA 测试');
  await p.click('#sources');assert(await p.locator('#refs').isVisible());await p.keyboard.press('Escape');
  for(let width of [320,390,760,960,1190,1580]){
   await p.setViewportSize({width,height:900});
   for(const k of ['film','trace','test','change','report']){
    await go(k);
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(overflow<=0,k+' overflow at '+width+' by '+overflow+' px');
    const bad=await p.evaluate(()=>Array.from(document.querySelectorAll('section:not([hidden]) .panel,section:not([hidden]) button,section:not([hidden]) #gates')).filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>el.className+' '+el.textContent.slice(0,26)));
    assert(!bad.length,k+' controls clip at '+width+' '+JSON.stringify(bad))
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS:',path.basename(file),'12 chapters, trace, crossed study, pad evidence, approval and rollback, imports, reports, 6 widths, no external requests');
 }finally{await browser.close()}
}
smoke(path.resolve(process.argv[2]||path.join(root,'index.html'))).catch(e=>{console.error(e);process.exitCode=1});
