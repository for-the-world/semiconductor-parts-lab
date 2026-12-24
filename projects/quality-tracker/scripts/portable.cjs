// Inline local resources with no bundler. Keep original line endings and literal dollar signs.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
let html=read('index.html').replace(/^<div class="lab-return".*$/m,'');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>');
html=html.replace(/<script src="([\w-]+\.js)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>');
if(html.includes('<script src=')||html.includes('rel="stylesheet"'))throw Error('Unresolved local reference');
const dir=path.resolve(process.argv[2]||'build');fs.mkdirSync(dir,{recursive:true});
const dest=path.join(dir,'Quality-Tracker.html');
fs.writeFileSync(dest,html);
console.log(dest);
