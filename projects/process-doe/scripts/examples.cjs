// Generate the example files using the same buttons as an offline reader.
const fs=require('node:fs'),path=require('node:path'),url=require('node:url');
const {chromium}=require('playwright-core');
const root=path.join(__dirname,'..'),out=path.resolve(process.argv[2]||'build/examples');
async function create(){
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,
   args:['--disable-background-networking','--no-first-run']});
 try{
  const p=await browser.newPage({acceptDownloads:true});
  await p.goto(url.pathToFileURL(path.join(root,'index.html')).href+'#effects');
  async function download(id,file){
   const dest=path.join(out,file);
   if(fs.existsSync(dest))throw Error('Choose a new output directory. File exists: '+file);
   const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
   await d.saveAs(dest)
  }
  await p.fill('#notes','模拟案例。20 kW 下观察到下降，30 kW 下观察到上升。建议两档功率分别复核，不能用平均主效应替代条件比较。在受控试验前先确认测量波动与目标差值。');
  await download('export','simulation.md');
  await p.fill('#notes','');
  await p.click('a[href="#plan"]');
  await download('download','simulation.csv');
  await p.click('#make');
  await download('download','blank-plan.csv');
  console.log('Example report, simulated responses, and empty plan saved.')
 }finally{await browser.close()}
}
create().catch(e=>{console.error(e);process.exitCode=1});
