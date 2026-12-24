// No extra packages required. Check the same project files served by Pages.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const home=read('index.html');
for(const slug of ['quartz-rinse','coating-lab','process-doe','quality-tracker']){
 const folder='projects/'+slug;
 for(const file of ['assets/'+slug+'.webp','films/'+slug+'.mp4',folder+'/README.md',folder+'/LICENSE']){
  assert(fs.statSync(path.join(root,file)).size>100, 'Missing '+file);
 }
 const page=read(folder+'/index.html');
 const links=Array.from(home.matchAll(/href="projects\/([^/]+)\/index\.html#([^"]+)"/g)).filter(m=>m[1]===slug);
 assert(links.length>=3,slug);
 for(const [, ,id] of links)assert(page.includes('id="'+id+'"')&&page.includes('href="#'+id+'"'),slug+': '+id);
 assert(page.includes('href="../../index.html#projects"'));
 const cwd=path.join(root,folder);
 execFileSync(process.execPath,['scripts/check.cjs'],{cwd,stdio:'inherit'});
}
assert.equal([...home.matchAll(/data-seconds="(\d+)"/g)].reduce((s,m)=>s+Number(m[1]),0),339);
console.log('All four projects, linked sections, posters and films found.');
