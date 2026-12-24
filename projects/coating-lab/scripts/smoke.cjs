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
  assert.equal(await p.locator('#chapters button').count(),9);
  await p.click('#play');await p.waitForTimeout(350);await p.click('#play');assert(Number(await p.inputValue('#scrub'))>.1);
  for(let i=0;i<9;i++){
   await p.locator('#chapters button').nth(i).click();assert.equal(await p.locator('#chapters button').nth(i).getAttribute('aria-current'),'true')
  }
  await input('#scrub',76);assert.equal(await p.textContent('#play'),'重播');
  await p.click('#play');await p.waitForTimeout(160);await p.click('#play');assert(Number(await p.inputValue('#scrub'))<3);
  await go('stack');
  for(const [i,expected] of [[0,0],[1,170],[2,230]]){
   await p.click('[data-stage="'+i+'"]');assert.equal(await p.textContent('#thickness'),expected+' μm')
  }
  await p.click('#join');assert.equal(await p.inputValue('#split'),'0');
  await input('#turn',-57);assert.equal(await p.textContent('#turnOut'),'-57°');
  await p.click('#resetModel');assert.equal(await p.inputValue('#turn'),'28');
  await go('pores');assert.equal(await p.textContent('#pct'),'1.029%');
  await input('#threshold',0);assert.equal(await p.textContent('#pct'),'0.000%');
  await input('#threshold',255);assert.equal(await p.textContent('#pct'),'100.000%');
  await p.click('#defaultT');await input('#wipe',0);assert.equal(await p.textContent('#pct'),'1.029%');
  await input('#wipe',100);await p.click('[data-view="3"]');assert.match(await p.textContent('#imageName'),/4/);
  const measurements=(await data('#downloadPores')).split('\r\n');
  assert.equal(measurements.length,7);assert(measurements.every(x=>x.split(',').length===10));assert.equal(measurements[1].split(',')[5],'3066');
  const sample=async transparent=>Buffer.from(await p.evaluate(empty=>{
    const canvas=document.createElement('canvas');canvas.width=8;canvas.height=8;
    const x=canvas.getContext('2d');if(!empty){x.fillStyle='#000';x.fillRect(0,0,8,8);x.fillStyle='#fff';x.fillRect(0,0,8,4)}
    return canvas.toDataURL().split(',')[1]
  },transparent),'base64');
  const fixture={name:'local-test.png',mimeType:'image/png',buffer:await sample(false)};
  await p.setInputFiles('#files',[fixture]);await p.waitForFunction(()=>document.getElementById('pct').textContent==='50.000%');
  const local=await data('#downloadPores');assert(!local.includes('local-test.png'));assert(local.includes('本地截面图'));
  await p.setInputFiles('#files',[{...fixture,buffer:await sample(true)}]);
  await p.waitForFunction(()=>document.getElementById('announce').textContent.includes('透明'));
  assert.equal(await p.textContent('#pct'),'50.000%');
  await p.click('#useDemo');assert.equal(await p.textContent('#pct'),'1.029%');
  await go('compare');
  assert.match(await p.textContent('#compareText'),/17\.1%/);
  assert.match(await p.textContent('#diff'),/-0.10 个百分点/);
  assert.equal((await data('#downloadData')).split('\r\n').length,10);
  await p.click('#swap');assert.equal(await p.inputValue('#row'),'8');
  await p.click('[data-p="4"] .dot');assert.equal(await p.inputValue('#row'),'4');
  await p.selectOption('#against','4');assert.equal(await p.inputValue('#row'),'0');
  await p.click('details summary');await p.fill('#memo','Test α');
  await p.click('[data-set=phase]');assert.equal(await p.inputValue('#memo'),'');
  assert.equal((await data('#downloadData')).split('\r\n').length,6);
  assert.match(await p.textContent('#diff'),/\+0.65 nm\/min/);
  await p.fill('#memo','Test β');const md=await data('#downloadNote');assert(md.includes('Test β')&&!md.includes('Test α')&&md.includes('CN117626159A'));
  await p.click('[data-set=dual]');assert.equal(await p.inputValue('#memo'),'Test α');
  await p.click('#sources');assert(await p.locator('#refs').isVisible());await p.keyboard.press('Escape');
  for(let width of [320,390,760,960,1190,1580]){
   await p.setViewportSize({width,height:900});
   for(const k of ['film','stack','pores','compare']){
    await go(k);
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(overflow<=0,k+' overflow at '+width+' by '+overflow+' px')
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS:',path.basename(file),'player, layer controls, image inputs, CSV, notes, 6 viewports, no remote requests');
 }finally{await browser.close()}
}
smoke(path.resolve(process.argv[2]||path.join(root,'index.html'))).catch(e=>{console.error(e);process.exitCode=1});
