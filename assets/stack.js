/* The cover and the fourth case share a drawing library. The scan sweep
   and proportions are explanatory only. No external models or textures. */
(()=>{
 const el=document.getElementById('assembly');
 const play=document.getElementById('assemble');
 const ctx=el.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {txt,mono,halo,mark,line,path,ellipse,wafer,chuck,layer}=Sketch;
 let open=1,aim=1,raf=0,clock=0,on=true;
 const green='#7aead8';
 function draw(t,gap){
  Sketch.attach(ctx);
  const scale=el.width/800;
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,800,614);
  const cx=402,cy=362,g=gap*(186+4*Math.sin(t*.7)),wy=cy-g;
  halo(cx,306,398,'#15629645',.82);
  for(let j=0;j<3;j++)ellipse(cx,cy+109,272+44*j,80+j*15,null,['#8adff52e','#9bd9ff27','#87e7fb21'][j],1.1);
  ctx.save();ctx.setLineDash([4,8]);
  line(cx,45,cx,583,'#9cd9ff40');line(47,cy+84,762,cy+84,'#a6e5ff30');
  ellipse(cx,cy,338,111,null,'#86c9e05e',1);
  ellipse(cx,wy,284,97,null,'#9df3ff4a',1);ctx.restore();
  for(let i=0;i<112;i++){
   const a=2*Math.PI*i/112,k=i%7===0?15:6;
   line(cx+Math.sin(a)*335,cy+Math.cos(a)*111,cx+Math.sin(a)*(335+k),cy+Math.cos(a)*(111+k*.35),'#c0e4ff47',1)
  }
  for(let i=0;i<4;i++){
    const x=[55,750,72,732][i],y=[139,224,473,526][i];
    line(x-5,y,x+5,y,'#a1ccdf8c');line(x,y-5,x,y+5,'#a1ccdf8c')
  }
  chuck(cx,cy,276,t*.55+1.5,.32);
  layer(gap,()=>{
    ctx.save();ctx.setLineDash([4,5]);
    for(const x of [cx-236,cx+236])line(x,cy-5,x,wy+3,'#95ede784',1.2);
    ctx.restore();
    halo(cx,cy,249,'#80ffeb45',.273);
    ellipse(cx,cy,249,79,null,green+'b2',1.6)
  });
  const p=reduce.matches?.58:.5+.48*Math.sin(t*.55-.45);
  wafer(cx,wy,246,.323,2+t*.6,null,p,false);
  ctx.save();ctx.translate(cx,wy);ctx.scale(1,.323);
  ctx.beginPath();ctx.arc(0,0,242,0,Math.PI*2);ctx.clip();
  const glow=ctx.createLinearGradient(0,-245,0,245);
  glow.addColorStop(0,'#99faff30');glow.addColorStop(.94,'#60f9d80a');
  ctx.fillStyle=glow;ctx.fillRect(-246,-246,492,492);
  for(let i=-240;i<=240;i+=24){
    line(i,-246,i,246,'#9fffff1b',.9);line(-246,i,246,i,'#9fffff1f',1.25)
  }ctx.restore();
  const dot=(x,y)=>{halo(x,y,20,'#75fce5ac');mark(x,y,4.6,green);mark(x,y,2,'#fff')};
  const ty=wy-12;
  path([[cx+196,ty],[679,ty-73],[759,ty-73]],'#87dbd0b0',1.2);
  dot(cx+196,ty);txt('监控片',756,ty-95,18,'#cdf2ee',550,'right');
  path([[216,cy+135],[140,cy+190],[34,cy+190]],'#87dbd0b0',1.2);
  dot(216,cy+135);txt('静电吸盘',35,cy+168,18,'#c1e6ef',550);
  mono('ESC  /  04',35,cy+211,13,'#7796aa','left',550)
 }
 function loop(ms){
   raf=0;if(!on||document.hidden||document.getElementById('cinema').open)return;
   if(!reduce.matches&&ms-clock*1000<32&&open===aim){raf=requestAnimationFrame(loop);return}
   if(!reduce.matches){clock=ms*.001;open+=.105*(aim-open);if(Math.abs(open-aim)<.002)open=aim}
   else open=aim;
   draw(clock,open);
   if(!reduce.matches)raf=requestAnimationFrame(loop)
 }
 function resume(){if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 play.onclick=()=>{
    aim=1-aim;play.querySelector('span').textContent=aim?'合拢组件':'分解组件';
    play.setAttribute('aria-pressed',String(!aim));resume()
 };
 const vis=new IntersectionObserver(entries=>{on=entries[0].isIntersecting;resume()});
 vis.observe(el);document.addEventListener('lab-resume',resume);document.addEventListener('visibilitychange',resume);
 reduce.addEventListener('change',resume);draw(0,1)
})();
